// Gestion transactionnelle des surcharges du catalogue public.
import {doc,collection,getDocsFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
export async function mergePublicContacts(db,catalogue,member){
 const overrides=member?await getDocsFromServer(collection(db,'familyPublicContacts')):null;
 const byId=new Map(overrides?overrides.docs.map(d=>[d.id,d.data()]):[]);
 return catalogue.filter(c=>!byId.get(c.id)?.deleted).map(c=>({...c,...byId.get(c.id),id:c.id,public:true,source:c.source}));
}
export async function changePublicContact(db,contact,action,uid,value){
 const target=doc(db,'familyPublicContacts',contact.id);
 await runTransaction(db,async tx=>{
  const snap=await tx.get(target);
  const old=snap.exists()?snap.data():{name:contact.name,category:contact.category,phone:contact.phone||'',address:contact.address||'',notes:contact.notes||'',deleted:false,comments:{},updatedAt:serverTimestamp()};
  if(old.deleted)throw Error('Contact supprimé');
  if(action==='edit'){
   const {name,category,phone,address,notes}=value;
   tx.set(target,{...old,name,category,phone,address,notes,updatedAt:serverTimestamp()});
  }else if(action==='delete'){
   if(Object.keys(old.comments).length!==value)throw Error('Commentaires modifiés');
   tx.set(target,{...old,deleted:true,comments:{},updatedAt:serverTimestamp()});
  }else if(action==='comment'){
   // La création initiale doit être effectuée séparément avec une map vide.
   if(!snap.exists())throw Error('Initialisation requise');
   const comments={...old.comments};
   if(value===null)delete comments[uid];else comments[uid]={text:value.text,author:value.author,updatedAt:serverTimestamp()};
   tx.set(target,{...old,comments});
  }else if(action==='initialize'){
   if(!snap.exists())tx.set(target,old);
  }else throw Error('Action inconnue');
 });
}
