"""Segment an existing index without modifying details or source."""
import json,sys
from pathlib import Path
LIMITS=(5,10,20,30,40,50,60)
def segment(root):
    root=Path(root)
    data=json.loads((root/"index.json").read_text())
    bands={n:[] for n in LIMITS}
    ids=set()
    for r in data["records"]:
        uid=r["id"]
        if uid in ids: raise ValueError("Duplicate UUID")
        ids.add(uid)
        d=r["location"]["distanceKm"]
        if not 0<=d<=60: raise ValueError("Distance outside coverage")
        if not (root/r["detail"]).is_file(): raise ValueError("Missing detail")
        bands[next(n for n in LIMITS if d<=n)].append(r)
    manifest={"radiusKm":60,"generated":data["generated"],"bands":[]}
    for n,rows in bands.items():
        name=f"band-{n}.json"
        raw=json.dumps(rows,ensure_ascii=False,separators=(",",":"),allow_nan=False)
        if "data:image/" in raw.lower() or ";base64," in raw.lower(): raise ValueError("Encoded resource")
        (root/name).write_text(raw,encoding="utf-8")
        manifest["bands"].append({"maxKm":n,"file":name,"count":len(rows),"bytes":(root/name).stat().st_size})
    assert sum(x["count"] for x in manifest["bands"])==len(ids)
    (root/"manifest.json").write_text(json.dumps(manifest),encoding="utf-8")
    return manifest
if __name__=="__main__":
    print(json.dumps(segment(sys.argv[1])))
