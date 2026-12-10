"""Aggregate actual source types without exporting individual records."""
import json
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parents[1]/"data"/"tourisme"
for zone in ("ispagnac","savignac","jalberterie"):
    counts=Counter()
    for r in json.loads((root/(zone+".json")).read_text(encoding="utf-8"))["records"]:
        types=r["fiche"].get("type",[])
        if not isinstance(types,list): types=[types]
        counts.update(set(json.dumps(t,ensure_ascii=False,sort_keys=True) if not isinstance(t,str) else t for t in types))
    print(json.dumps({"zone":zone,"types":dict(counts.most_common())},ensure_ascii=False))
