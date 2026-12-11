import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, getDocsFromServer, doc, runTransaction } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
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

export const palette=Object.freeze({red:"#C94D48",blue:"#387AC5",green:"#43945C",orange:"#E29435",purple:"#8858B5",pink:"#CB6497",teal:"#269D9D",brown:"#936343",slate:"#64748B",olive:"#B2A12E",navy:"#354A85",berry:"#A44865"});
export async function saveFamilyProfile(user,firstName,color){
 if(!await checkMembership(user))throw new Error("Accès familial requis");
 firstName=firstName.trim();
 if(!firstName||firstName.length>60||!Object.hasOwn(palette,color))throw new Error("Prénom ou couleur invalide");
 const db=getFirestore(app),profile=doc(db,"familyProfiles",user.uid),reservation=doc(db,"familyColors",color);
 await runTransaction(db,async tx=>{
  const previous=await tx.get(profile),chosen=await tx.get(reservation);
  if(chosen.exists()&&chosen.data().ownerUid!==user.uid)throw new Error("Cette couleur est déjà choisie");
  const old=previous.data()?.color;
  if(old&&old!==color)tx.delete(doc(db,"familyColors",old));
  if(!chosen.exists())tx.set(reservation,{ownerUid:user.uid});
  tx.set(profile,{firstName,color});
 });
}
export async function readFamilyProfiles(user){
 if(!await checkMembership(user))throw new Error("Accès familial requis");
 const db=getFirestore(app);
 const [profiles,colors]=await Promise.all(["familyProfiles","familyColors"].map(c=>getDocsFromServer(collection(db,c))));
 return {profiles:profiles.docs.map(d=>({uid:d.id,...d.data()})),colors:colors.docs.map(d=>({color:d.id,ownerUid:d.data().ownerUid}))};
}
