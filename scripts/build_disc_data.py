#!/usr/bin/env python3
"""
Génère discs/disc-data.json à partir de js/data/agent_database.json et js/data/discs.json.
Élimine ~89 % de données inutiles au Disk Scanner (skills, engines, teams, notes, 4pc, etc.)
afin de passer d'un payload de ~548 Ko brut (~57 Ko gzip) en 2 requêtes à ~55 Ko brut (~8 Ko gzip) en 1 requête.

Utilisation :
    python3 scripts/build_disc_data.py
"""

import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "js" / "data" / "agent_database.json"
DISCS_PATH = ROOT / "js" / "data" / "discs.json"
OUT_PATH = ROOT / "discs" / "disc-data.json"


def build():
    db = json.loads(DB_PATH.read_text(encoding="utf-8"))
    discs = json.loads(DISCS_PATH.read_text(encoding="utf-8"))

    slim_discs = {}
    for key, val in discs.items():
        if not isinstance(val, dict):
            continue
        item = {}
        if "name" in val:
            item["name"] = val["name"]
        if "img" in val:
            item["img"] = val["img"]
        if "twoPiece" in val:
            item["twoPiece"] = val["twoPiece"]
        elif "2pc" in val:
            item["twoPiece"] = val["2pc"]
        slim_discs[key] = item

    slim_agents = {}
    for name, entry in db.items():
        if not isinstance(entry, dict) or not entry.get("statPriority"):
            continue
        slim_builds = []
        for b in (entry.get("discs") or []):
            if not isinstance(b, dict):
                continue
            sb = {}
            if b.get("tag") is not None:
                sb["tag"] = b["tag"]
            if b.get("set1"):
                sb["set1"] = b["set1"]
            if b.get("set2"):
                sb["set2"] = b["set2"]
            slim_builds.append(sb)

        slim_agents[name] = {
            "color": entry.get("color"),
            "element": entry.get("element"),
            "rank": entry.get("rank"),
            "discs": slim_builds,
            "statPriority": entry.get("statPriority"),
        }

    payload = {
        "v": 1,
        "count": len(slim_agents),
        "discs": slim_discs,
        "agents": slim_agents,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    OUT_PATH.write_bytes(raw)

    orig_raw = DB_PATH.stat().st_size + DISCS_PATH.stat().st_size
    orig_gz = len(gzip.compress(DB_PATH.read_bytes(), 9)) + len(gzip.compress(DISCS_PATH.read_bytes(), 9))
    new_gz = len(gzip.compress(raw, 9))
    print(
        f"[build_disc_data] Generated {OUT_PATH.relative_to(ROOT)}: "
        f"{len(slim_agents)} agents, {len(slim_discs)} discs | "
        f"{orig_raw:,} B -> {len(raw):,} B raw (-{(1 - len(raw)/orig_raw)*100:.1f}%) | "
        f"{orig_gz:,} B -> {new_gz:,} B gz (-{(1 - new_gz/orig_gz)*100:.1f}%)"
    )


if __name__ == "__main__":
    build()
