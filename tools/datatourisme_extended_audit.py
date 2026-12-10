import os,json,time,urllib.request,urllib.parse
from collections import Counter
zones={"ispagnac":(44.37,3.535),"jalberterie":(44.16,1.89),"savignac":(43.52,.98)}
fields="uuid,type,uri,lastUpdateDatatourisme,hasReview,hasFeature,hasTheme,hasClientTarget,hasAudience,hasPracticeCondition,hasDifficultyLevel,hasTourType,hasCuisineType,hasFoodProduct,hasGeographicReach,hasBookingContact,hasPaymentMethod,hasLanguage,hasAccessibility,hasDuration,hasDistance,hasElevation"
for zone,(lat,lon) in zones.items():
    counts=Counter(); shapes=Counter(); ids=set()
    for page in range(1,101):
        q=urllib.parse.urlencode(dict(geo_distance=f"{lat},{lon},30km",lang="fr",page_size=100,page=page,fields=fields))
        req=urllib.request.Request("https://api.datatourisme.fr/v1/catalog?"+q,headers={"X-API-Key":os.environ["DATATOURISME_API_KEY"]})
        with urllib.request.urlopen(req,timeout=45) as response: data=json.load(response)
        for record in data["objects"]:
            uid=record["uuid"]
            if uid in ids: continue
            ids.add(uid)
            for k,v in record.items():
                if not v: continue
                counts[k]+=1
                if k in ("hasReview","hasFeature","hasTheme","hasClientTarget"):
                    for item in (v if isinstance(v,list) else [v]):
                        if isinstance(item,dict):
                            shapes.update(k+"."+key for key in item)
        if not data["meta"].get("next"):
            if len(ids)!=data["meta"]["total"]: raise ValueError("Incomplete catalog")
            break
        time.sleep(.65)
    else: raise ValueError("Pagination limit")
    print(json.dumps({"zone":zone,"records":len(ids),"coverage":dict(counts),"nestedKeys":dict(shapes.most_common(60))},ensure_ascii=False))
