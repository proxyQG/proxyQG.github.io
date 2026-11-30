#!/usr/bin/env python3
"""
Met à jour automatiquement js/data/agent_stats.json avec les stats exactes
Niveau 60 + cumul des passifs Core A–F de chaque agent présent dans js/data/agents.json.

Sources :
1. Prydwen (/zenless/characters/) -> stats Lv.60 + Core A–F cumulées
2. Gachabase (zzz.gachabase.net Live & Beta) -> agents 3.x / bêta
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

DIAG_ONCE = {"gb_detail": False, "gb_html": False}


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


def parse_json_or_ndjson(raw: str):
    if not raw:
        return None
    s = raw.strip()
    if not s:
        return None
    try:
        return json.loads(s)
    except Exception:
        pass
    # SvelteKit 2 streaming / NDJSON : plusieurs objets JSON séparés par des sauts de ligne
    objs = []
    for line in s.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            objs.append(json.loads(line))
        except Exception:
            continue
    if objs:
        return objs[0]
    return None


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
# SOURCE 2 : GACHABASE (SvelteKit Live & Beta)
# ==========================================================
def decode_sveltekit_node(data_list):
    if not isinstance(data_list, list) or not data_list:
        return None
    cache = {}
    visiting = set()

    def resolve(idx, depth=0):
        if depth > 24 or not isinstance(idx, int):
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


def build_data_json_url(path_or_url: str) -> str:
    clean = path_or_url.replace("https://zzz.gachabase.net", "")
    path_part, _, query_part = clean.partition("?")
    path_part = path_part.rstrip("/")
    if not path_part.endswith("/__data.json"):
        path_part = f"{path_part}/__data.json"
    if query_part:
        if "lang=" not in query_part:
            query_part = f"{query_part}&lang=en"
    else:
        query_part = "lang=en"
    return f"https://zzz.gachabase.net{path_part}?{query_part}"


def fetch_sveltekit_data(path_or_url: str, depth: int = 0):
    url = build_data_json_url(path_or_url)
    raw, st = fetch_url(url)
    if not raw:
        return None, st, None

    payload = parse_json_or_ndjson(raw)
    if not isinstance(payload, dict):
        return None, f"non-json({st}, head={raw[:110]!r})", None

    # Suit une redirection SvelteKit JSON (ex: /agents -> /agents/beta?lang=en)
    if payload.get("type") == "redirect" and payload.get("location") and depth < 2:
        return fetch_sveltekit_data(payload["location"], depth + 1)

    if not isinstance(payload.get("nodes"), list):
        return None, st, payload

    decoded = []
    for node in payload["nodes"]:
        if isinstance(node, dict) and node.get("type") == "data" and isinstance(node.get("data"), list):
            d = decode_sveltekit_node(node["data"])
            if d is not None:
                decoded.append(d)
    return decoded, st, payload


def load_gachabase_index():
    """Extrait tous les liens d'agents depuis le <body> complet (sans limite 600 chars) + __data.json."""
    idx = {}
    card_entries = []  # (norm_text, href) pour recherche souple
    all_internal_hrefs = []

    html, st = fetch_url("https://zzz.gachabase.net/agents/beta?lang=en")
    if html:
        bpos = html.lower().find("<body")
        body = html[bpos:] if bpos != -1 else html

        for m in re.finditer(r'<a\b[^>]*\bhref=["\']([^"\']+)["\'][^>]*>', body, re.IGNORECASE):
            href = html_lib.unescape(m.group(1)).strip()
            if not href or href.startswith("#") or href.startswith("mailto:"):
                continue
            if href.startswith("http") and "zzz.gachabase.net" not in href:
                continue

            rel = href.replace("https://zzz.gachabase.net", "")
            path_only = rel.split("?")[0].rstrip("/")
            if path_only and path_only not in all_internal_hrefs:
                all_internal_hrefs.append(path_only)

            segs = [s for s in path_only.split("/") if s]
            # Cherche la fin du bloc <a> sans limite à 600 chars
            close_pos = body.find("</a>", m.end())
            inner = body[m.end() : min(close_pos, m.end() + 4000)] if close_pos != -1 else ""
            txt = strip_html_noise(inner)
            alts = [html_lib.unescape(a).strip() for a in re.findall(r'\balt=["\']([^"\']{2,50})["\']', inner, re.IGNORECASE)]

            if len(segs) >= 2 and segs[0].lower() in ("agents", "agent", "characters"):
                last_seg = segs[-1].lower()
                if last_seg not in ("beta", "live", "tier-list", "builds", "stats"):
                    idx[norm_key(last_seg.replace("-", " ").replace("_", " "))] = rel
                    for a in alts:
                        idx[norm_key(a)] = rel
                    if txt and len(txt) <= 80:
                        idx[norm_key(txt)] = rel
                        card_entries.append((norm_key(txt), rel))
                    for a in alts:
                        card_entries.append((norm_key(a), rel))

        print(f"[DIAG] Gachabase body hrefs uniques ({len(all_internal_hrefs)}) : {all_internal_hrefs[:15]}")
    else:
        print(f"[DIAG] Gachabase /agents/beta HTML status={st}")

    # Tente aussi __data.json (NDJSON supporté)
    nodes, dst, _ = fetch_sveltekit_data("/agents/beta?lang=en")
    if nodes:
        print(f"[DIAG] Gachabase /agents/beta/__data.json OK (nodes={len(nodes)})")
        for n in nodes:
            if isinstance(n, dict) and isinstance(n.get("items"), list):
                for it in n["items"]:
                    if isinstance(it, dict):
                        href = it.get("href") or it.get("url") or it.get("path") or ""
                        nm = it.get("name") or it.get("label") or it.get("title") or ""
                        if isinstance(href, str) and "/agent" in href.lower() and isinstance(nm, str) and nm.strip():
                            idx[norm_key(nm)] = href
                            card_entries.append((norm_key(nm), href))
    else:
        print(f"[DIAG] Gachabase /agents/beta/__data.json échec : {dst}")

    return idx, card_entries


