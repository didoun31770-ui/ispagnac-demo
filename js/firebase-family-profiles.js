import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, getDocsFromServer } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
export async function readFamilyNames(user){
 if(!await checkMembership(user))throw new Error("Accès familial requis");
 const snap=await getDocsFromServer(collection(getFirestore(app),"familyProfiles"));
 const names=Object.create(null);
 for(const d of snap.docs){
  const name=d.data().firstName;
  if(typeof name==="string"&&name.trim()&&name.trim().length<=60)names[d.id]=name.trim();
 }
 return names;
}
