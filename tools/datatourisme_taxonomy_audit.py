import json
from pathlib import Path
from collections import Counter
from datatourisme_taxonomy import classify
for path in sorted(Path("data/tourisme").glob("*.json")):
    groups=Counter(); unmapped=Counter(); total=0; lodging_only=0
    for r in json.loads(path.read_text(encoding="utf-8"))["records"]:
        c=classify(r["fiche"].get("type"))
        groups.update(c["groups"]); total+=1
        if c["groups"]==["autres"]: unmapped.update(c["sourceTypes"])
        if c["groups"]==["hebergements"]: lodging_only+=1
    print(json.dumps({"zone":path.stem,"total":total,"groups":dict(groups),"lodgingOnly":lodging_only,"unclassifiedTypes":dict(unmapped.most_common(30))},ensure_ascii=False))
