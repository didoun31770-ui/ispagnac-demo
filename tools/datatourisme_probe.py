import os,json,time,urllib.request,urllib.parse,datetime
key=os.environ.get("DATATOURISME_API_KEY")
if not key: raise SystemExit("Secret absent")
base="https://api.datatourisme.fr/v1/entertainmentAndEvent"
for radius in (30,50):
    items=[]
    for page in range(1,21):
        url=base+"?"+urllib.parse.urlencode(dict(geo_distance=f"44.37,3.535,{radius}km",lang="fr",fields="uuid,label,type,isLocatedAt,lastUpdate,lastUpdateDatatourisme,takesPlaceAt,hasBeenCreatedBy",page=page,page_size=100))
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"X-API-Key":key,"Accept":"application/json"}),timeout=30) as r: data=json.load(r)
        except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}")
        objects=data["objects"]; meta=data["meta"]; items.extend(objects)
        if not meta.get("next"): break
        time.sleep(0.6)
    print(f"Rayon {radius} km : {len(items)} objets récupérés / {meta.get('total')} annoncés")
    today=datetime.date.today()
    counts={7:0,30:0,90:0}; missing=0; samples=[]
    for item in items:
        periods=item.get("takesPlaceAt") or []
        if isinstance(periods,dict): periods=[periods]
        dates=[]
        for p in periods:
            if not isinstance(p,dict): continue
            try:
                start=datetime.date.fromisoformat(str(p.get("startDate"))[:10])
                end=datetime.date.fromisoformat(str(p.get("endDate") or start)[:10])
                dates.append((start,end))
            except ValueError: pass
        if not dates: missing+=1
        for n in counts:
            if any(e>=today and s<=today+datetime.timedelta(days=n-1) for s,e in dates): counts[n]+=1
        if any(e>=today and s<=today+datetime.timedelta(days=89) for s,e in dates) and len(samples)<8:
            samples.append({"label":item.get("label"),"periods":dates,"updated":item.get("lastUpdate")})
    print("Evenements par horizon :",counts,"sans dates exploitables :",missing)
    print(json.dumps(samples,ensure_ascii=False,default=str))
    if items: print("Champs disponibles :",sorted(items[0].keys()))
