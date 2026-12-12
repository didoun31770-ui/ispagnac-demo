import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, doc, getDocsFromServer, setDoc, deleteDoc, serverTimestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const db=getFirestore(app);
async function requireMember(user){if(!user||!await checkMembership(user))throw Error("Accès familial requis");}
export async function favoriteKey(uid,placeId){
 const bytes=new TextEncoder().encode(JSON.stringify([uid,placeId]));
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("");
}
export async function readFamilyFavorites(user){
 await requireMember(user);
 const snap=await getDocsFromServer(collection(db,"familyFavorites"));
 return snap.docs.map(d=>({...d.data(),id:d.id}));
}
export async function setFamilyFavorite(user,place,active){
 await requireMember(user);
 if(typeof place?.id!=="string"||!place.id||place.id.length>2048)throw Error("Identifiant de lieu invalide");
 const ref=doc(db,"familyFavorites",await favoriteKey(user.uid,place.id));
 if(!active){await deleteDoc(ref);return;}
 const lat=place.location?.lat,lon=place.location?.lon;
 const snapshot={label:String(place.label||"Lieu").slice(0,300),groups:(place.taxonomy?.groups||[]).filter(x=>typeof x==="string").slice(0,20),location:Number.isFinite(lat)&&Number.isFinite(lon)?{lat,lon}:null};
 await setDoc(ref,{ownerUid:user.uid,placeId:place.id,snapshot,updatedAt:serverTimestamp()});
}
export function rankFamilyFavorites(entries){
 const groups=new Map();
 for(const e of entries){if(!e.placeId||!e.ownerUid)continue;let g=groups.get(e.placeId);if(!g){g={placeId:e.placeId,snapshot:e.snapshot,members:new Set()};groups.set(e.placeId,g);}g.members.add(e.ownerUid);}
 return [...groups.values()].map(g=>({...g,members:[...g.members],count:g.members.size})).sort((a,b)=>b.count-a.count||String(a.snapshot?.label||"").localeCompare(String(b.snapshot?.label||""),"fr")||a.placeId.localeCompare(b.placeId));
}

export function observeFamilyFavorites(user,onData,onError){
 let stopped=false,unsubscribe=()=>{};
 requireMember(user).then(()=>{if(!stopped)unsubscribe=onSnapshot(collection(db,"familyFavorites"),{includeMetadataChanges:true},snap=>{if(!stopped&&!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)onData(snap.docs.map(d=>({...d.data(),id:d.id})));},error=>{if(!stopped)onError(error);});}).catch(error=>{if(!stopped)onError(error);});
 return ()=>{stopped=true;unsubscribe();};
}
