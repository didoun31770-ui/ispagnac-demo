import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { getFirestore, collection, doc, getDocsFromServer, runTransaction, serverTimestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const db=getFirestore(app);
async function requireMember(user){if(!user||!await checkMembership(user))throw Error("Accès familial requis");}
const validId=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export async function createFamilyPlace(user,place){
 await requireMember(user);
 if(!validId(place.familyId))throw Error("Identifiant invalide");
 const label=String(place.name||"").trim(),category=String(place.cat||"autres"),note=String(place.note||"").trim();
 if(!label||label.length>300||category.length>100||note.length>4000)throw Error("Informations du lieu invalides");
 const lat=place.lat,lon=place.lng;
 const location=Number.isFinite(lat)&&Number.isFinite(lon)?{lat,lon}:null;
 if(location&&(Math.abs(lat)>90||Math.abs(lon)>180))throw Error("Coordonnées invalides");
 const ref=doc(db,"familyPlaces",place.familyId);
 await runTransaction(db,async tx=>{const old=await tx.get(ref);if(old.exists()){if(old.data().ownerUid!==user.uid)throw Error("Identifiant déjà utilisé");return;}tx.set(ref,{ownerUid:user.uid,label,category,note,location,createdAt:serverTimestamp()});});
 return place.familyId;
}
export async function readFamilyPlaces(user){await requireMember(user);const snap=await getDocsFromServer(collection(db,"familyPlaces"));return snap.docs.map(d=>({...d.data(),id:d.id}));}
export function observeFamilyPlaces(user,onData,onError){
 let stopped=false,unsubscribe=()=>{};
 requireMember(user).then(()=>{if(!stopped)unsubscribe=onSnapshot(collection(db,"familyPlaces"),{includeMetadataChanges:true},snap=>{if(!stopped&&!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)onData(snap.docs.map(d=>({...d.data(),id:d.id})));},error=>{if(!stopped)onError(error);});}).catch(error=>{if(!stopped)onError(error);});
 return ()=>{stopped=true;unsubscribe();};
}
