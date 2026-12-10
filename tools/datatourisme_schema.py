"""Bounded schema inspection of existing tourism data; read only."""
import json
from pathlib import Path
from collections import Counter

root = Path(__file__).resolve().parents[1] / "data" / "tourisme"
fields = ("isLocatedAt", "takesPlaceAt", "hasMainRepresentation", "hasRepresentation", "hasDescription", "hasContact", "offers")

def shape(value, depth=0):
    if depth >= 4:
        return type(value).__name__
    if isinstance(value, dict):
        return {k: shape(v, depth+1) for k,v in list(value.items())[:12]}
    if isinstance(value, list):
        return [shape(value[0], depth+1)] if value else []
    return type(value).__name__

def main():
    report = {}
    for zone in ("ispagnac", "savignac", "jalberterie"):
        data = json.loads((root / (zone + ".json")).read_text(encoding="utf-8"))
        records = data["records"]
        counts = Counter()
        for record in records:
            for field in fields:
                if record["fiche"].get(field):
                    counts[field] += 1
        report[zone] = {"records": len(records), "populatedFields": dict(counts)}
        if zone == "ispagnac":
            report[zone]["schema"] = {}
            for field in fields:
                sample = next((r["fiche"][field] for r in records if r["fiche"].get(field)), None)
                report[zone]["schema"][field] = shape(sample)
    output = json.dumps(report, ensure_ascii=False, indent=2)
    if len(output.encode("utf-8")) > 10000:
        raise ValueError("Schema report exceeds limit")
    print(output)

if __name__ == "__main__":
    main()
