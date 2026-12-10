"""Read-only catalog coverage audit, no records printed or published."""
import os,json,time,urllib.request,urllib.parse
from collections import Counter
zones={"ispagnac":(44.37,3.535),"jalberterie":(44.16,1.89),"savignac":(43.52,.98)}
for zone,(lat,lon) in zones.items():
    ids=set(); fields=Counter(); types=Counter()
    for page in range(1,101):
        q=urllib.parse.urlencode(dict(geo_distance=f"{lat},{lon},30km",lang="fr",page_size=100,page=page))
        req=urllib.request.Request("https://api.datatourisme.fr/v1/catalog?"+q,headers={"X-API-Key":os.environ["DATATOURISME_API_KEY"]})
        with urllib.request.urlopen(req,timeout=45) as response: data=json.load(response)
        for r in data["objects"]:
            uid=r["uuid"]
            if uid in ids: raise ValueError("Duplicate catalog ID")
            ids.add(uid); fields.update(r.keys())
            types.update(set(t for t in r.get("type",[]) if isinstance(t,str)))
        if not data["meta"].get("next"):
            if len(ids)!=data["meta"]["total"]: raise ValueError("Incomplete catalog")
            break
        time.sleep(.65)
    else: raise ValueError("Page limit")
    print(json.dumps({"zone":zone,"total":len(ids),"fields":dict(fields),"typeCount":len(types)},ensure_ascii=False))
