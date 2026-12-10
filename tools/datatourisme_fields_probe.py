import os,json,urllib.request,urllib.parse,urllib.error
base="uuid,label,type,isLocatedAt,hasDescription,hasMainRepresentation,hasRepresentation,hasContact,hasBeenCreatedBy,lastUpdate,offers,takesPlaceAt"
candidates=["uri","lastUpdateDatatourisme","hasReview","hasFeature","hasTheme","hasAudience","hasPracticeCondition","hasDifficultyLevel","hasTourType","hasCuisineType","hasFoodProduct","hasGeographicReach","hasBookingContact","hasPaymentMethod","hasLanguage","hasAccessibility","hasClientTarget","hasDuration","hasDistance","hasElevation"]
for field in candidates:
    q=urllib.parse.urlencode(dict(geo_distance="44.37,3.535,30km",lang="fr",page_size=10,page=1,fields=base+","+field))
    req=urllib.request.Request("https://api.datatourisme.fr/v1/catalog?"+q,headers={"X-API-Key":os.environ["DATATOURISME_API_KEY"]})
    try:
        with urllib.request.urlopen(req,timeout=45) as response: data=json.load(response)
        print(json.dumps({"field":field,"http":200,"present":sum(field in r for r in data["objects"])}))
    except urllib.error.HTTPError as e:
        print(json.dumps({"field":field,"http":e.code}))
        if e.code in (401,403,429) or e.code>=500: raise
