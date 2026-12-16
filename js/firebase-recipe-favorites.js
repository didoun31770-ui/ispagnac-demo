import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {getFirestore,collection,doc,getDocsFromServer,setDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const db=getFirestore(app);let identity=null,generation=0;
function keyOf(recipe){const id=String(recipe?.id??'');if(recipe?.family)return /^[A-Za-z0-9]{20}$/.test(id)?'family-'+id:null;return /^decouverte-[1-9][0-9]*$/.test(id)?'discovery-'+id:null}
async function load(){
 const user=identity,rev=generation,current=()=>identity===user&&generation===rev;
 if(!user)return null;
 if(!await checkMembership(user)||!current())return null;
 const items=collection(db,'recipeFavorites',user.uid,'items');
 const snap=await getDocsFromServer(items);if(!current())return null;
 const keys=new Set(snap.docs.map(d=>d.id).filter(k=>/^(?:family-[A-Za-z0-9]{20}|discovery-decouverte-[1-9][0-9]*)$/.test(k)));
 return {keyOf,has:r=>current()&&keys.has(keyOf(r)),current,
  async set(r,chosen){const key=keyOf(r);if(!key||!current())throw Error('Session ou recette invalide');if(!await checkMembership(user)||!current())throw Error('Session modifiée');const target=doc(items,key);
   if(chosen)await setDoc(target,{updatedAt:serverTimestamp()});else await deleteDoc(target);
   if(!current())throw Error('Session modifiée');if(chosen)keys.add(key);else keys.delete(key);
  }
 };
}
window.RecipeFavorites={load};
observeIdentity(u=>{identity=u;generation++;if(document.getElementById('recipeCatalog'))window.dispatchEvent(new Event('recipe-catalog-open'))});
