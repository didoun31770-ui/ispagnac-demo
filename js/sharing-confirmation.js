import {validInterval,overlaps} from "./calendar-dates.js";
export function participants(stay){return [...new Set([stay.ownerUid,...(Array.isArray(stay.participantUids)?stay.participantUids:[])].filter(x=>typeof x==="string"&&x))];}
export function sharingDecision(stays,requests,uid,start,end){
 if(!validInterval(start,end)||!uid)throw new Error("Séjour invalide");
 const concerned=stays.filter(s=>!participants(s).includes(uid)&&overlaps(start,end,s.start,s.end));
 const decisions=concerned.map(s=>{
 const members=participants(s);
 const sharedStart=start>s.start?start:s.start,sharedEnd=end<s.end?end:s.end;
 const matching=requests.filter(r=>r.requesterUid===uid&&members.includes(r.recipientUid)&&r.stayId===s.id&&r.start===sharedStart&&r.end===sharedEnd);
 const status=matching.some(r=>r.status==="accepted")?"accepted":matching.some(r=>r.status==="pending")?"pending":matching.some(r=>r.status==="declined")?"declined":"missing";
 return {stayId:s.id,ownerUid:s.ownerUid,sharedStart,sharedEnd,status};
 });
 return {ready:decisions.every(d=>d.status==="accepted"),decisions};
}
