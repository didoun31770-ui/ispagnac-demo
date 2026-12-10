"""Shared conservative tourism field normalization."""
import datetime
from urllib.parse import urlsplit

def objects(v):
    return [x for x in (v if isinstance(v,list) else [v]) if isinstance(x,dict)]

def strings(v):
    if isinstance(v,str):
        return [v.strip()] if v.strip() else []
    if isinstance(v,list):
        return list(dict.fromkeys(s for x in v for s in strings(x)))
    if isinstance(v,dict):
        return strings(v.get("@fr",v.get("fr",v.get("@value",""))))
    return []

def urls(v):
    result=[]
    for s in strings(v):
        try:
            u=urlsplit(s)
            if u.scheme in ("https","http") and u.hostname and not u.username and not u.password:
                result.append(s)
        except ValueError:
            pass
    return result

def date(v):
    if not isinstance(v,str):
        return None
    try:
        return datetime.date.fromisoformat(v).isoformat()
    except ValueError:
        return None

def normalize(f):
    descriptions=objects(f.get("hasDescription"))
    contacts=objects(f.get("hasContact"))
    periods=[]
    for p in objects(f.get("takesPlaceAt")):
        start,end=date(p.get("startDate")),date(p.get("endDate"))
        if start and end and start<=end:
            periods.append({"start":start,"end":end})
    media=[]
    for key in ("hasMainRepresentation","hasRepresentation"):
        for m in objects(f.get(key)):
            annotations=objects(m.get("hasAnnotation"))
            credits=list(dict.fromkeys(s for a in annotations for s in strings(a.get("credits"))))
            rights=[{"start":a.get("rightsStartDate"),"end":a.get("rightsEndDate")} for a in annotations if a.get("rightsStartDate") or a.get("rightsEndDate")]
            for resource in objects(m.get("hasRelatedResource")):
                for url in urls(resource.get("locator")):
                    if not any(x["url"]==url for x in media):
                        media.append({"url":url,"credits":credits,"rightsVerified":False,"rightsPeriods":rights})
    places=objects(f.get("isLocatedAt"))
    return {
        "id":f["uuid"],
        "name":next(iter(strings(f.get("label"))),""),
        "description":next((s for d in descriptions for s in strings(d.get("description"))),""),
        "shortDescription":next((s for d in descriptions for s in strings(d.get("shortDescription"))),""),
        "phones":list(dict.fromkeys(s for c in contacts for s in strings(c.get("telephone")))),
        "websites":list(dict.fromkeys(s for c in contacts for s in urls(c.get("homepage")))),
        "periods":periods,
        "mediaCandidates":media,
        "addresses":[a for p in places for a in objects(p.get("address"))],
        "openingHoursRaw":[h for p in places for h in objects(p.get("openingHoursSpecification"))],
        "offersRaw":objects(f.get("offers")),
        "contributorsRaw":f.get("hasBeenCreatedBy"),
        "lastUpdate":f.get("lastUpdate")
    }
