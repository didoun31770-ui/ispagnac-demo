"""Local, read-only tourism audit. No API requests or publication."""
import collections
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1] / "data" / "tourisme"

def main():
    report = {}
    for zone in ("ispagnac", "savignac", "jalberterie"):
        path = ROOT / (zone + ".json")
        raw = path.read_text(encoding="utf-8")
        data = json.loads(raw)
        records = data["records"]
        ids = [r["fiche"].get("uuid") for r in records]
        counts = collections.Counter(c for r in records for c in r["categories"])
        report[zone] = {
            "bytes": path.stat().st_size,
            "radiusKm": data["radiusKm"],
            "records": len(records),
            "categories": dict(counts),
            "missingIds": sum(not i for i in ids),
            "duplicateIds": len(ids) - len(set(ids)),
            "encodedImageMarker": any(m in raw.lower() for m in ("data:" + "image/", ";" + "base64,")),
        }
    output = json.dumps(report, ensure_ascii=False, indent=2)
    if len(output.encode("utf-8")) > 10000:
        raise ValueError("Diagnostic too large")
    print(output)
    if any(v["missingIds"] or v["duplicateIds"] or v["encodedImageMarker"] for v in report.values()):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
