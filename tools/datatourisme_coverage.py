import os,json,time,urllib.request,urllib.parse,collections
key=os.environ["DATATOURISME_API_KEY"]
fields="uuid,label,type,isLocatedAt,hasDescription,hasMainRepresentation,hasRepresentation,hasContact,hasBeenCreatedBy,lastUpdate,offers,takesPlaceAt,hasOpeningHoursSpecification"
for name,lat,lon in [("Ispagnac",44.37,3.535),("Varen",44.16,1.89),("Savignac-Mona",43.52,0.98)]:
    for category,endpoint,filters in [("Restaurants","catalog","type=Restaurant"),("Lieux","placeOfInterest",""),("Itineraires","tour",""),("Evenements","entertainmentAndEvent","")]:
        params=dict(geo_distance=f"{lat},{lon},30km",lang="fr",fields=fields,page_size=100,page=1)
        if filters: params["filters"]=filters
        items={}
        for page in range(1,51):
            params["page"]=page
            url="https://api.datatourisme.fr/v1/"+endpoint+"?"+urllib.parse.urlencode(params)
            try:
                with urllib.request.urlopen(urllib.request.Request(url,headers={"X-API-Key":key}),timeout=30) as r: data=json.load(r)
            except urllib.error.HTTPError as e: raise SystemExit(f"{name} {category}: HTTP {e.code}")
            for obj in data["objects"]: items[obj["uuid"]]=obj
            time.sleep(.6)
            if not data["meta"].get("next"): break
        counts={f:sum(bool(o.get(f)) for o in items.values()) for f in fields.split(",")}
        print(json.dumps({"zone":name,"category":category,"total":data["meta"]["total"],"retrieved":len(items),"coverage":counts},ensure_ascii=False))
        for f in ["hasMainRepresentation","hasDescription","hasOpeningHoursSpecification","offers","takesPlaceAt"]:
            sample=next((o[f] for o in items.values() if o.get(f)),None)
            if sample: print(f, json.dumps(sample,ensure_ascii=False)[:1800])
