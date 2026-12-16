"""Build a separate tourism index and detail files; never modify source JSON."""
import json
from datatourisme_normalize import normalize
from datatourisme_extended_normalize import normalize_extended
import argparse
from datatourisme_taxonomy import classify
import math
import re
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data" / "tourisme"
ZONES = {"ispagnac": (44.371538, 3.534206), "jalberterie": (44.16, 1.89), "savignac": (43.48883, 1.00875)}

def label(value):
    if isinstance(value, str):
        return value
    if isinstance(value, dict):
        return label(value.get("@fr", value.get("fr", "")))
    if isinstance(value, list):
        return next((s for v in value if (s := label(v))), "")
    return ""

def location(fiche, center):
    for place in fiche.get("isLocatedAt") or []:
        geo = place.get("geo") or {}
        try:
            lat, lon = float(geo["latitude"]), float(geo["longitude"])
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                continue
            a,b = map(math.radians, center)
            c,d = map(math.radians, (lat,lon))
            h = math.sin((c-a)/2)**2 + math.cos(a)*math.cos(c)*math.sin((d-b)/2)**2
            return {"lat":lat,"lon":lon,"distanceKm":round(6371*2*math.asin(math.sqrt(min(1,max(0,h)))),2)}
        except (KeyError, TypeError, ValueError):
            continue
    return None

def write(path, data):
    raw = json.dumps(data, ensure_ascii=False, separators=(",",":"), allow_nan=False)
    if any(m in raw.lower() for m in ("data:"+"image/", ";"+"base64,")):
        raise ValueError("Encoded resource forbidden")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(raw, encoding="utf-8")
    return path.stat().st_size

def build(target, source_root):
    report = {}
    for zone, center in ZONES.items():
        source = json.loads((source_root / (zone+".json")).read_text(encoding="utf-8"))
        index, ids = [], set()
        detail_bytes = 0
        coverage = dict(description=0, phones=0, websites=0, periods=0, mediaCandidates=0, openingHoursRaw=0, offersRaw=0)
        for record in source["records"]:
            fiche = record["fiche"]
            uid = fiche["uuid"]
            if not isinstance(uid,str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,128}",uid) or uid in ids:
                raise ValueError("Invalid or duplicate identifier")
            ids.add(uid)
            relative = "details/"+uid+".json"
            normalized = normalize(fiche)
            extended = normalize_extended(fiche)
            normalized['extended'] = extended
            taxonomy = classify(fiche.get("type"))
            for key in coverage:
                coverage[key] += bool(normalized[key])
            detail_bytes += write(target/zone/relative, {**record, "normalized":normalized, "taxonomy":taxonomy})
            index.append({"id":uid,"label":label(fiche.get("label")),"categories":record["categories"],"taxonomy":taxonomy,"location":location(fiche,center),"detail":relative,"periods":normalized["periods"],"filters":{"themes":extended["themes"],"audiences":extended["audiences"],"petsAllowed":extended["petsAllowed"],"internetAccess":extended["internetAccess"]}})
        index.sort(key=lambda r: (r["location"]["distanceKm"] if r["location"] else math.inf,r["id"]))
        size = write(target/zone/"index.json", {"source":source["source"],"generated":source["generated"],"radiusKm":source["radiusKm"],"records":index})
        for item in index:
            detail = json.loads((target/zone/item["detail"]).read_text(encoding="utf-8"))
            if detail["fiche"]["uuid"] != item["id"]:
                raise ValueError("Broken detail link")
        report[zone] = {"records":len(index),"indexBytes":size,"detailBytes":detail_bytes,"normalizedCoverage":coverage,"missingLabel":sum(not r["label"] for r in index),"missingCoordinates":sum(r["location"] is None for r in index)}
    return report

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--source",required=True,type=Path)
    parser.add_argument("--output",required=True,type=Path)
    args=parser.parse_args()
    print(json.dumps(build(args.output,args.source),ensure_ascii=False,indent=2))
