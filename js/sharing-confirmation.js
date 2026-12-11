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

 // Candidate evidence planner: not a server authorization boundary.
 export function confirmationEvidence(stays,requests,uid,start,end){
  const decision=sharingDecision(stays,requests,uid,start,end);
  if(!decision.ready)return {ready:false,decisions:decision.decisions,approvalIds:[]};
  const approvalIds=[];
  for(const d of decision.decisions){
   const stay=stays.find(s=>s.id===d.stayId);
   const approval=requests.find(r=>typeof r.id==="string"&&r.id&&r.status==="accepted"&&r.requesterUid===uid&&r.stayId===d.stayId&&participants(stay).includes(r.recipientUid)&&r.start===d.sharedStart&&r.end===d.sharedEnd);
   if(!approval)return {ready:false,decisions:decision.decisions,approvalIds:[]};
   approvalIds.push(approval.id);
  }
  return {ready:true,decisions:decision.decisions,approvalIds};
 }
