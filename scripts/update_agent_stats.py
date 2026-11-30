#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources :
1. Prydwen (/zenless/characters/) -> stats Lv.60 + Core A–F cumulées
2. Gachabase (zzz.gachabase.net SvelteKit __data.json Live & Beta) -> agents 3.x / bêta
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
    "sunbringer": ["sunbringer", "lady-sunbringer"],
}

DIAG_ONCE = {"prydwen_miss": False, "gb_detail": False}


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
    # Retire les virgules de milliers (ex: 10,328 -> 10328) sans casser les décimales (ex: 19,4 -> 19.4)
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


def extract_stats_from_text_chunk(chunk: str):
    raw = {}
    for k, pat in STAT_TEXT_PATTERNS.items():
        m = re.search(pat, chunk, re.IGNORECASE)
        if m:
            raw[k] = m.group(1)
    return normalize_stat_entry(raw, require_secondary=True)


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


def extract_prydwen_stats_from_html(html: str, slug_debug: str = ""):
    if not html:
        return None

    # 1) Recherche prioritaire autour de "Stats at level 60"
    pos = html.find("Stats at level 60")
    if pos != -1:
        chunk = strip_html_noise(html[pos : pos + 45000])
        end_m = re.search(r"(Energy\s*Regen\s+\d+(?:[.,]\d+)?)", chunk, re.IGNORECASE)
        if end_m:
            chunk = chunk[: end_m.end() + 40]
        entry = extract_stats_from_text_chunk(chunk)
        if entry:
            return entry

    # 2) Fallback : scanne tout le texte nettoyé sur chaque bloc contenant HP + ATK + DEF
    full_text = strip_html_noise(html)
    for m in re.finditer(r"\bHP\s+\d[\d,.]*", full_text):
        seg = full_text[m.start() : m.start() + 700]
        entry = extract_stats_from_text_chunk(seg)
        if entry:
            return entry

    if not DIAG_ONCE["prydwen_miss"]:
        DIAG_ONCE["prydwen_miss"] = True
        idx_s = full_text.lower().find("stats")
        snippet = full_text[max(0, idx_s - 40) : idx_s + 320] if idx_s != -1 else full_text[:320]
        print(f"[DIAG] Prydwen snippet ({slug_debug}) : {snippet}")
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
            parsed = extract_prydwen_stats_from_html(html, sl)
            if parsed:
                return parsed, "prydwen", sl
    return None, None, None


# ==========================================================
# SOURCE 2 : GACHABASE (SvelteKit __data.json Live & Beta)
# ==========================================================
def decode_sveltekit_node(data_list):
    """Décode un tableau SvelteKit __data.json (format devalue)."""
    if not isinstance(data_list, list) or not data_list:
        return None
    cache = {}
    visiting = set()

    def resolve(idx, depth=0):
        if depth > 14 or not isinstance(idx, int):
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


def fetch_sveltekit_data(path: str):
    """Appelle <path>/__data.json?lang=en et renvoie la liste des nodes décodés."""
    clean = path.split("?")[0].rstrip("/")
    url = f"https://zzz.gachabase.net{clean}/__data.json?lang=en"
    payload, st = fetch_json(url)
    if not isinstance(payload, dict) or not isinstance(payload.get("nodes"), list):
        return None, st
    decoded = []
    for node in payload["nodes"]:
        if isinstance(node, dict) and node.get("type") == "data" and isinstance(node.get("data"), list):
            d = decode_sveltekit_node(node["data"])
            if d is not None:
                decoded.append(d)
    return decoded, st


def load_gachabase_index():
    """Récupère la liste des agents Live + Beta depuis les endpoints __data.json de Gachabase."""
    idx = {}
    sample_logged = False

    for path in ("/agents/beta", "/agents"):
        nodes, st = fetch_sveltekit_data(path)
        if not nodes:
            print(f"[DIAG] Gachabase {path}/__data.json status={st}")
            continue

        def walk(obj):
            nonlocal sample_logged
            if isinstance(obj, dict):
                # Identifie un objet agent (id ou slug + nom)
                ident = obj.get("slug") or obj.get("id") or obj.get("code")
                names = [
                    obj.get(k)
                    for k in ("name", "en", "nameEn", "fullName", "codename", "codeName", "title")
                    if isinstance(obj.get(k), str) and 2 <= len(obj.get(k).strip()) <= 45
                ]
                if ident is not None and names:
                    ident_str = str(ident).strip("/")
                    if not sample_logged:
                        sample_logged = True
                        print(f"[DIAG] Gachabase exemple objet ({path}) : keys={sorted(obj.keys())[:16]} id={ident_str} names={names[:2]}")
                    for nm in names:
                        idx[norm_key(nm)] = {"id": ident_str, "is_beta": "beta" in path, "raw": obj}
                    idx[norm_key(ident_str.replace("-", " ").replace("_", " "))] = {"id": ident_str, "is_beta": "beta" in path, "raw": obj}
                for v in obj.values():
                    walk(v)
            elif isinstance(obj, list):
                for it in obj:
                    walk(it)

        for n in nodes:
            walk(n)

    return idx


