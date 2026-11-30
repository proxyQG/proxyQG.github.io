#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources :
1. Prydwen (/zenless/characters/) -> stats Lv.60 + Core A–F cumulées
2. Gachabase (zzz.gachabase.net/agents & /agents/beta) -> agents 3.x / bêta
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


def parse_num(val):
    if val is None or val == "":
        return None
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).replace(",", ".").replace("%", "").replace("\u00a0", "").replace(" ", "").strip()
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
    marker = -1
    for needle in ("Stats at level 60", "level 60 (including Core", "Anomaly Mastery"):
        pos = html.find(needle)
        if pos != -1:
            marker = max(0, pos - 1200) if needle == "Anomaly Mastery" else pos
            break
    if marker == -1:
        return None

    chunk = strip_html_noise(html[marker : marker + 45000])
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
            # Match si tous les mots clés de l'agent sont dans le slug (ex: "soldier 0 anby" ou "phoenix" -> "phoenix-reffaella")
            if tokens.issubset(sl_tokens):
                if len(tokens) == 1 and any(b in sl_tokens for b in ("soldier", "starlight", "silver")):
                    continue
                add(sl)

    return slugs


def fetch_from_prydwen(agent_name: str, slug_index: dict, unique_slugs: set):
    diag_pages = []
    for sl in resolve_prydwen_slugs(agent_name, slug_index, unique_slugs):
        html, st = fetch_url(f"https://www.prydwen.gg/zenless/characters/{sl}")
        if html:
            parsed = extract_prydwen_stats_from_html(html)
            if parsed:
                return parsed, "prydwen", sl, diag_pages
            diag_pages.append(f"{sl}(HTTP {st}, stats non parsées)")
    return None, None, None, diag_pages


# ==========================================================
# SOURCE 2 : GACHABASE (zzz.gachabase.net - Live & Beta)
# ==========================================================
def load_gachabase_index():
    idx = {}
    sample_diag = None
    for url in (
        "https://zzz.gachabase.net/agents?lang=en",
        "https://zzz.gachabase.net/agents/beta?lang=en",
    ):
        html, st = fetch_url(url)
        if not html:
            print(f"[DIAG] Gachabase {url} status={st}")
            continue

        # 1) Liens classiques ou avec préfixe langue (/en/agents/..., /agents/..., /agent/...)
        for m in re.finditer(r'href=["\']([^"\']*agents?/([a-z0-9\-_]+)(?:\?[^"\']*)?)["\']', html, re.IGNORECASE):
            full_path = m.group(1)
            sl = m.group(2).strip("/").lower()
            if sl and sl not in ("beta", "tier-list", "builds", "stats"):
                idx[norm_key(sl.replace("-", " ").replace("_", " "))] = full_path

        # 2) Scan des slugs/noms dans le JSON/RSC embarqué
        unesc = html.replace('\\"', '"')
        for m in re.finditer(r'"slug"\s*:\s*"([a-z0-9\-_]+)"[^\}]{0,200}?"name"\s*:\s*"([^"]{2,40})"', unesc, re.IGNORECASE):
            sl, nm = m.group(1).lower(), m.group(2)
            idx[norm_key(nm)] = f"/agents/{sl}?lang=en"
            idx[norm_key(sl.replace("-", " "))] = f"/agents/{sl}?lang=en"

        if not idx and sample_diag is None:
            hrefs = re.findall(r'href=["\']([^"\']{2,80})["\']', html)[:12]
            api_hints = re.findall(r'https?://[a-z0-9.\-]*gachabase[a-z0-9./\-_]*|/api/[a-z0-9./\-_]+', unesc, re.IGNORECASE)[:8]
            sample_diag = f"status={st} len={len(html)} hrefs={hrefs} apis={api_hints}"

    if not idx and sample_diag:
        print(f"[DIAG] Gachabase structure : {sample_diag}")
    return idx


def parse_gachabase_page(html: str):
    if not html:
        return None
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
            return entry
    return None


def fetch_from_gachabase(agent_name: str, gb_index: dict):
    nk = norm_key(agent_name)
    paths = []
    if nk in gb_index:
        paths.append(gb_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        p = f"/agents/{al}?lang=en"
        if p not in paths:
            paths.append(p)
    auto_p = f"/agents/{slugify(agent_name)}?lang=en"
    if auto_p not in paths:
        paths.append(auto_p)

    for p in paths:
        url = p if p.startswith("http") else f"https://zzz.gachabase.net{p}"
        html, _ = fetch_url(url)
        if html:
            parsed = parse_gachabase_page(html)
            if parsed:
                return parsed, "gachabase"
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
    used_prydwen_slugs = set()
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

        entry, source, matched_slug, diag_pages = fetch_from_prydwen(name, prydwen_idx, unique_prydwen_slugs)
        if matched_slug:
            used_prydwen_slugs.add(matched_slug)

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
            extra = f" | Prydwen: {', '.join(diag_pages)}" if diag_pages else ""
            print(f"[MISS] {name}{extra}")

        time.sleep(0.1)

    OUTPUT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    unused = sorted(unique_prydwen_slugs - used_prydwen_slugs)
    print("\n--- RÉSUMÉ ---")
    print(f"Prydwen: {counts['prydwen']} | Gachabase: {counts['gachabase']} | Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}")
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")
    if unused:
        print(f"[DIAG] Slugs Prydwen non utilisés ({len(unused)}) : {', '.join(unused)}")


if __name__ == "__main__":
    main()
