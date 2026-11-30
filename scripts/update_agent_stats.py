#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources utilisées en cascade :
1. Prydwen (/zenless/characters/) -> stats Lv.60 + Core A–F déjà cumulées
2. static.nanoka.cc (JSON datamine ZZZ) -> calcul exact Lv.60 + Ascension + Core A–F
   (avec auto-vérification sur Ellen / Anby / Rina contre Prydwen)
3. Gachabase (zzz.gachabase.net SvelteKit nodes[1]) -> fallback bêta
"""

import html as html_lib
import json
import re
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
    "soldier 11": ["soldier-11"],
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


def fetch_url(url: str, timeout: int = 18):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="replace"), resp.status
    except urllib.error.HTTPError as e:
        return None, e.code
    except Exception as e:
        return None, str(e)


def fetch_json(url: str, timeout: int = 18):
    raw, st = fetch_url(url, timeout=timeout)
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


def extract_stats_from_text_chunk(chunk: str):
    raw = {}
    for k, pat in STAT_TEXT_PATTERNS.items():
        m = re.search(pat, chunk, re.IGNORECASE)
        if m:
            raw[k] = m.group(1)
    return normalize_stat_entry(raw, require_secondary=True)


# ==========================================================
# SOURCE 1 : PRYDWEN (HTML)
# ==========================================================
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
    if pos != -1:
        chunk = strip_html_noise(html[pos : pos + 45000])
        end_m = re.search(r"(Energy\s*Regen\s+\d+(?:[.,]\d+)?)", chunk, re.IGNORECASE)
        if end_m:
            chunk = chunk[: end_m.end() + 40]
        entry = extract_stats_from_text_chunk(chunk)
        if entry:
            return entry
    return None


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
# SOURCE 2 : STATIC.NANOKA.CC (DATAMINE JSON OFFICIEL ZZZ)
# ==========================================================
def version_sort_key(ver_str: str):
    nums = [int(x) for x in re.findall(r"\d+", str(ver_str))]
    return tuple(nums + [0] * (5 - len(nums)))


def load_nanoka_index():
    """Récupère la dernière version ZZZ sur static.nanoka.cc/manifest.json et charge character.json."""
    manifest, st = fetch_json("https://static.nanoka.cc/manifest.json")
    if not manifest:
        print(f"[DIAG] Nanoka manifest.json échec : status={st}")
        return None, {}

    # Extrait toutes les chaînes de version présentes sous la branche 'zzz'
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
        return None, {}

    for ver in versions[:4]:
        base = f"https://static.nanoka.cc/zzz/{ver}"
        chars, cst = fetch_json(f"{base}/character.json")
        if isinstance(chars, dict) and len(chars) > 10:
            index = {}
            for cid, info in chars.items():
                if not isinstance(info, dict):
                    continue
                for field in ("EN", "en", "code", "Code", "name", "Name", "FR", "fr"):
                    val = info.get(field)
                    if isinstance(val, str) and val.strip():
                        index[norm_key(val)] = str(cid)
            print(f"[DIAG] Nanoka ZZZ version active : {ver} ({len(chars)} personnages)")
            return base, index
        else:
            print(f"[DIAG] Nanoka {ver}/character.json status={cst}")

    return None, {}


def compute_nanoka_lv60_core_f(char_json: dict):
    """Calcule Lv.60 + Ascension 6 + Cumul Core A–F depuis le JSON Nanoka."""
    stats = char_json.get("Stats") or {}
    levels = char_json.get("Level") or {}
    extras = char_json.get("ExtraLevel") or {}
    if not stats:
        return None

    # Ascension finale (clé numérique max dans Level)
    asc = {}
    if isinstance(levels, dict) and levels:
        num_keys = sorted(
            [k for k in levels.keys() if str(k).isdigit()],
            key=lambda x: int(x),
        )
        if num_keys:
            asc = levels[num_keys[-1]] if isinstance(levels[num_keys[-1]], dict) else {}
    elif isinstance(levels, list) and levels:
        asc = levels[-1] if isinstance(levels[-1], dict) else {}

    def scale_growth(val):
        v = float(val or 0)
        return (v / 10000.0) if v > 300 else v

    hp = float(stats.get("HpMax", 0)) + scale_growth(stats.get("HpGrowth", 0)) * 59.0 + float(asc.get("HpMax", 0))
    atk = float(stats.get("Attack", 0)) + scale_growth(stats.get("AttackGrowth", 0)) * 59.0 + float(asc.get("Attack", 0))
    df = float(stats.get("Defence", 0)) + scale_growth(stats.get("DefenceGrowth", 0)) * 59.0 + float(asc.get("Defence", 0))

    imp = float(stats.get("BreakStun", 90))
    raw_cr = float(stats.get("Crit", 500))
    cr = raw_cr / 100.0 if raw_cr > 50 else raw_cr
    raw_cd = float(stats.get("CritDmg", 5000))
    cd = raw_cd / 100.0 if raw_cd > 200 else raw_cd
    am = float(stats.get("ElementAbnormalPower", 92))
    ap = float(stats.get("ElementMystery", 92))
    raw_pen = float(stats.get("PenRate", stats.get("PenRatio", 0)))
    pen = raw_pen / 100.0 if raw_pen > 50 else raw_pen
    raw_er = float(stats.get("SpRecover", 120))
    er = raw_er / 100.0 if raw_er > 10 else raw_er

    # Extraction des 6 nœuds Core Skill A (1) à F (6)
    node_bonuses = []  # liste de listes [(pid, val, name_hint), ...]
    if isinstance(extras, dict):
        for k in ("1", "2", "3", "4", "5", "6"):
            node = extras.get(k) or extras.get(int(k))
            if not isinstance(node, dict):
                continue
            extra_map = node.get("Extra") or {}
            items = []
            if isinstance(extra_map, dict):
                for pid, pval in extra_map.items():
                    if isinstance(pval, dict):
                        items.append((str(pval.get("Prop", pid)), float(pval.get("Value", 0) or 0), str(pval.get("Name", ""))))
                    else:
                        items.append((str(pid), float(pval or 0), ""))
            elif isinstance(extra_map, list):
                for pval in extra_map:
                    if isinstance(pval, dict):
                        items.append((str(pval.get("Prop", "")), float(pval.get("Value", 0) or 0), str(pval.get("Name", ""))))
            node_bonuses.append(items)

    # Détecte automatiquement si ExtraLevel stocke des deltas par nœud (25, 25, 25) ou un cumul (25, 50, 75)
    by_prop = {}
    for items in node_bonuses:
        for pid, val, hint in items:
            if val:
                by_prop.setdefault(pid, []).append((val, hint))

    is_cumulative = False
    for pid, seq in by_prop.items():
        vals = [v for v, _ in seq]
        if len(vals) >= 2 and vals[-1] > vals[0] * 1.5:
            is_cumulative = True
            break

    final_bonuses = []
    for pid, seq in by_prop.items():
        hint = seq[0][1]
        total_v = max(v for v, _ in seq) if is_cumulative else sum(v for v, _ in seq)
        final_bonuses.append((pid, total_v, hint))

    for pid, v, hint in final_bonuses:
        h = hint.lower()
        if pid in ("11101", "11103") or ("hp" in h and "%" not in h):
            hp += v
        elif pid in ("12101", "12103") or ("base atk" in h or ("atk" in h and "%" not in h)):
            atk += v
        elif pid in ("13101", "13103") or ("def" in h and "%" not in h):
            df += v
        elif pid in ("12201", "12203") or "impact" in h:
            imp += v
        elif pid in ("20101", "20103") or "crit rate" in h:
            cr += (v / 100.0) if v > 50 else v
        elif pid in ("21101", "21103") or "crit dmg" in h:
            cd += (v / 100.0) if v > 100 else v
        elif pid in ("31401", "31403") or "anomaly mastery" in h:
            am += v
        elif pid in ("31201", "31203") or "anomaly proficiency" in h:
            ap += v
        elif pid in ("23101", "23103") or "pen ratio" in h or "pen rate" in h:
            pen += (v / 100.0) if v > 50 else v
        elif pid in ("30501", "30503") or "energy regen" in h:
            er += (v / 100.0) if v > 5 else v

    return normalize_stat_entry({
        "hp": hp, "atk": atk, "def": df, "imp": imp,
        "cr": cr, "cd": cd, "am": am, "ap": ap, "pen": pen, "er": er,
    }, require_secondary=True)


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


def fetch_from_nanoka(agent_name: str, nanoka_base: str, nanoka_index: dict):
    if not nanoka_base or not nanoka_index:
        return None, None
    cid = resolve_nanoka_cid(agent_name, nanoka_index)
    if not cid:
        return None, None
    detail, _ = fetch_json(f"{nanoka_base}/en/character/{cid}.json")
    if not isinstance(detail, dict):
        return None, None
    parsed = compute_nanoka_lv60_core_f(detail)
    return (parsed, "nanoka") if parsed else (None, None)


# ==========================================================
# SOURCE 3 : GACHABASE (SvelteKit nodes[1] Fallback)
# ==========================================================
def decode_sveltekit_node(data_list):
    if not isinstance(data_list, list) or not data_list:
        return None
    cache = {}
    visiting = set()

    def resolve(idx, depth=0):
        if depth > 20 or not isinstance(idx, int):
            return idx
        if idx < 0 or idx >= len(data_list):
            return None
        if idx in cache:
            return cache[idx]
        if idx in visiting:
            return None
        visiting.add(idx)
        raw = data_list[idx]
        if isinstance(raw, dict):
            out = {k: resolve(v, depth + 1) if isinstance(v, int) else v for k, v in raw.items()}
        elif isinstance(raw, list):
            if raw and isinstance(raw[0], str) and raw[0] in ("Date", "RegExp", "BigInt", "URL"):
                out = raw[1] if len(raw) > 1 else None
            elif raw and isinstance(raw[0], str) and raw[0] in ("Set", "Map"):
                out = [resolve(x, depth + 1) if isinstance(x, int) else x for x in raw[1:]]
            else:
                out = [resolve(x, depth + 1) if isinstance(x, int) else x for x in raw]
        else:
            out = raw
        visiting.discard(idx)
        cache[idx] = out
        return out

    return resolve(0, 0)


def load_gachabase_nodes1_index():
    """Lit nodes[1] de /agents/beta/__data.json (et non nodes[0] qui est le menu latéral)."""
    raw, st = fetch_url("https://zzz.gachabase.net/agents/beta/__data.json?lang=en")
    if not raw:
        return {}
    try:
        payload = json.loads(raw.splitlines()[0])
    except Exception:
        return {}
    nodes = payload.get("nodes")
    if not isinstance(nodes, list) or len(nodes) < 2:
        return {}
    page_node = nodes[1]
    if not isinstance(page_node, dict) or not isinstance(page_node.get("data"), list):
        return {}

    decoded = decode_sveltekit_node(page_node["data"])
    idx = {}

    def walk(obj):
        if isinstance(obj, dict):
            aid = obj.get("id") or obj.get("agentId") or obj.get("characterId")
            slug = obj.get("slug") or obj.get("urlSlug") or ""
            nm = obj.get("name") or obj.get("en") or obj.get("title") or ""
            if aid is not None and isinstance(nm, str) and 2 <= len(nm.strip()) <= 45:
                path = f"/agents/{aid}/{slug or slugify(nm)}/beta?lang=en"
                idx[norm_key(nm)] = path
            for v in obj.values():
                walk(v)
        elif isinstance(obj, list):
            for it in obj:
                walk(it)

    walk(decoded)
    return idx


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

    nanoka_base, nanoka_idx = load_nanoka_index()
    print(f"Index Nanoka chargé : {len(nanoka_idx)} entrées")

    gb_idx = load_gachabase_nodes1_index()
    print(f"Index Gachabase (nodes[1]) chargé : {len(gb_idx)} entrées")

    result = {}
    counts = {"prydwen": 0, "nanoka": 0, "kept_manual": 0, "kept_prev": 0}
    missing = []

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

        if not entry and nanoka_base:
            entry, source = fetch_from_nanoka(name, nanoka_base, nanoka_idx)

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
            print(f"[MISS] {name}")

        time.sleep(0.06)

    # Auto-vérification mathématique Nanoka vs Prydwen sur 3 agents de référence
    if nanoka_base and nanoka_idx:
        print("\n--- SELF-CHECK FORMULE NANOKA VS PRYDWEN ---")
        for ref_name in ("Ellen", "Anby", "Rina", "Astra"):
            if ref_name in result:
                n_entry, _ = fetch_from_nanoka(ref_name, nanoka_base, nanoka_idx)
                p_entry = result[ref_name]
                if n_entry:
                    diffs = {k: (p_entry[k], n_entry[k]) for k in p_entry if p_entry[k] != n_entry[k]}
                    status = "EXACT" if not diffs else f"DIFF={diffs}"
                    print(f"[CHECK] {ref_name} : {status}")

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("\n--- RÉSUMÉ ---")
    print(f"Prydwen: {counts['prydwen']} | Nanoka: {counts['nanoka']} | Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}")
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")


if __name__ == "__main__":
    main()
