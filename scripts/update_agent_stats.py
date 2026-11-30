#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources utilisées en cascade :
1. Prydwen (JSON Gatsby + HTML nettoyé sans SVG) -> stats Lv.60 + Core A–F déjà cumulées
2. Gachabase (zzz.gachabase.net/agents & /agents/beta) -> agents 3.x / bêta
3. Datamine Hakushin / Nankoa -> fallback calcul Lv.60 + Core A–F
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

# Clés strictement normalisées (sans tiret ni accent)
ALIAS_SLUGS = {
    "jane": ["jane-doe", "jane"],
    "soldier 11": ["soldier-11"],
    "soldat 11": ["soldier-11"],
    "soldier 0 anby": ["anby-soldier-0", "soldier-0-anby", "silver-soldier-anby"],
    "silver soldier anby": ["anby-soldier-0", "soldier-0-anby", "silver-soldier-anby"],
    "anby": ["anby", "anby-demara"],
    "billy": ["billy", "billy-kid"],
    "starlight billy": ["starlight-billy", "billy-starlight"],
    "grace": ["grace", "grace-howard"],
    "nicole": ["nicole", "nicole-demara"],
    "astra": ["astra-yao", "astra"],
    "astra yao": ["astra-yao", "astra"],
    "yuzuha": ["ukinami-yuzuha", "yuzuha"],
    "orphie and magus": ["orphie-and-magus", "orphie-magus", "orphie"],
    "orphie": ["orphie-and-magus", "orphie-magus", "orphie"],
    "manato": ["manato", "komano-manato"],
    "sunbringer": ["sunbringer", "lady-sunbringer"],
}

DEBUG_PRINTED = {"prydwen_json": False, "gachabase_sample": False}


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
    raw, status = fetch_url(url, timeout=timeout, extra_headers=extra_headers)
    if not raw:
        return None, status
    try:
        return json.loads(raw), status
    except Exception:
        return None, "json-error"


