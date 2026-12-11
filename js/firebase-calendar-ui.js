import {observeIdentity} from "./firebase-auth.js";
import {checkMembership} from "./firebase-members.js";
import {readFamilyStays,createFamilyStay} from "./firebase-calendar.js";
import {readMySharingRequests,requestSharing,respondSharing} from "./firebase-sharing.js";
import {participants,sharingDecision} from "./sharing-confirmation.js";

export function observeFamilySession(callback){
 return observeIdentity(async user=>{
  try{callback({user,active:await checkMembership(user)});}
  catch(error){callback({user,active:false,error});}
 });
}
export async function loadFamilyCalendar(user){
 const [stays,requests]=await Promise.all([readFamilyStays(user),readMySharingRequests(user)]);
 return {stays,...requests};
}
export async function submitFamilyDates(user,start,end){
 return createFamilyStay(user,start,end);
}
export async function proposeFamilySharing(user,start,end){
 const {stays,sent}=await loadFamilyCalendar(user);
 const {decisions}=sharingDecision(stays,sent,user.uid,start,end);
 const created=[];
 for(const d of decisions){
  if(d.status==="accepted")continue;
  const stay=stays.find(s=>s.id===d.stayId);
  for(const uid of participants(stay)){
   if(sent.some(r=>r.stayId===d.stayId&&r.recipientUid===uid&&r.start===d.sharedStart&&r.end===d.sharedEnd&&r.status==="pending"))continue;
   created.push(await requestSharing(user,d.stayId,d.sharedStart,d.sharedEnd,uid));
  }
 }
 return created;
}
export {respondSharing};
