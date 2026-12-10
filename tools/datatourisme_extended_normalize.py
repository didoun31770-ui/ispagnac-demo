"""Preserve unknown values and source vocabulary."""
def items(v):
    return v if isinstance(v,list) else [v] if isinstance(v,dict) else []
def boolean(v):
    if isinstance(v,bool): return v
    if isinstance(v,str) and v.lower() in ("true","false"): return v.lower()=="true"
    return None
def flag(features,key):
    values={b for f in features if isinstance(f,dict) for b in [boolean(f.get(key))] if b is not None}
    return next(iter(values)) if len(values)==1 else None
def terms(v):
    result={}
    for x in items(v):
        if not isinstance(x,dict): continue
        key=x.get("key")
        label=x.get("label")
        if isinstance(label,dict): label=label.get("@fr",label.get("fr"))
        if isinstance(key,str) and key:
            result[key]={"key":key,"label":label if isinstance(label,str) else key}
    return list(result.values())
def normalize_extended(f):
    features=items(f.get("hasFeature"))
    return {"themes":terms(f.get("hasTheme")),"audiences":terms(f.get("hasClientTarget")),
            "petsAllowed":flag(features,"petsAllowed"),"internetAccess":flag(features,"internetAccess"),
            "featuresRaw":features,"reviewsRaw":f.get("hasReview"),"tourTypesRaw":f.get("hasTourType"),
            "practiceConditionsRaw":f.get("hasPracticeCondition"),"bookingContactsRaw":f.get("hasBookingContact"),
            "geographicReachRaw":f.get("hasGeographicReach")}
if __name__=="__main__":
    assert normalize_extended({})["petsAllowed"] is None
    assert normalize_extended({"hasFeature":[{"petsAllowed":False}]})["petsAllowed"] is False
    assert normalize_extended({"hasFeature":[{"petsAllowed":True},{"petsAllowed":False}]})["petsAllowed"] is None
    assert normalize_extended({"hasTheme":[{"key":"nature","label":{"@fr":"Nature"}}]})["themes"]==[{"key":"nature","label":"Nature"}]
    print("Extended normalization tests passed")
