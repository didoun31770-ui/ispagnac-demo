import {validInterval,overlaps} from "./calendar-dates.js";
export function sharingDecision(stays,requests,uid,start,end){
 if(!validInterval(start,end)||!uid)throw new Error("Séjour invalide");
 const concerned=stays.filter(s=>s.ownerUid!==uid&&overlaps(start,end,s.start,s.end));
 const decisions=concerned.map(s=>{
 const matching=requests.filter(r=>r.requesterUid===uid&&r.recipientUid===s.ownerUid&&r.stayId===s.id&&r.start===start&&r.end===end);
 const status=matching.some(r=>r.status==="declined")?"declined":matching.some(r=>r.status==="accepted")?"accepted":matching.some(r=>r.status==="pending")?"pending":"missing";
 return {stayId:s.id,ownerUid:s.ownerUid,status};
 });
 return {ready:decisions.every(d=>d.status==="accepted"),decisions};
}
