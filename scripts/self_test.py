#!/usr/bin/env python3
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from parse_request import parse

root = pathlib.Path(__file__).parents[1]
fixtures = json.loads((root / "tests" / "fixtures.json").read_text())
for case in fixtures:
    got = parse(case["text"])
    assert got["brand_hint"] == case["brand"], (case, got)
    assert got["connectivity_hint"] == case["connectivity"], (case, got)
    assert got["sim_hint"] == case["sim"], (case, got)
    assert got["verification_note"].startswith("Pistas")
required = [root / "SKILL.md", root / "README.md", root / "LICENSE", root / "references" / "generation-and-qa.md", root / "prompts" / "product-photo.md"]
assert all(p.exists() and p.stat().st_size > 0 for p in required)
print(f"OK: {len(fixtures)} fabricantes cubiertos; estructura y parser válidos.")