def compute_core_datamine_stats(node_obj):
    """Tente de calculer les stats Lv.60 + Core A–F si l'objet suit le format datamine ZZZ."""
    best = None

    def walk(obj):
        nonlocal best
        if best is not None:
            return
        if isinstance(obj, dict):
            # Format 1 : stats déjà calculées dans un dict plat (hp, atk, def, ...)
            keys_low = {re.sub(r"[^a-z0-9]", "", k.lower()): k for k in obj.keys()}
            if ("hp" in keys_low or "hpmax" in keys_low) and ("atk" in keys_low or "attack" in keys_low) and ("def" in keys_low or "defence" in keys_low or "defense" in keys_low):
                mapped = {}
                for kn, ok in keys_low.items():
                    v = obj.get(ok)
                    if isinstance(v, (dict, list)) or v is None:
                        continue
                    if kn in ("hp", "hpmax"):
                        mapped["hp"] = v
                    elif kn in ("atk", "attack"):
                        mapped["atk"] = v
                    elif kn in ("def", "defence", "defense"):
                        mapped["def"] = v
                    elif "impact" in kn or kn in ("imp", "breakstun"):
                        mapped["imp"] = v
                    elif "critrate" in kn or kn in ("cr", "crit"):
                        mapped["cr"] = (float(v) / 100.0) if isinstance(v, (int, float)) and v > 100 else v
                    elif "critdmg" in kn or kn == "cd":
                        mapped["cd"] = (float(v) / 100.0) if isinstance(v, (int, float)) and v > 500 else v
                    elif "mastery" in kn or kn in ("am", "elementabnormalpower"):
                        mapped["am"] = v
                    elif "proficiency" in kn or kn in ("ap", "elementmystery"):
                        mapped["ap"] = v
                    elif "penratio" in kn or kn == "pen":
                        mapped["pen"] = (float(v) / 100.0) if isinstance(v, (int, float)) and v > 100 else v
                    elif "energy" in kn or "sprecover" in kn or kn == "er":
                        mapped["er"] = (float(v) / 100.0) if isinstance(v, (int, float)) and v > 10 else v
                cand = normalize_stat_entry(mapped, require_secondary=True)
                if cand:
                    best = cand
                    return

            for v in obj.values():
                walk(v)
        elif isinstance(obj, list):
            for it in obj:
                walk(it)

    walk(node_obj)
    return best


def fetch_from_gachabase(agent_name: str, gb_index: dict):
    nk = norm_key(agent_name)
    candidates = []
    if nk in gb_index:
        candidates.append(gb_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        k_al = norm_key(al.replace("-", " "))
        if k_al in gb_index and gb_index[k_al] not in candidates:
            candidates.append(gb_index[k_al])

    # Fallback slug direct si index vide
    if not candidates:
        candidates.append({"id": slugify(agent_name), "is_beta": True, "raw": None})

    for info in candidates:
        ident = info["id"]
        paths = [f"/agents/{ident}", f"/agents/beta/{ident}"] if not info["is_beta"] else [f"/agents/beta/{ident}", f"/agents/{ident}"]
        for p in paths:
            nodes, st = fetch_sveltekit_data(p)
            if nodes:
                parsed = compute_core_datamine_stats(nodes)
                if parsed:
                    return parsed, "gachabase"
                if not DIAG_ONCE["gb_detail"]:
                    DIAG_ONCE["gb_detail"] = True
                    # Affiche un aperçu compact des clés du JSON détail Gachabase pour calibrage exact
                    summary = []
                    for n in nodes:
                        if isinstance(n, dict):
                            summary.append({k: (list(v.keys())[:10] if isinstance(v, dict) else type(v).__name__) for k, v in list(n.items())[:10]})
                    print(f"[DIAG] Gachabase détail ({p}, status={st}) : {json.dumps(summary, ensure_ascii=False)[:450]}")

    return None, None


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
    gb_idx = load_gachabase_index()
    print(f"Index Gachabase chargé : {len(gb_idx)} entrées")

    result = {}
    counts = {"prydwen": 0, "gachabase": 0, "kept_manual": 0, "kept_prev": 0}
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

        entry, source, _ = fetch_from_prydwen(name, prydwen_idx, unique_prydwen_slugs)

        if not entry:
            entry, source = fetch_from_gachabase(name, gb_idx)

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

        time.sleep(0.08)

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("\n--- RÉSUMÉ ---")
    print(f"Prydwen: {counts['prydwen']} | Gachabase: {counts['gachabase']} | Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}")
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")


if __name__ == "__main__":
    main()
