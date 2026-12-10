"""Read a single catalog page without field projection; never print records."""
import os,json,urllib.request,urllib.parse
from collections import Counter
q=urllib.parse.urlencode(dict(geo_distance="44.37,3.535,30km",lang="fr",page_size=10,page=1))
req=urllib.request.Request("https://api.datatourisme.fr/v1/catalog?"+q,headers={"X-API-Key":os.environ["DATATOURISME_API_KEY"]})
with urllib.request.urlopen(req,timeout=45) as response:
    data=json.load(response)
records=data["objects"]
print(json.dumps({"sampleCount":len(records),"total":data.get("meta",{}).get("total"),"fields":dict(Counter(k for r in records for k in r))},ensure_ascii=False))
