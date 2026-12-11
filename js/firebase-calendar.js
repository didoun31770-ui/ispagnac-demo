import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, getDocsFromServer } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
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
