// Invitation secrets are hexadecimal, never query parameters.
export const validInvitation=id=>typeof id==="string"&&/^[0-9a-f]{64}$/.test(id);
export function randomInvitation(cryptoApi=globalThis.crypto){
 const bytes=cryptoApi.getRandomValues(new Uint8Array(32));
 return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
export function invitationUrl(id,base){
 if(!validInvitation(id))throw new Error("Invitation invalide");
 const url=new URL("connexion.html",base);
 url.hash="invitation="+id;
 return url.href;
}
export function pendingInvitation(location,history,storage){
 const slot="ispagnac.pending-invitation";
 let value=null;
 try{value=storage?.getItem(slot)}catch{}
 const fragment=location.hash;
 if(fragment.startsWith("#invitation=")){
  const id=fragment.slice(12);
  value=validInvitation(id)?id:null;
  try{if(value)storage?.setItem(slot,value);else storage?.removeItem(slot)}catch{}
  history.replaceState(history.state,"",location.pathname+location.search);
 }
 return validInvitation(value)?value:null;
}
export function forgetInvitation(storage){try{storage?.removeItem("ispagnac.pending-invitation")}catch{}}
export function invitationApi(db,sdk,generate=randomInvitation){
 const {doc,collection,query,where,getDocFromServer,getDocsFromServer,writeBatch,updateDoc,serverTimestamp,increment}=sdk;
 const inv=id=>doc(db,"familyInvitations",id);
 const mem=uid=>doc(db,"members",uid);
 const limit=uid=>doc(db,"familyInvitationLimits",uid);
 const uid=user=>{if(!user?.uid||!user.emailVerified)throw new Error("Identité non vérifiée");return user.uid};
 return {
  async available(user){try{await getDocFromServer(limit(uid(user)));return true}catch{return false}},
  async list(user){const snapshot=await getDocsFromServer(query(collection(db,"familyInvitations"),where("ownerUid","==",uid(user))));return snapshot.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0));},
  async issue(user,kind){
   const ownerUid=uid(user);if(!["group","individual"].includes(kind))throw new Error("Type invalide");
   const id=generate();if(!validInvitation(id))throw new Error("Jeton invalide");
   const batch=writeBatch(db);
   batch.set(inv(id),{ownerUid,kind,createdAt:serverTimestamp(),revoked:false,uses:0,lastRedeemer:"",lastRedeemedAt:null});
   batch.set(limit(ownerUid),{lastInvitationId:id,lastCreatedAt:serverTimestamp()});
   await batch.commit();return id;
  },
  async accept(user,id){
   const memberUid=uid(user);if(!validInvitation(id))throw new Error("Invitation invalide");
   const batch=writeBatch(db);
   batch.set(mem(memberUid),{active:true,invitationId:id,joinedAt:serverTimestamp()});
   batch.update(inv(id),{uses:increment(1),lastRedeemer:memberUid,lastRedeemedAt:serverTimestamp()});
   await batch.commit();
  },
  async revoke(user,id){uid(user);if(!validInvitation(id))throw new Error("Invitation invalide");await updateDoc(inv(id),{revoked:true});}
 };
}
