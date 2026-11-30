#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources utilisées en cascade :
1. Prydwen (JSON Gatsby statique + fallback HTML) -> stats Lv.60 Core A-F déjà cumulées
2. Datamine Hakushin / Nankoa (api.nankoa.cc / api.hakush.in) -> calcul exact Lv.60 + Core A-F
"""

import json
import os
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
    "Accept": "application/json, text/html;q=0.9,*/*;q=0.8",
}

# Correspondances de noms entre js/data/agents.json et Prydwen / Datamine
ALIAS_SLUGS = {
    "jane": ["jane-doe", "jane"],
    "soldier 11": ["soldier-11"],
    "soldat 11": ["soldier-11"],
    "soldier 0 - anby": ["anby-soldier-0", "soldier-0-anby", "silver-soldier-anby"],
    "silver soldier anby": ["anby-soldier-0", "soldier-0-anby", "silver-soldier-anby"],
    "anby": ["anby"],
    "billy": ["billy"],
    "starlight billy": ["starlight-billy", "billy-starlight"],
    "ben": ["ben"],
    "corin": ["corin"],
    "grace": ["grace"],
    "koleda": ["koleda"],
    "lycaon": ["lycaon"],
    "nekomata": ["nekomata"],
    "nicole": ["nicole"],
    "piper": ["piper"],
    "rina": ["rina"],
    "soukaku": ["soukaku"],
    "ellen": ["ellen"],
    "zhu yuan": ["zhu-yuan"],
    "qingyi": ["qingyi"],
    "seth": ["seth"],
    "caesar": ["caesar"],
    "burnice": ["burnice"],
    "yanagi": ["yanagi"],
    "lighter": ["lighter"],
    "miyabi": ["miyabi"],
    "harumasa": ["harumasa"],
    "astra yao": ["astra-yao"],
    "evelyn": ["evelyn"],
    "pulchra": ["pulchra"],
    "trigger": ["trigger"],
    "vivian": ["vivian"],
    "hugo": ["hugo"],
    "yixuan": ["yixuan"],
    "ju fufu": ["ju-fufu"],
    "pan yinhu": ["pan-yinhu"],
    "yuzuha": ["yuzuha"],
    "alice": ["alice"],
    "seed": ["seed"],
    "orphie": ["orphie", "orphie-magus", "orphie-and-magus"],
    "lucia": ["lucia"],
    "manato": ["manato", "komano-manato"],
    "yidhari": ["yidhari"],
    "dialyn": ["dialyn"],
    "banyue": ["banyue"],
    "zhao": ["zhao"],
    "ye shunguang": ["ye-shunguang"],
    "sunna": ["sunna"],
    "aria": ["aria"],
    "nangong yu": ["nangong-yu"],
    "cissia": ["cissia"],
    "promeia": ["promeia"],
    "velina": ["velina"],
    "pyrois": ["pyrois"],
    "norma": ["norma"],
    "remielle": ["remielle"],
    "sigrid": ["sigrid"],
    "claret": ["claret"],
    "roxy": ["roxy"],
    "phoenix": ["phoenix"],
    "severian": ["severian"],
    "robin": ["robin"],
    "kafka": ["kafka"],
    "sunbringer": ["sunbringer"],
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
            return resp.read().decode("utf-8", errors="replace")
    except Exception:
        return None


def fetch_json(url: str, timeout: int = 18):
    raw = fetch_url(url, timeout=timeout)
    if not raw:
        return None
    try:
        return json.loads(raw)
    except Exception:
        return None


def parse_num(val):
    if val is None or val == "":
        return None
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).replace(",", ".").replace("%", "").replace("\u00a0", "").replace(" ", "").strip()
    m = re.search(r"-?\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else None


def normalize_stat_entry(raw_stats: dict):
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
# SOURCE 1 : PRYDWEN (JSON Gatsby + Fallback HTML)
# ==========================================================
def load_prydwen_slug_index():
    """Récupère l'index des personnages sur Prydwen pour faire correspondre les slugs."""
    idx = {}
    data = fetch_json("https://www.prydwen.gg/page-data/zenless/characters/page-data.json")
    if not data:
        return idx

    def walk(node):
        if isinstance(node, dict):
            if "slug" in node and ("name" in node or "fullName" in node):
                sl = str(node["slug"]).strip("/")
                for field in ("name", "fullName", "slug"):
                    v = node.get(field)
                    if isinstance(v, str) and v.strip():
                        idx[norm_key(v)] = sl
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for it in node:
                walk(it)

    walk(data)
    return idx


