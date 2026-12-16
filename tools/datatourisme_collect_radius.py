import os,json,time,urllib.request,urllib.parse,datetime,pathlib,argparse
KEY=os.environ["DATATOURISME_API_KEY"]
ZONES={"ispagnac":(44.371538,3.534206),"jalberterie":(44.16,1.89),"savignac":(43.48883,1.00875)}
FIELDS="uuid,label,type,isLocatedAt,hasDescription,hasMainRepresentation,hasRepresentation,hasContact,hasBeenCreatedBy,lastUpdate,offers,takesPlaceAt,uri,lastUpdateDatatourisme,hasReview,hasFeature,hasTheme,hasClientTarget,hasTourType,hasPracticeCondition,hasBookingContact,hasGeographicReach"
def collect(endpoint,lat,lon,extra,radius):
    result={}
    for page in range(1,501):
        q=dict(geo_distance=f"{lat},{lon},{radius}km",lang="fr",fields=FIELDS,page_size=100,page=page,**extra)
        req=urllib.request.Request("https://api.datatourisme.fr/v1/"+endpoint+"?"+urllib.parse.urlencode(q),headers={"X-API-Key":KEY})
        with urllib.request.urlopen(req,timeout=45) as r: data=json.load(r)
        for o in data["objects"]:
            if not o.get("uuid"): raise ValueError("UUID absent")
            result[o["uuid"]]=o
        time.sleep(.65)
        if not data["meta"].get("next"):
            if len(result)!=data["meta"]["total"]: raise ValueError("Collecte incomplete")
            return result
    raise ValueError("Limite de pagination")
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--output",required=True)
    parser.add_argument("--radius",type=int,choices=[30,60],default=30)
    parser.add_argument("--zone",choices=ZONES,required=True)
    args=parser.parse_args()
    output={}
    for zone,(lat,lon) in ZONES.items():
        if zone != args.zone: continue
        records={}
        for category,endpoint,extra in [("lieux","placeOfInterest",{}),("restaurants","catalog",{"filters":"type=Restaurant"}),("itineraires","tour",{}),("evenements","entertainmentAndEvent",{})]:
            for uid,o in collect(endpoint,lat,lon,extra,args.radius).items():
                if uid not in records: records[uid]={"categories":[],"fiche":o}
                records[uid]["fiche"].update({k:v for k,v in o.items() if v is not None and v != [] and v != {}})
                records[uid]["categories"].append(category)
        for uid,o in collect("catalog",lat,lon,{},args.radius).items():
            if uid not in records: records[uid]={"categories":["catalogue"],"fiche":o}
            else: records[uid]["fiche"].update({k:v for k,v in o.items() if v is not None and v != [] and v != {}})
        if not records: raise ValueError("Collecte vide")
        output[zone]={"source":"DATAtourisme","generated":datetime.datetime.now(datetime.timezone.utc).isoformat(),"radiusKm":args.radius,"records":list(records.values())}
        print(zone,len(records),json.dumps({k:sum(bool(r["fiche"].get(k)) for r in records.values()) for k in FIELDS.split(",")}))
    target=pathlib.Path(args.output)
    target.mkdir(parents=True,exist_ok=True)
    for zone,data in output.items():
        # Photos retained as metadata only pending rights verification.
        content=json.dumps(data,ensure_ascii=False,separators=(",",":"))
        if "data:image/" in content.lower() or ";base64," in content.lower(): raise ValueError("Ressource encodee interdite")
        (target/(zone+".json")).write_text(content,encoding="utf-8")
if __name__=="__main__": main()
