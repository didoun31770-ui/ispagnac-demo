import {app} from './firebase-config.js';
import {checkMembership} from './firebase-members.js';
import {collection,doc,getFirestore,onSnapshot,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import {normalizedRanking} from './family-top10-core.mjs?v=1';
const db=getFirestore(app),ref=collection(db,'familyTop10');
export function observeTop10(user,onData,onError){
 let cancelled=false,stop=()=>{};
 checkMembership(user).then(ok=>{if(cancelled)return;if(!ok)throw Error('Accès familial requis');stop=onSnapshot(ref,{includeMetadataChanges:true},snap=>{if(!cancelled&&!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)onData(snap.docs.map(d=>({uid:d.id,keys:d.data().keys})))},error=>{if(!cancelled)onError(error)})}).catch(error=>{if(!cancelled)onError(error)});
 return ()=>{cancelled=true;stop()};
}
export async function saveTop10(user,keys,entries){
 if(!user||!await checkMembership(user))throw Error('Accès familial requis');
 const clean=normalizedRanking(keys,entries,user.uid);
 if(clean.length!==keys.length)throw Error('Tes favoris ont changé. Vérifie ton classement.');
 await setDoc(doc(ref,user.uid),{keys:clean,updatedAt:serverTimestamp()});
}