def extract_prydwen_stats_from_json(data: dict):
    """Cherche récursivement le bloc 'stats' d'un personnage dans page-data.json."""
    candidates = []

    def walk(node):
        if isinstance(node, dict):
            keys_low = {k.lower(): k for k in node.keys()}
            if "hp" in keys_low and "atk" in keys_low and "def" in keys_low:
                candidates.append(node)
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for it in node:
                walk(it)

    walk(data)

    for obj in candidates:
        low = {k.lower(): v for k, v in obj.items()}
        mapped = {
            "hp": low.get("hp"),
            "atk": low.get("atk"),
            "def": low.get("def"),
            "imp": low.get("impact") or low.get("imp"),
            "cr": low.get("critrate") or low.get("crit_rate") or low.get("cr"),
            "cd": low.get("critdmg") or low.get("crit_dmg") or low.get("cd"),
            "am": low.get("anomalymastery") or low.get("anomaly_mastery") or low.get("am"),
            "ap": low.get("anomalyproficiency") or low.get("anomaly_proficiency") or low.get("ap"),
            "pen": low.get("penratio") or low.get("pen_ratio") or low.get("pen"),
            "er": low.get("energyregen") or low.get("energy_regen") or low.get("er"),
        }
        entry = normalize_stat_entry(mapped)
        if entry:
            return entry
    return None


def extract_prydwen_stats_from_html(html: str):
    """Fallback HTML : lit le bloc 'Stats at level 60 (including Core passive bonuses)'."""
    if not html:
        return None
    marker = html.find("Stats at level 60")
    if marker == -1:
        return None
    chunk = re.sub(r"<[^>]+>", " ", html[marker : marker + 6000])
    chunk = re.sub(r"\s+", " ", chunk)

    patterns = {
        "hp": r"\bHP\s+(\d[\d,.]*)",
        "def": r"\bDEF\s+(\d[\d,.]*)",
        "atk": r"\bATK\s+(\d[\d,.]*)",
        "cr": r"CRIT\s*Rate\s+(\d+(?:\.\d+)?)\s*%?",
        "cd": r"CRIT\s*DMG\s+(\d+(?:\.\d+)?)\s*%?",
        "pen": r"PEN\s*Ratio\s+(\d+(?:\.\d+)?)\s*%?",
        "imp": r"\bImpact\s+(\d+(?:\.\d+)?)",
        "am": r"Anomaly\s*Mastery\s+(\d+(?:\.\d+)?)",
        "ap": r"Anomaly\s*Proficiency\s+(\d+(?:\.\d+)?)",
        "er": r"Energy\s*Regen\s+(\d+(?:\.\d+)?)",
    }
    raw = {}
    for k, pat in patterns.items():
        m = re.search(pat, chunk, re.IGNORECASE)
        if m:
            raw[k] = m.group(1)
    return normalize_stat_entry(raw)


