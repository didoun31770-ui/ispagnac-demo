import { app } from "./firebase-config.js";
import { checkMembership } from "./firebase-members.js";
import { validInterval, overlaps } from "./calendar-dates.js";
import { getFirestore, collection, doc, getDocsFromServer, query, where, deleteDoc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const db=getFirestore(app);
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const stayKey=(user,start,end)=>encodeURIComponent(user.uid)+"_"+start+"_"+end;
async function requireMember(user){if(!await checkMembership(user))throw new Error("Accès familial requis");}
function checkDates(start,end){if(!validInterval(start,end)||start<today())throw new Error("Dates invalides ou passées");}
export async function readCalendar(user){
 await requireMember(user);
 const groups=await Promise.all(["stays","stayProjects"].map(async name=>{
  const snap=await getDocsFromServer(query(collection(db,name),where('end','>',today())));
  return snap.docs.map(d=>({...d.data(),id:d.id,status:name==="stays"?"confirmed":"project"}));
 }));
 return groups.flat().filter(s=>validInterval(s.start,s.end)&&s.end>today()).sort((a,b)=>a.start.localeCompare(b.start));
}
export function findConflicts(entries,uid,start,end){
 return entries.filter(s=>s.ownerUid!==uid&&overlaps(s.start,s.end,start,end));
}
export async function createProject(user,start,end){
 checkDates(start,end);const entries=await readCalendar(user);
 if(entries.some(s=>s.ownerUid===user.uid&&overlaps(s.start,s.end,start,end)))throw new Error("Tu as déjà un séjour sur cette période");
 const ref=doc(db,"stayProjects",stayKey(user,start,end));
 await runTransaction(db,async tx=>{const snap=await tx.get(ref);if(snap.exists())throw Error("Ce projet existe déjà");tx.set(ref,{ownerUid:user.uid,start,end,createdAt:serverTimestamp()});});
 return ref.id;
}
export async function confirmStay(user,start,end,{agreed=false,projectId=null}={}){
 checkDates(start,end);
 const entries=await readCalendar(user);
 if(entries.some(s=>s.ownerUid===user.uid&&!(s.status==="project"&&s.id===projectId)&&overlaps(s.start,s.end,start,end)))throw new Error("Tu as déjà un séjour sur cette période");
 const conflicts=findConflicts(entries,user.uid,start,end);
 if(conflicts.length&&!agreed)return {created:false,conflicts};
 if(projectId){
  const source=doc(db,"stayProjects",projectId), target=doc(db,"stays",stayKey(user,start,end));
  await runTransaction(db,async tx=>{
   const snap=await tx.get(source),existing=await tx.get(target);
   if(existing.exists())throw Error("Ce séjour existe déjà");
   if(!snap.exists()||snap.data().ownerUid!==user.uid||snap.data().start!==start||snap.data().end!==end)throw new Error("Projet introuvable ou modifié");
   tx.set(target,{ownerUid:user.uid,start,end,createdAt:serverTimestamp()});
   tx.delete(source);
  });
  return {created:true,id:target.id};
 }
 const ref=doc(db,"stays",stayKey(user,start,end));
 await runTransaction(db,async tx=>{const snap=await tx.get(ref);if(snap.exists())throw Error("Ce séjour existe déjà");tx.set(ref,{ownerUid:user.uid,start,end,createdAt:serverTimestamp()});});
 return {created:true,id:ref.id};
}
export async function cancelStay(user,entry){
 await requireMember(user);
 if(entry.ownerUid!==user.uid||!["confirmed","project"].includes(entry.status))throw new Error("Ce séjour ne vous appartient pas");
 if(entry.status==="confirmed"&&entry.start<today())throw new Error("Ce séjour a déjà commencé");
 await deleteDoc(doc(db,entry.status==="confirmed"?"stays":"stayProjects",entry.id));
}
