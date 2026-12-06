#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources :
1. Prydwen (/zenless/characters/) -> stats Lv.60 + Core A–F déjà cumulées
2. static.nanoka.cc (JSON datamine ZZZ) -> calcul exact Lv.60 + Ascension + Core A–F
"""

import html as html_lib
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENTS_JSON = ROOT / "js" / "data" / "agents.json"
OUTPUT_JSON = ROOT / "js" / "data" / "agent_stats.json"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7",
    "Accept-Language": "en-US,en;q=0.9",
}

ALIAS_SLUGS = {
    "jane": ["jane-doe", "jane"],
    "soldier 0 anby": ["soldier-0-anby", "anby-soldier-0", "anby-demara-soldier-0", "s0-anby", "silver-soldier-anby"],
    "anby": ["anby", "anby-demara"],
    "billy": ["billy", "billy-kid"],
    "starlight billy": ["starlight-billy", "billy-starlight"],
    "grace": ["grace", "grace-howard"],
    "nicole": ["nicole", "nicole-demara"],
    "astra": ["astra-yao", "astra"],
    "yuzuha": ["ukinami-yuzuha", "yuzuha"],
    "orphie and magus": ["orphie-and-magus", "orphie-magus", "orphie"],
    "manato": ["manato", "komano-manato"],
    "velina": ["velina", "velina-airgid"],
    "remielle": ["remielle", "remielle-dan"],
    "sigrid": ["sigrid", "sigrid-de-l-azur"],
    "phoenix": ["phoenix", "phoenix-reffaella"],
    "severian": ["severian", "severian-lowell"],
    "sunbringer": ["sunbringer", "lady-sunbringer"],
}


def norm_key(text: str) -> str:
    s = unicodedata.normalize("NFD", str(text or ""))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def slugify(text: str) -> str:
    return norm_key(text).replace(" ", "-")


def fetch_url(url: str, timeout: int = 18, extra_headers: dict = None):
    hdrs = dict(HEADERS)
    if extra_headers:
        hdrs.update(extra_headers)
    req = urllib.request.Request(url, headers=hdrs)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="replace"), resp.status
    except urllib.error.HTTPError as e:
        return None, e.code
    except Exception as e:
        return None, str(e)


def fetch_json(url: str, timeout: int = 18, extra_headers: dict = None):
    raw, st = fetch_url(url, timeout=timeout, extra_headers=extra_headers)
    if not raw:
        return None, st
    try:
        return json.loads(raw), st
    except Exception:
        return None, "json-error"


def parse_num(val):
    if val is None or val == "":
        return None
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).replace("\u00a0", "").replace(" ", "").replace("%", "").strip()
    s = re.sub(r"(\d),(\d{3})(?!\d)", r"\1\2", s)
    s = s.replace(",", ".")
    m = re.search(r"-?\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else None


def strip_html_noise(fragment: str) -> str:
    s = re.sub(r"<svg[\s\S]*?</svg>", " ", fragment, flags=re.IGNORECASE)
    s = re.sub(r"<script[\s\S]*?</script>", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"<style[\s\S]*?</style>", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html_lib.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def get_ci(d: dict, *names, default=None):
    """Recherche insensible à la casse et aux underscores (HpMax == hp_max)."""
    if not isinstance(d, dict):
        return default
    low_map = {re.sub(r"[^a-z0-9]", "", str(k).lower()): v for k, v in d.items()}
    for n in names:
        ln = re.sub(r"[^a-z0-9]", "", n.lower())
        if ln in low_map and low_map[ln] is not None:
            return low_map[ln]
    return default


def normalize_stat_entry(raw_stats: dict, require_secondary: bool = True):
    hp = parse_num(raw_stats.get("hp"))
    atk = parse_num(raw_stats.get("atk"))
    df = parse_num(raw_stats.get("def"))
    if not (hp and hp >= 4000 and atk and atk >= 300 and df and df >= 250):
        return None

    imp = parse_num(raw_stats.get("imp"))
    cr = parse_num(raw_stats.get("cr"))
    cd = parse_num(raw_stats.get("cd"))
    am = parse_num(raw_stats.get("am"))
    ap = parse_num(raw_stats.get("ap"))
    pen = parse_num(raw_stats.get("pen"))
    er = parse_num(raw_stats.get("er"))

    sec_present = sum(1 for v in (imp, am, ap, er) if v is not None)
    if require_secondary and sec_present < 3:
        return None

    return {
        "hp": int(round(hp)),
        "atk": int(round(atk)),
        "def": int(round(df)),
        "imp": int(round(imp)) if imp is not None else 90,
        "cr": round(cr, 1) if cr is not None else 5.0,
        "cd": round(cd, 1) if cd is not None else 50.0,
        "am": int(round(am)) if am is not None else 92,
        "ap": int(round(ap)) if ap is not None else 92,
        "pen": round(pen, 1) if pen is not None else 0.0,
        "er": round(er, 2) if er is not None else 1.2,
    }


# ==========================================================
# SOURCE 1 : PRYDWEN (HTML)
# ==========================================================
STAT_TEXT_PATTERNS = {
    "hp": r"\bHP\s+(\d[\d,.]*)",
    "def": r"\bDEF\s+(\d[\d,.]*)",
    "atk": r"\bATK\s+(\d[\d,.]*)",
    "cr": r"CRIT\s*Rate\s+(\d+(?:[.,]\d+)?)\s*%?",
    "cd": r"CRIT\s*DMG\s+(\d+(?:[.,]\d+)?)\s*%?",
    "pen": r"PEN\s*Ratio\s+(\d+(?:[.,]\d+)?)\s*%?",
    "imp": r"\bImpact\s+(\d+(?:[.,]\d+)?)",
    "am": r"Anomaly\s*Mastery\s+(\d+(?:[.,]\d+)?)",
    "ap": r"Anomaly\s*Proficiency\s+(\d+(?:[.,]\d+)?)",
    "er": r"Energy\s*Regen\s+(\d+(?:[.,]\d+)?)",
}


def load_prydwen_slug_index():
    idx = {}
    unique_slugs = set()

    html, st = fetch_url("https://www.prydwen.gg/zenless/characters/")
    if not html:
        print(f"[DIAG] Prydwen index HTML status={st}")
        return idx, unique_slugs

    for m in re.finditer(r'href=["\']/zenless/characters/([a-z0-9\-]+)/?["\']', html, re.IGNORECASE):
        sl = m.group(1).strip("/").lower()
        if sl and sl not in ("tier-list", "build-guides"):
            unique_slugs.add(sl)
            idx[norm_key(sl.replace("-", " "))] = sl

    for m in re.finditer(r'href=["\']/zenless/characters/([a-z0-9\-]+)/?["\'][^>]*>([\s\S]{0,1200}?)</a>', html, re.IGNORECASE):
        sl = m.group(1).strip("/").lower()
        txt = strip_html_noise(m.group(2))
        if sl and txt and len(txt) <= 50:
            idx[norm_key(txt)] = sl

    return idx, unique_slugs


def extract_prydwen_stats_from_html(html: str):
    if not html:
        return None
    pos = html.find("Stats at level 60")
    if pos == -1:
        return None
    chunk = strip_html_noise(html[pos : pos + 45000])
    end_m = re.search(r"(Energy\s*Regen\s+\d+(?:[.,]\d+)?)", chunk, re.IGNORECASE)
    if end_m:
        chunk = chunk[: end_m.end() + 40]
    raw = {}
    for k, pat in STAT_TEXT_PATTERNS.items():
        m = re.search(pat, chunk, re.IGNORECASE)
        if m:
            raw[k] = m.group(1)
    return normalize_stat_entry(raw, require_secondary=True)


def resolve_prydwen_slugs(agent_name: str, slug_index: dict, unique_slugs: set):
    nk = norm_key(agent_name)
    slugs = []

    def add(s):
        if s and s not in slugs:
            slugs.append(s)

    if nk in slug_index:
        add(slug_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        add(al)
    add(slugify(agent_name))

    tokens = set(nk.split())
    if tokens:
        for sl in sorted(unique_slugs):
            sl_tokens = set(norm_key(sl.replace("-", " ")).split())
            if tokens.issubset(sl_tokens):
                if len(tokens) == 1 and any(b in sl_tokens for b in ("soldier", "starlight", "silver")):
                    continue
                add(sl)

    return slugs


def fetch_from_prydwen(agent_name: str, slug_index: dict, unique_slugs: set):
    for sl in resolve_prydwen_slugs(agent_name, slug_index, unique_slugs):
        html, _ = fetch_url(f"https://www.prydwen.gg/zenless/characters/{sl}")
        if html:
            parsed = extract_prydwen_stats_from_html(html)
            if parsed:
                return parsed, "prydwen"
    return None, None


# ==========================================================
# SOURCE 2 : STATIC.NANOKA.CC (DATAMINE JSON ZZZ)
# ==========================================================
NANOKA_HEADERS = {"Referer": "https://zzz.nanoka.cc/"}


def version_sort_key(ver_str: str):
    nums = [int(x) for x in re.findall(r"\d+", str(ver_str))]
    return tuple(nums + [0] * (5 - len(nums)))


def load_nanoka_index():
    manifest, st = fetch_json("https://static.nanoka.cc/manifest.json", extra_headers=NANOKA_HEADERS)
    if not manifest:
        print(f"[DIAG] Nanoka manifest.json échec : status={st}")
        return None, {}, None, {}

    zzz_node = manifest.get("zzz") if isinstance(manifest, dict) else manifest
    if zzz_node is None and isinstance(manifest, dict):
        for k, v in manifest.items():
            if "zzz" in k.lower():
                zzz_node = v
                break

    versions = []

    def collect_versions(obj):
        if isinstance(obj, str):
            if re.match(r"^\d+\.\d+(?:\.\d+)?(?:\+\d+)?$", obj.strip()):
                versions.append(obj.strip())
        elif isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(k, str) and re.match(r"^\d+\.\d+(?:\.\d+)?(?:\+\d+)?$", k.strip()):
                    versions.append(k.strip())
                collect_versions(v)
        elif isinstance(obj, list):
            for it in obj:
                collect_versions(it)

    collect_versions(zzz_node)
    versions = sorted(set(versions), key=version_sort_key, reverse=True)
    if not versions:
        print(f"[DIAG] Nanoka manifest sans version ZZZ : {str(manifest)[:300]}")
        return None, {}, None, {}

    for ver in versions[:4]:
        base = f"https://static.nanoka.cc/zzz/{ver}"
        chars, cst = fetch_json(f"{base}/character.json", extra_headers=NANOKA_HEADERS)
        if isinstance(chars, dict) and len(chars) > 10:
            index = {}
            id_to_label = {}
            for cid, info in chars.items():
                if not isinstance(info, dict):
                    continue
                lbl = get_ci(info, "EN", "name", "code") or str(cid)
                id_to_label[str(cid)] = str(lbl)
                for field in ("EN", "en", "code", "Code", "name", "Name", "FR", "fr", "codename", "CodeName"):
                    val = info.get(field)
                    if isinstance(val, str) and val.strip():
                        index[norm_key(val)] = str(cid)

            # Sonde automatique de l'URL de détail sur un personnage connu (Ellen ou le premier ID)
            probe_cid = index.get("ellen") or next(iter(chars.keys()))
            detail_tpl = discover_nanoka_detail_template(base, str(probe_cid))
            print(f"[DIAG] Nanoka ZZZ {ver} : {len(chars)} persos | template={detail_tpl}")
            return base, index, detail_tpl, id_to_label
        else:
            print(f"[DIAG] Nanoka {ver}/character.json status={cst}")

    return None, {}, None, {}


def discover_nanoka_detail_template(base: str, sample_cid: str):
    candidates = [
        f"{base}/en/character/{{cid}}.json",
        f"{base}/character/{{cid}}.json",
        f"{base}/EN/character/{{cid}}.json",
        f"{base}/en/characters/{{cid}}.json",
        f"{base}/characters/{{cid}}.json",
        f"{base}/en/agent/{{cid}}.json",
        f"{base}/en/avatar/{{cid}}.json",
    ]
    statuses = []
    for tpl in candidates:
        url = tpl.format(cid=sample_cid)
        data, st = fetch_json(url, extra_headers=NANOKA_HEADERS)
        statuses.append(f"{tpl.replace(base, '')}={st}")
        if isinstance(data, dict) and len(data) > 0:
            return tpl
    print(f"[DIAG] Aucune URL détail Nanoka trouvée pour cid={sample_cid} : {', '.join(statuses)}")
    return None


def compute_nanoka_lv60_core_f(char_json: dict, debug_name: str = ""):
    stats = get_ci(char_json, "Stats", "BaseStats") or {}
    levels = get_ci(char_json, "Level", "Levels", "Ascension") or {}
    extras = get_ci(char_json, "ExtraLevel", "CoreSkill", "Core", "Extra") or {}

    if not isinstance(stats, dict) or not stats:
        if debug_name:
            print(f"[DIAG] Nanoka ({debug_name}) sans bloc Stats. Clés racine : {sorted(char_json.keys())[:20]}")
        return None

    # Ascension finale (palier max)
    asc = {}
    if isinstance(levels, dict) and levels:
        num_keys = sorted([k for k in levels.keys() if str(k).isdigit()], key=lambda x: int(x))
        if num_keys and isinstance(levels[num_keys[-1]], dict):
            asc = levels[num_keys[-1]]
    elif isinstance(levels, list) and levels and isinstance(levels[-1], dict):
        asc = levels[-1]

    def scale_growth(val):
        v = float(val or 0)
        return (v / 10000.0) if v > 300 else v

    hp_base = float(get_ci(stats, "HpMax", "HPMax", "HP", default=0) or 0)
    atk_base = float(get_ci(stats, "Attack", "Atk", "BaseAtk", default=0) or 0)
    def_base = float(get_ci(stats, "Defence", "Defense", "Def", default=0) or 0)

    hp = hp_base + scale_growth(get_ci(stats, "HpGrowth", "HPGrowth", default=0)) * 59.0 + float(get_ci(asc, "HpMax", "HPMax", "HP", default=0) or 0)
    atk = atk_base + scale_growth(get_ci(stats, "AttackGrowth", "AtkGrowth", default=0)) * 59.0 + float(get_ci(asc, "Attack", "Atk", default=0) or 0)
    df = def_base + scale_growth(get_ci(stats, "DefenceGrowth", "DefenseGrowth", "DefGrowth", default=0)) * 59.0 + float(get_ci(asc, "Defence", "Defense", "Def", default=0) or 0)

    imp = float(get_ci(stats, "BreakStun", "Impact", default=90) or 90)
    raw_cr = float(get_ci(stats, "Crit", "CritRate", default=500) or 500)
    cr = raw_cr / 100.0 if raw_cr > 50 else raw_cr
    raw_cd = float(get_ci(stats, "CritDamage", "CritDmg", "CritDMG", default=5000) or 5000)
    cd = raw_cd / 100.0 if raw_cd > 200 else raw_cd
    am = float(get_ci(stats, "ElementAbnormalPower", "AnomalyMastery", default=92) or 92)
    ap = float(get_ci(stats, "ElementMystery", "AnomalyProficiency", default=92) or 92)
    raw_pen = float(get_ci(stats, "PenRate", "PenRatio", default=0) or 0)
    pen = raw_pen / 100.0 if raw_pen > 50 else raw_pen
    raw_er = float(get_ci(stats, "SpRecover", "EnergyRegen", default=120) or 120)
    er = (raw_er / 10000.0) if raw_er > 500 else ((raw_er / 100.0) if raw_er > 10 else raw_er)

    # Extraction des 6 nœuds Core A (1) à F (6)
    node_list = []
    if isinstance(extras, dict):
        for k in sorted(extras.keys(), key=lambda x: int(x) if str(x).isdigit() else 99):
            if str(k) in ("1", "2", "3", "4", "5", "6") and isinstance(extras[k], dict):
                node_list.append(extras[k])
    elif isinstance(extras, list):
        node_list = [n for n in extras[:6] if isinstance(n, dict)]

    by_prop = {}
    for node in node_list:
        extra_map = get_ci(node, "Extra", "Props", "Stats", default={}) or {}
        entries = []
        if isinstance(extra_map, dict):
            for pid, pval in extra_map.items():
                if isinstance(pval, dict):
                    entries.append((
                        str(get_ci(pval, "Prop", "Id", default=pid)),
                        float(get_ci(pval, "Value", "Val", default=0) or 0),
                        str(get_ci(pval, "Name", default="")),
                        str(get_ci(pval, "Format", default="")),
                    ))
                else:
                    entries.append((str(pid), float(pval or 0), "", ""))
        elif isinstance(extra_map, list):
            for pval in extra_map:
                if isinstance(pval, dict):
                    entries.append((
                        str(get_ci(pval, "Prop", "Id", default="")),
                        float(get_ci(pval, "Value", "Val", default=0) or 0),
                        str(get_ci(pval, "Name", default="")),
                        str(get_ci(pval, "Format", default="")),
                    ))

        for pid, val, hint, fmt in entries:
            if val:
                by_prop.setdefault(pid, []).append((val, hint, fmt))

    # Détecte si les nœuds sont cumulatifs (25, 50, 75) ou par palier (25, 25, 25)
    is_cumulative = any(
        len(seq) >= 2 and seq[-1][0] > seq[0][0] * 1.5
        for seq in by_prop.values()
    )

    for pid, seq in by_prop.items():
        hint = seq[0][1].lower()
        fmt = seq[0][2]
        v = max(x[0] for x in seq) if is_cumulative else sum(x[0] for x in seq)

        if pid in ("11101", "11103") or ("hp" in hint and "%" not in hint and "%" not in fmt):
            hp += v
        elif pid in ("12101", "12103") or ("base atk" in hint or ("atk" in hint and "%" not in hint and "%" not in fmt)):
            atk += v
        elif pid in ("13101", "13103") or ("def" in hint and "%" not in hint and "%" not in fmt):
            df += v
        elif pid in ("12201", "12203") or "impact" in hint:
            imp += v
        elif pid in ("20101", "20103") or "crit rate" in hint:
            cr += (v / 100.0) if v > 50 else ((v * 100.0) if 0 < v < 1 else v)
        elif pid in ("21101", "21103") or "crit dmg" in hint:
            cd += (v / 100.0) if v > 50 else ((v * 100.0) if 0 < v < 1 else v)
        elif pid in ("31401", "31403") or "anomaly mastery" in hint:
            am += v
        elif pid in ("31201", "31203") or "anomaly proficiency" in hint:
            ap += v
        elif pid in ("23101", "23103") or "pen ratio" in hint or "pen rate" in hint:
            pen += (v / 100.0) if v > 50 else ((v * 100.0) if 0 < v < 1 else v)
        elif pid in ("30501", "30503") or "energy regen" in hint:
            er += (v / 10000.0) if v > 500 else ((v / 100.0) if v > 5 else v)

    res = normalize_stat_entry({
        "hp": int(hp), "atk": int(atk), "def": int(df), "imp": imp,
        "cr": cr, "cd": cd, "am": am, "ap": ap, "pen": pen, "er": er,
    }, require_secondary=True)

    if res is None and debug_name:
        print(f"[DIAG] Nanoka ({debug_name}) calcul rejeté : hp={hp} atk={atk} def={df} | Stats keys={sorted(stats.keys())[:15]}")
    if debug_name and not by_prop:
        print(f"[DIAG] Nanoka ({debug_name}) ExtraLevel vide. Clés racine={sorted(char_json.keys())[:18]} | extras_type={type(extras).__name__}")
    return res


def resolve_nanoka_cid(agent_name: str, nanoka_index: dict):
    nk = norm_key(agent_name)
    if nk in nanoka_index:
        return nanoka_index[nk]
    for al in ALIAS_SLUGS.get(nk, []):
        k_al = norm_key(al.replace("-", " "))
        if k_al in nanoka_index:
            return nanoka_index[k_al]
    tokens = set(nk.split())
    if tokens:
        for k_idx, cid in nanoka_index.items():
            idx_toks = set(k_idx.split())
            if tokens.issubset(idx_toks):
                if len(tokens) == 1 and any(b in idx_toks for b in ("soldier", "starlight", "silver")):
                    continue
                return cid
    return None


def fetch_from_nanoka(agent_name: str, detail_tpl: str, nanoka_index: dict, debug: bool = False):
    if not detail_tpl or not nanoka_index:
        return None, None, "no-template"
    cid = resolve_nanoka_cid(agent_name, nanoka_index)
    if not cid:
        return None, None, "cid-not-found"
    url = detail_tpl.format(cid=cid)
    detail, st = fetch_json(url, extra_headers=NANOKA_HEADERS)
    if not isinstance(detail, dict):
        return None, None, f"http-{st} (cid={cid})"
    parsed = compute_nanoka_lv60_core_f(detail, debug_name=agent_name if debug else "")
    if not parsed:
        return None, None, f"parse-failed (cid={cid})"
    return parsed, "nanoka", f"ok (cid={cid})"


def main():
    if not AGENTS_JSON.exists():
        raise SystemExit(f"Introuvable : {AGENTS_JSON}")

    agents = json.loads(AGENTS_JSON.read_text(encoding="utf-8"))
    existing = {}
    if OUTPUT_JSON.exists():
        try:
            existing = json.loads(OUTPUT_JSON.read_text(encoding="utf-8"))
        except Exception:
            existing = {}

    print(f"Agents détectés dans agents.json : {len(agents)}")
    prydwen_idx, unique_prydwen_slugs = load_prydwen_slug_index()
    print(f"Index Prydwen chargé : {len(unique_prydwen_slugs)} slugs uniques")

    nanoka_base, nanoka_idx, nanoka_tpl, nanoka_labels = load_nanoka_index()
    print(f"Index Nanoka chargé : {len(nanoka_idx)} entrées")

    result = {}
    counts = {"prydwen": 0, "nanoka": 0, "kept_manual": 0, "kept_prev": 0}
    missing = []
    first_miss_logged = False

    for ag in agents:
        name = ag.get("name")
        if not name:
            continue

        prev = existing.get(name)
        if isinstance(prev, dict) and prev.get("manual") is True:
            result[name] = prev
            counts["kept_manual"] += 1
            continue

        entry, source = fetch_from_prydwen(name, prydwen_idx, unique_prydwen_slugs)
        n_reason = ""

        if not entry and nanoka_tpl:
            entry, source, n_reason = fetch_from_nanoka(name, nanoka_tpl, nanoka_idx, debug=not first_miss_logged)
            if not entry:
                first_miss_logged = True

        if entry:
            result[name] = entry
            counts[source] = counts.get(source, 0) + 1
            print(
                f"[OK:{source}] {name} -> HP:{entry['hp']} ATK:{entry['atk']} DEF:{entry['def']} "
                f"IMP:{entry['imp']} CR:{entry['cr']}% CD:{entry['cd']}% AM:{entry['am']} AP:{entry['ap']} PEN:{entry['pen']}% ER:{entry['er']}"
            )
        elif isinstance(prev, dict) and prev.get("hp"):
            result[name] = prev
            counts["kept_prev"] += 1
            print(f"[KEPT] {name} (conservation ancienne valeur)")
        else:
            missing.append(name)
            print(f"[MISS] {name} ({n_reason})")

        time.sleep(0.05)

    # Auto-vérification mathématique Nanoka vs Prydwen (uniquement avec --check)
    if nanoka_idx and "--check" in sys.argv:
        print("\n--- SELF-CHECK FORMULE NANOKA VS PRYDWEN ---")
        for ref_name in ("Ellen", "Anby", "Rina", "Astra", "Jane", "Zhu Yuan"):
            if ref_name in result:
                n_entry, _, reason = fetch_from_nanoka(ref_name, nanoka_tpl, nanoka_idx, debug=(ref_name == "Ellen"))
                p_entry = result[ref_name]
                if n_entry:
                    diffs = {k: (p_entry[k], n_entry[k]) for k in p_entry if p_entry[k] != n_entry[k]}
                    status = "EXACT" if not diffs else f"DIFF={diffs}"
                    print(f"[CHECK] {ref_name} : {status}")
                else:
                    print(f"[CHECK] {ref_name} : ECHEC ({reason})")

    if missing and nanoka_labels:
        unmatched_sample = [f"{cid}:{lbl}" for cid, lbl in sorted(nanoka_labels.items())[-14:]]
        print(f"[DIAG] Derniers IDs Nanoka : {', '.join(unmatched_sample)}")

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("\n--- RÉSUMÉ ---")
    print(f"Prydwen: {counts['prydwen']} | Nanoka: {counts['nanoka']} | Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}")
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")


if __name__ == "__main__":
    main()