def fetch_from_prydwen(agent_name: str, slug_index: dict):
    nk = norm_key(agent_name)
    slugs_to_try = []
    if nk in slug_index:
        slugs_to_try.append(slug_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        if al not in slugs_to_try:
            slugs_to_try.append(al)
    auto_sl = slugify(agent_name)
    if auto_sl not in slugs_to_try:
        slugs_to_try.append(auto_sl)

    for sl in slugs_to_try:
        pdata = fetch_json(f"https://www.prydwen.gg/page-data/zenless/characters/{sl}/page-data.json")
        if pdata:
            parsed = extract_prydwen_stats_from_json(pdata)
            if parsed:
                return parsed
        html = fetch_url(f"https://www.prydwen.gg/zenless/characters/{sl}")
        if html:
            parsed = extract_prydwen_stats_from_html(html)
            if parsed:
                return parsed
    return None


# ==========================================================
# SOURCE 2 : DATAMINE HAKUSHIN / NANKOA (Lv.60 + Core A–F)
# ==========================================================
HAKUSH_BASES = [
    "https://api.nankoa.cc/zzz/data",
    "https://api.hakush.in/zzz/data",
]


def load_hakush_index():
    for base in HAKUSH_BASES:
        data = fetch_json(f"{base}/character.json")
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
    return None, {}


def compute_hakush_lv60_core_f(char_json: dict):
    """Calcule les stats exactes Lv.60 + Ascension 6 + Cumul Core A–F depuis le datamine."""
    stats = char_json.get("Stats") or {}
    levels = char_json.get("Level") or {}
    extras = char_json.get("ExtraLevel") or {}
    if not stats:
        return None

    # Ascension max (palier 6 = Lv.60)
    asc = {}
    if isinstance(levels, dict):
        asc = levels.get("6") or levels.get(6) or {}
    elif isinstance(levels, list) and levels:
        asc = levels[-1] if isinstance(levels[-1], dict) else {}

    # Croissance du Niv. 1 au Niv. 60 (+59 niveaux)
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

    # Cumul des 6 nœuds Core Skill A (1) à F (6)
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
        # Soit chaque clé "1".."6" donne un delta, soit la clé max donne le cumul.
        # Dans Hakushin ZZZ, chaque entrée "1".."6" contient le bonus du palier individuel (ex: +25 ATK sur 2, 4, 6).
        nodes = [extras[k] for k in sorted(extras.keys(), key=lambda x: int(x) if str(x).isdigit() else 99) if str(k) in ("1", "2", "3", "4", "5", "6")]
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
    })


def fetch_from_hakush(agent_name: str, hakush_index: dict):
    nk = norm_key(agent_name)
    candidates = [nk] + [norm_key(al.replace("-", " ")) for al in ALIAS_SLUGS.get(nk, [])]
    match = None
    for cand in candidates:
        if cand in hakush_index:
            match = hakush_index[cand]
            break
    if not match:
        return None

    base, cid = match
    detail = fetch_json(f"{base}/en/character/{cid}.json")
    if not isinstance(detail, dict):
        return None
    return compute_hakush_lv60_core_f(detail)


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
    _, hakush_idx = load_hakush_index()
    print(f"Index Datamine chargé : {len(hakush_idx)} entrées")

    result = {}
    stats_log = {"prydwen": 0, "hakush": 0, "kept_manual": 0, "kept_prev": 0, "missing": []}

    for ag in agents:
        name = ag.get("name")
        if not name:
            continue

        prev = existing.get(name)
        if isinstance(prev, dict) and prev.get("manual") is True:
            result[name] = prev
            stats_log["kept_manual"] += 1
            continue

        entry = fetch_from_prydwen(name, prydwen_idx)
        source = "prydwen"

        if not entry and hakush_idx:
            entry = fetch_from_hakush(name, hakush_idx)
            source = "hakush"

        if entry:
            result[name] = entry
            stats_log[source] += 1
            print(f"[OK:{source}] {name} -> HP:{entry['hp']} ATK:{entry['atk']} DEF:{entry['def']} CR:{entry['cr']}% CD:{entry['cd']}% AP:{entry['ap']} AM:{entry['am']} IMP:{entry['imp']} ER:{entry['er']}")
        elif isinstance(prev, dict) and prev.get("hp"):
            result[name] = prev
            stats_log["kept_prev"] += 1
            print(f"[KEPT] {name} (source indisponible, conservation de l'ancienne valeur)")
        else:
            stats_log["missing"].append(name)
            print(f"[MISS] {name} (fallback ROLE_BASE_STATS)")

        time.sleep(0.15)

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("\n--- RÉSUMÉ ---")
    print(f"Prydwen : {stats_log['prydwen']} | Datamine : {stats_log['hakush']} | Manuels : {stats_log['kept_manual']} | Conservés : {stats_log['kept_prev']}")
    print(f"Manquants ({len(stats_log['missing'])}) : {', '.join(stats_log['missing']) or 'Aucun'}")


if __name__ == "__main__":
    main()