def parse_num(val):
    if val is None or val == "":
        return None
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).replace(",", ".").replace("%", "").replace("\u00a0", "").replace(" ", "").strip()
    m = re.search(r"-?\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else None


def normalize_stat_entry(raw_stats: dict, require_secondary: bool = False):
    """Normalise et valide un objet de stats Lv.60 + Core A–F."""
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

    # Évite d'accepter un bloc JSON partiel qui ignore Impact / AM / AP / ER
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


def strip_html_noise(fragment: str) -> str:
    """Retire SVG/script/style puis les balises HTML pour garder un texte propre et court."""
    s = re.sub(r"<svg[\s\S]*?</svg>", " ", fragment, flags=re.IGNORECASE)
    s = re.sub(r"<script[\s\S]*?</script>", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"<style[\s\S]*?</style>", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html_lib.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


# ==========================================================
# SOURCE 1 : PRYDWEN (Index HTML + JSON + HTML nettoyé)
# ==========================================================
def load_prydwen_slug_index():
    """Récupère tous les slugs personnages depuis la page /zenless/characters/ (HTML + JSON)."""
    idx = {}

    html, st = fetch_url("https://www.prydwen.gg/zenless/characters/")
    if html:
        for m in re.finditer(r'href=["\']/zenless/characters/([a-z0-9\-]+)/?["\']', html, re.IGNORECASE):
            sl = m.group(1).strip("/").lower()
            if sl and sl not in ("tier-list", "build-guides"):
                idx[norm_key(sl.replace("-", " "))] = sl
                # Associe aussi le premier mot si non ambigu plus tard
        # Capture les couples slug + nom affiché dans les cartes HTML
        for m in re.finditer(r'href=["\']/zenless/characters/([a-z0-9\-]+)/?["\'][^>]*>([\s\S]{0,600}?)</a>', html, re.IGNORECASE):
            sl = m.group(1).strip("/").lower()
            txt = strip_html_noise(m.group(2))
            if sl and txt and len(txt) <= 45:
                idx[norm_key(txt)] = sl
    else:
        print(f"[DIAG] Prydwen index HTML status={st}")

    data, jst = fetch_json("https://www.prydwen.gg/page-data/zenless/characters/page-data.json")
    if data:
        def walk(node):
            if isinstance(node, dict):
                sl = node.get("slug")
                if isinstance(sl, str) and sl.strip():
                    clean_sl = sl.strip("/").lower()
                    for field in ("name", "fullName", "unitName", "slug"):
                        v = node.get(field)
                        if isinstance(v, str) and v.strip():
                            idx[norm_key(v)] = clean_sl
                for v in node.values():
                    walk(v)
            elif isinstance(node, list):
                for it in node:
                    walk(it)
        walk(data)
    else:
        print(f"[DIAG] Prydwen index JSON status={jst}")

    return idx


def extract_prydwen_stats_from_json(data: dict):
    """Cherche le bloc stats complet dans page-data.json (accepté uniquement si complet)."""
    candidates = []

    def walk(node):
        if isinstance(node, dict):
            keys_norm = {re.sub(r"[^a-z0-9]", "", k.lower()): k for k in node.keys()}
            if "hp" in keys_norm and "atk" in keys_norm and "def" in keys_norm:
                candidates.append((node, keys_norm))
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for it in node:
                walk(it)

    walk(data)

    for obj, keys_norm in candidates:
        mapped = {}
        for kn, orig_k in keys_norm.items():
            val = obj.get(orig_k)
            if val is None or isinstance(val, (dict, list)):
                continue
            if kn == "hp":
                mapped["hp"] = val
            elif kn in ("atk", "attack"):
                mapped["atk"] = val
            elif kn in ("def", "defence", "defense"):
                mapped["def"] = val
            elif "impact" in kn or kn in ("imp", "daze", "stun"):
                mapped["imp"] = val
            elif "critrate" in kn or "critchance" in kn or kn == "cr":
                mapped["cr"] = val
            elif "critdmg" in kn or "critdamage" in kn or kn == "cd":
                mapped["cd"] = val
            elif "mastery" in kn or kn == "am":
                mapped["am"] = val
            elif "proficiency" in kn or "anomprof" in kn or kn == "ap":
                mapped["ap"] = val
            elif "penratio" in kn or kn == "pen":
                mapped["pen"] = val
            elif "energy" in kn or "regen" in kn or kn == "er":
                mapped["er"] = val

        entry = normalize_stat_entry(mapped, require_secondary=True)
        if entry:
            return entry

        if not DEBUG_PRINTED["prydwen_json"]:
            DEBUG_PRINTED["prydwen_json"] = True
            print(f"[DIAG] Clés JSON Prydwen ignorées (incomplètes) : {sorted(obj.keys())}")

    return None


def extract_prydwen_stats_from_html(html: str):
    """Lit les 10 stats Lv.60 + Core A–F dans le HTML après suppression des SVG."""
    if not html:
        return None
    marker = -1
    for needle in ("Stats at level 60", "level 60 (including Core", "Anomaly Mastery"):
        pos = html.find(needle)
        if pos != -1:
            marker = max(0, pos - 1200) if needle == "Anomaly Mastery" else pos
            break
    if marker == -1:
        return None

    chunk = strip_html_noise(html[marker : marker + 45000])

    # Tronque après Energy Regen ou la section suivante pour éviter les stats de compétences
    end_m = re.search(r"(Energy\s*Regen\s+\d+(?:[.,]\d+)?)", chunk, re.IGNORECASE)
    if end_m:
        chunk = chunk[: end_m.end() + 40]

    patterns = {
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
    raw = {}
    for k, pat in patterns.items():
        m = re.search(pat, chunk, re.IGNORECASE)
        if m:
            raw[k] = m.group(1)

    return normalize_stat_entry(raw, require_secondary=True)


def resolve_prydwen_slugs(agent_name: str, slug_index: dict):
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

    # Correspondance souple uniquement sur l'index Prydwen (ex: "anby" -> "anby-demara", sans jamais confondre avec "soldier 0 anby" ou "starlight billy")
    tokens = nk.split()
    if len(tokens) == 1:
        tok = tokens[0]
        for k_idx, sl in slug_index.items():
            idx_tokens = k_idx.split()
            if tok in idx_tokens and not any(bad in idx_tokens for bad in ("soldier", "starlight", "silver")):
                add(sl)

    return slugs


def fetch_from_prydwen(agent_name: str, slug_index: dict):
    for sl in resolve_prydwen_slugs(agent_name, slug_index):
        pdata, _ = fetch_json(f"https://www.prydwen.gg/page-data/zenless/characters/{sl}/page-data.json")
        if pdata:
            parsed = extract_prydwen_stats_from_json(pdata)
            if parsed:
                return parsed, "prydwen-json"

        html, _ = fetch_url(f"https://www.prydwen.gg/zenless/characters/{sl}")
        if html:
            parsed = extract_prydwen_stats_from_html(html)
            if parsed:
                return parsed, "prydwen-html"
    return None, None


# ==========================================================
# SOURCE 2 : GACHABASE (zzz.gachabase.net - Live & Beta 3.x)
# ==========================================================
def load_gachabase_index():
    idx = {}
    for url in (
        "https://zzz.gachabase.net/agents?lang=en",
        "https://zzz.gachabase.net/agents/beta?lang=en",
    ):
        html, st = fetch_url(url)
        if not html:
            print(f"[DIAG] Gachabase {url} status={st}")
            continue
        for m in re.finditer(r'href=["\'](?:/agents/)([a-z0-9\-_]+)(?:\?[^"\']*)?["\']', html, re.IGNORECASE):
            sl = m.group(1).strip("/").lower()
            if sl and sl not in ("beta", "tier-list", "builds", "stats"):
                idx[norm_key(sl.replace("-", " ").replace("_", " "))] = sl
    return idx


def parse_gachabase_page(html: str):
    """Extrait les stats Lv.60 + Core A–F depuis une page zzz.gachabase.net/agents/<slug>."""
    if not html:
        return None

    # 1) Tente d'abord une structure datamine / JSON embarquée dans le payload Next.js / SSR
    unescaped = html.replace('\\"', '"')
    hp_m = re.search(r'"HpMax"\s*:\s*(\d+(?:\.\d+)?)', unescaped)
    atk_m = re.search(r'"Attack"\s*:\s*(\d+(?:\.\d+)?)', unescaped)
    def_m = re.search(r'"Defence"\s*:\s*(\d+(?:\.\d+)?)', unescaped)
    if hp_m and atk_m and def_m:
        # Si le JSON complet Hakushin-style est présent dans le script, on laisse les regex texte/JSON le lire
        pass

    # 2) Extraction sur le texte nettoyé (tableau de stats Lv.60 + passifs Core A-F)
    text = strip_html_noise(html)

    patterns = {
        "hp": r"\bHP\s+(\d[\d,.]*)",
        "atk": r"\bATK\s+(\d[\d,.]*)",
        "def": r"\bDEF\s+(\d[\d,.]*)",
        "imp": r"\bImpact\s+(\d+(?:[.,]\d+)?)",
        "cr": r"CRIT\s*Rate\s+(\d+(?:[.,]\d+)?)\s*%?",
        "cd": r"CRIT\s*DMG\s+(\d+(?:[.,]\d+)?)\s*%?",
        "am": r"Anomaly\s*Mastery\s+(\d+(?:[.,]\d+)?)",
        "ap": r"Anomaly\s*Proficiency\s+(\d+(?:[.,]\d+)?)",
        "pen": r"PEN\s*Ratio\s+(\d+(?:[.,]\d+)?)\s*%?",
        "er": r"Energy\s*Regen\s+(\d+(?:[.,]\d+)?)",
    }

    # Cherche d'abord autour de "Level 60" / "Lv. 60" / "Base Stats"
    anchor = -1
    for needle in ("Base Stats", "Lv. 60", "Level 60", "Anomaly Mastery"):
        pos = text.find(needle)
        if pos != -1:
            anchor = max(0, pos - 400)
            break

    if anchor != -1:
        seg = text[anchor : anchor + 3500]
        raw = {}
        for k, pat in patterns.items():
            m = re.search(pat, seg, re.IGNORECASE)
            if m:
                raw[k] = m.group(1)
        entry = normalize_stat_entry(raw, require_secondary=True)
        if entry:
            # Vérifie si les bonus Core A-F (ex: "Base ATK +25" x3) sont listés séparément et pas encore inclus
            # (Sur Gachabase, les stats Lv.60 incluent généralement le Core F quand le slider est au max, sinon on les détecte au diagnostic)
            return entry

    if not DEBUG_PRINTED["gachabase_sample"]:
        DEBUG_PRINTED["gachabase_sample"] = True
        print(f"[DIAG] Extrait texte Gachabase (300 chars) : {text[:300]}")
    return None


def fetch_from_gachabase(agent_name: str, gb_index: dict):
    nk = norm_key(agent_name)
    slugs = []
    if nk in gb_index:
        slugs.append(gb_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        if al not in slugs:
            slugs.append(al)
    auto_sl = slugify(agent_name)
    if auto_sl not in slugs:
        slugs.append(auto_sl)

    for sl in slugs:
        html, _ = fetch_url(f"https://zzz.gachabase.net/agents/{sl}?lang=en")
        if html:
            parsed = parse_gachabase_page(html)
            if parsed:
                return parsed, "gachabase"
    return None, None


# ==========================================================
# SOURCE 3 : DATAMINE HAKUSHIN / NANKOA (Fallback)
# ==========================================================
HAKUSH_BASES = [
    "https://api.hakush.in/zzz/data",
    "https://api.nankoa.cc/zzz/data",
]


def load_hakush_index():
    for base in HAKUSH_BASES:
        data, st = fetch_json(
            f"{base}/character.json",
            extra_headers={"Referer": "https://zzz.hakush.in/"},
        )
        if isinstance(data, dict) and len(data) > 10:
            index = {}
            for cid, info in data.items():
                if not isinstance(info, dict):
                    continue
                for field in ("EN", "code", "name", "FR"):
                    val = info.get(field)
                    if isinstance(val, str) and val.strip():
                        index[norm_key(val)] = (base, str(cid))
            return base, index
        else:
            print(f"[DIAG] Datamine {base} status={st}")
    return None, {}


def compute_hakush_lv60_core_f(char_json: dict):
    stats = char_json.get("Stats") or {}
    levels = char_json.get("Level") or {}
    extras = char_json.get("ExtraLevel") or {}
    if not stats:
        return None

    asc = {}
    if isinstance(levels, dict):
        asc = levels.get("6") or levels.get(6) or {}
    elif isinstance(levels, list) and levels:
        asc = levels[-1] if isinstance(levels[-1], dict) else {}

    hp = float(stats.get("HpMax", 0)) + float(stats.get("HpGrowth", 0)) * 59.0 / 10000.0 + float(asc.get("HpMax", 0))
    atk = float(stats.get("Attack", 0)) + float(stats.get("AttackGrowth", 0)) * 59.0 / 10000.0 + float(asc.get("Attack", 0))
    df = float(stats.get("Defence", 0)) + float(stats.get("DefenceGrowth", 0)) * 59.0 / 10000.0 + float(asc.get("Defence", 0))

    imp = float(stats.get("BreakStun", 90))
    cr = float(stats.get("Crit", 500)) / 100.0
    cd = float(stats.get("CritDmg", 5000)) / 100.0
    am = float(stats.get("ElementAbnormalPower", 92))
    ap = float(stats.get("ElementMystery", 92))
    pen = float(stats.get("PenRatio", 0)) / 100.0
    er = float(stats.get("SpRecover", 120)) / 100.0

    def apply_extra_prop(prop_id, val, name_hint=""):
        nonlocal hp, atk, df, imp, cr, cd, am, ap, pen, er
        v = float(val or 0)
        if not v:
            return
        pid = str(prop_id)
        hint = str(name_hint).lower()
        if pid in ("11101", "11103") or ("hp" in hint and "%" not in hint):
            hp += v
        elif pid in ("12101", "12103") or ("base atk" in hint or ("atk" in hint and "%" not in hint)):
            atk += v
        elif pid in ("13101", "13103") or ("def" in hint and "%" not in hint):
            df += v
        elif pid in ("12201", "12203") or "impact" in hint:
            imp += v
        elif pid in ("20101", "20103") or "crit rate" in hint:
            cr += (v / 100.0) if v > 50 else v
        elif pid in ("21101", "21103") or "crit dmg" in hint:
            cd += (v / 100.0) if v > 100 else v
        elif pid in ("31401", "31403") or "anomaly mastery" in hint:
            am += v
        elif pid in ("31201", "31203") or "anomaly proficiency" in hint:
            ap += v
        elif pid in ("23101", "23103") or "pen ratio" in hint:
            pen += (v / 100.0) if v > 50 else v
        elif pid in ("30501", "30503") or "energy regen" in hint:
            er += (v / 100.0) if v > 5 else v

    if isinstance(extras, dict):
        nodes = [
            extras[k]
            for k in sorted(extras.keys(), key=lambda x: int(x) if str(x).isdigit() else 99)
            if str(k) in ("1", "2", "3", "4", "5", "6")
        ]
        for node in nodes:
            if not isinstance(node, dict):
                continue
            extra_map = node.get("Extra") or {}
            if isinstance(extra_map, dict):
                for pid, pval in extra_map.items():
                    if isinstance(pval, dict):
                        apply_extra_prop(pval.get("Prop", pid), pval.get("Value", 0), pval.get("Name", ""))
                    else:
                        apply_extra_prop(pid, pval)

    return normalize_stat_entry({
        "hp": hp, "atk": atk, "def": df, "imp": imp,
        "cr": cr, "cd": cd, "am": am, "ap": ap, "pen": pen, "er": er,
    }, require_secondary=True)


def fetch_from_hakush(agent_name: str, hakush_index: dict):
    nk = norm_key(agent_name)
    candidates = [nk] + [norm_key(al.replace("-", " ")) for al in ALIAS_SLUGS.get(nk, [])]
    match = None
    for cand in candidates:
        if cand in hakush_index:
            match = hakush_index[cand]
            break
    if not match:
        return None, None

    base, cid = match
    detail, _ = fetch_json(
        f"{base}/en/character/{cid}.json",
        extra_headers={"Referer": "https://zzz.hakush.in/"},
    )
    if not isinstance(detail, dict):
        return None, None
    parsed = compute_hakush_lv60_core_f(detail)
    return (parsed, "hakush") if parsed else (None, None)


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
    prydwen_idx = load_prydwen_slug_index()
    print(f"Index Prydwen chargé : {len(prydwen_idx)} entrées")
    gb_idx = load_gachabase_index()
    print(f"Index Gachabase chargé : {len(gb_idx)} entrées")
    _, hakush_idx = load_hakush_index()
    print(f"Index Datamine chargé : {len(hakush_idx)} entrées")

    result = {}
    counts = {"prydwen-json": 0, "prydwen-html": 0, "gachabase": 0, "hakush": 0, "kept_manual": 0, "kept_prev": 0}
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

        entry, source = fetch_from_prydwen(name, prydwen_idx)

        if not entry:
            entry, source = fetch_from_gachabase(name, gb_idx)

        if not entry and hakush_idx:
            entry, source = fetch_from_hakush(name, hakush_idx)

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
            print(f"[MISS] {name} (fallback ROLE_BASE_STATS)")

        time.sleep(0.12)

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("\n--- RÉSUMÉ ---")
    print(
        f"Prydwen(JSON): {counts['prydwen-json']} | Prydwen(HTML): {counts['prydwen-html']} | "
        f"Gachabase: {counts['gachabase']} | Datamine: {counts['hakush']} | "
        f"Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}"
    )
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")


if __name__ == "__main__":
    main()
