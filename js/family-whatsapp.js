import { validInterval, overlaps } from "./calendar-dates.js";
const date=s=>new Date(s+"T12:00:00Z").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
export function buildStayMessage({name,uid,start,end,entries=[],names={}}){
 if(!validInterval(start,end))throw new Error("Dates invalides");
 const conflicts=entries.filter(s=>s.ownerUid!==uid&&overlaps(start,end,s.start,s.end));
 const people=[...new Set(conflicts.map(s=>names[s.ownerUid]).filter(Boolean))];
 const unknown=conflicts.some(s=>!names[s.ownerUid]);
 const greeting=people.length&&!unknown?"Salut "+new Intl.ListFormat("fr",{type:"conjunction"}).format(people)+" !":"Salut la famille !";
 const lines=[greeting,"","J’aimerais venir à Ispagnac du "+date(start)+" au "+date(end)+"."];
 for(const s of conflicts){
  const a=start>s.start?start:s.start,b=end<s.end?end:s.end;
  lines.push((names[s.ownerUid]||"Un membre de la famille")+(s.status==="project"?" envisage d’être là":" sera là")+" sur la période commune du "+date(a)+" au "+date(b)+".");
 }
 lines.push(conflicts.length?"Est-ce que ça vous va si je me greffe à vous ?":"Est-ce que ces dates vous conviennent ?", "", "Bisous"+(name?", "+name:"")+" !");
 return lines.join("\n");
}
export function whatsappLink(message){return "https://wa.me/?text="+encodeURIComponent(message);}
