import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, getDocsFromServer, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { readMySharingRequests } from "./firebase-sharing.js";
import { confirmationEvidence } from "./sharing-confirmation.js";
import { validInterval, overlaps } from "./calendar-dates.js";
const db=getFirestore(app);
export async function readFamilyStays(user){
 if(!await checkMembership(user))throw new Error("Habilitation requise");
 const snapshot=await getDocsFromServer(collection(db,"stays"));
 return snapshot.docs.map(d=>({...d.data(),id:d.id})).filter(s=>validInterval(s.start,s.end)).sort((a,b)=>a.start.localeCompare(b.start));
}
export function overlappingStays(stays,start,end){
 if(!validInterval(start,end))throw new Error("Dates invalides");
 return stays.filter(s=>overlaps(s.start,s.end,start,end));
}

function todayLocal(){return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
export async function prepareStay(user,start,end){
 if(!validInterval(start,end)||start<todayLocal())throw new Error("Dates invalides ou passées");
 return overlappingStays(await readFamilyStays(user),start,end);
}
export async function createFamilyStay(user,start,end){
 const conflicts=await prepareStay(user,start,end);
 if(conflicts.length){
  const {sent}=await readMySharingRequests(user);
  const decision=confirmationEvidence(conflicts,sent,user.uid,start,end);
  if(!decision.ready)return {created:false,conflicts,decisions:decision.decisions};
 }
 // Family convention checked by the client; not a server authorization boundary.
 const ref=await addDoc(collection(db,"stays"),{ownerUid:user.uid,start,end,createdAt:serverTimestamp()});
 return {created:true,id:ref.id};
}
