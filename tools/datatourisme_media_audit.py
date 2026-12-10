"""Bounded aggregate audit of media metadata, without network requests."""
import json
from collections import Counter
from pathlib import Path
from datatourisme_normalize import objects, strings, urls
root=Path(__file__).resolve().parents[1]/"data"/"tourisme"
for zone in ("ispagnac","savignac","jalberterie"):
    counts=Counter()
    keys=Counter()
    for record in json.loads((root/(zone+".json")).read_text())["records"]:
        f=record["fiche"]
        seen=set()
        for key in ("hasMainRepresentation","hasRepresentation"):
            for m in objects(f.get(key)):
                annotations=objects(m.get("hasAnnotation"))
                for a in annotations:
                    keys.update("annotation."+k for k in a)
                keys.update("representation."+k for k in m)
                for resource in objects(m.get("hasRelatedResource")):
                    keys.update("resource."+k for k in resource)
                    for url in urls(resource.get("locator")):
                        if url in seen: continue
                        seen.add(url)
                        counts["references"]+=1
                        counts["https"]+=url.startswith("https://")
                        counts["withCredits"]+=bool([s for a in annotations for s in strings(a.get("credits"))])
                        counts["imageExtension"]+=url.split("?")[0].lower().endswith((".jpg",".jpeg",".png",".webp",".gif"))
        counts["recordsWithMedia"]+=bool(seen)
    print(json.dumps({"zone":zone,"counts":dict(counts),"metadataKeys":dict(keys.most_common(30))},ensure_ascii=False))