def extract_flat_stats_dict(d: dict):
    keys_low = {re.sub(r"[^a-z0-9]", "", k.lower()): k for k in d.keys()}
    if not (("hp" in keys_low or "hpmax" in keys_low) and ("atk" in keys_low or "attack" in keys_low) and ("def" in keys_low or "defence" in keys_low or "defense" in keys_low)):
        return None
    mapped = {}
    for kn, ok in keys_low.items():
        v = d.get(ok)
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
    return normalize_stat_entry(mapped, require_secondary=True)


def extract_stats_from_gachabase_nodes(nodes: list):
    for node in reversed(nodes):
        found = None

        def walk(obj):
            nonlocal found
            if found is not None:
                return
            if isinstance(obj, dict):
                cand = extract_flat_stats_dict(obj)
                if cand:
                    found = cand
                    return
                for v in obj.values():
                    walk(v)
            elif isinstance(obj, list):
                for it in reversed(obj):
                    walk(it)

        walk(node)
        if found:
            return found
    return None


def fetch_from_gachabase(agent_name: str, gb_index: dict, card_entries: list):
    nk = norm_key(agent_name)
    paths = []

    def add(p):
        if p and p not in paths:
            paths.append(p)

    if nk in gb_index:
        add(gb_index[nk])
    for al in ALIAS_SLUGS.get(nk, []):
        k_al = norm_key(al.replace("-", " "))
        if k_al in gb_index:
            add(gb_index[k_al])

    # Match sur le texte / alt des cartes du body
    for txt_norm, href in card_entries:
        if nk in txt_norm.split() or nk == txt_norm:
            add(href)

    for p in paths:
        # 1) SvelteKit __data.json (NDJSON supporté)
        nodes, st, _ = fetch_sveltekit_data(p)
        if nodes and len(nodes) > 1:
            parsed = extract_stats_from_gachabase_nodes(nodes[1:])
            if parsed:
                return parsed, "gachabase-json"
            if not DIAG_ONCE["gb_detail"]:
                DIAG_ONCE["gb_detail"] = True
                page_node = nodes[-1]
                if isinstance(page_node, dict):
                    preview = {k: (list(v.keys())[:14] if isinstance(v, dict) else (f"list[{len(v)}]" if isinstance(v, list) else str(v)[:60])) for k, v in list(page_node.items())[:15]}
                    print(f"[DIAG] Gachabase page_node ({p}) : {json.dumps(preview, ensure_ascii=False)[:700]}")
                    for subk, subv in page_node.items():
                        if isinstance(subv, dict) and any(x in subk.lower() for x in ("agent", "char", "unit", "stat", "core", "data")):
                            sp = {sk: (list(sv.keys())[:10] if isinstance(sv, dict) else (f"list[{len(sv)}]" if isinstance(sv, list) else str(sv)[:50])) for sk, sv in list(subv.items())[:20]}
                            print(f"[DIAG] Gachabase {subk} : {json.dumps(sp, ensure_ascii=False)[:700]}")

        # 2) HTML SSR de la page agent
        full_url = p if p.startswith("http") else f"https://zzz.gachabase.net{p}"
        if "lang=" not in full_url:
            full_url += ("&" if "?" in full_url else "?") + "lang=en"
        html, hst = fetch_url(full_url)
        if html:
            text = strip_html_noise(html)
            for m in re.finditer(r"\bHP\s+\d[\d,.]*", text):
                entry = extract_stats_from_text_chunk(text[m.start() : m.start() + 900])
                if entry:
                    return entry, "gachabase-html"
            if not DIAG_ONCE["gb_html"]:
                DIAG_ONCE["gb_html"] = True
                hp_pos = text.find("HP")
                snip = text[max(0, hp_pos - 40) : hp_pos + 380] if hp_pos != -1 else text[:380]
                print(f"[DIAG] Gachabase HTML ({full_url}, status={hst}) : {snip}")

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
    gb_idx, gb_cards = load_gachabase_index()
    print(f"Index Gachabase chargé : {len(gb_idx)} entrées ({len(gb_cards)} cartes)")

    result = {}
    counts = {"prydwen": 0, "gachabase-json": 0, "gachabase-html": 0, "kept_manual": 0, "kept_prev": 0}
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

        if not entry:
            entry, source = fetch_from_gachabase(name, gb_idx, gb_cards)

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
    print(
        f"Prydwen: {counts['prydwen']} | Gachabase(JSON): {counts['gachabase-json']} | "
        f"Gachabase(HTML): {counts['gachabase-html']} | Manuels: {counts['kept_manual']} | Conservés: {counts['kept_prev']}"
    )
    print(f"Manquants ({len(missing)}) : {', '.join(missing) or 'Aucun'}")


if __name__ == "__main__":
    main()
