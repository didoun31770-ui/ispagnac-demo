export function validDate(value){
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+"T00:00:00Z");
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function validInterval(start,end){return validDate(start)&&validDate(end)&&start<end;}
export function overlaps(a,b,c,d){return validInterval(a,b)&&validInterval(c,d)&&a<d&&c<b;}
