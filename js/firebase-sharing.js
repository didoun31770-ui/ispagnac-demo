import {app} from "./firebase-config.js";
import {checkMembership} from "./firebase-members.js";
import {validInterval,overlaps} from "./calendar-dates.js";
import {getFirestore,collection,doc,addDoc,updateDoc,getDocFromServer,getDocsFromServer,query,where,serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const db=getFirestore(app);
export async function requestSharing(user,stayId,start,end){
 if(!await checkMembership(user)||!validInterval(start,end))throw new Error("Demande invalide");
 const snap=await getDocFromServer(doc(db,"stays",stayId));
 const stay=snap.data();
 if(!stay||stay.ownerUid===user.uid||!overlaps(start,end,stay.start,stay.end))throw new Error("Séjour incompatible");
 const ref=await addDoc(collection(db,"sharingRequests"),{requesterUid:user.uid,recipientUid:stay.ownerUid,stayId,start,end,status:"pending",createdAt:serverTimestamp()});
 return ref.id;
}
export async function respondSharing(user,id,accepted){
 if(!await checkMembership(user)||typeof accepted!=="boolean")throw new Error("Réponse invalide");
 await updateDoc(doc(db,"sharingRequests",id),{status:accepted?"accepted":"declined",respondedAt:serverTimestamp()});
}

export async function readMySharingRequests(user){
 if(!await checkMembership(user))throw new Error("Habilitation requise");
 const requests=collection(db,"sharingRequests");
 const [sent,received]=await Promise.all([
  getDocsFromServer(query(requests,where("requesterUid","==",user.uid))),
  getDocsFromServer(query(requests,where("recipientUid","==",user.uid)))
 ]);
 return {sent:sent.docs.map(d=>({...d.data(),id:d.id})),received:received.docs.map(d=>({...d.data(),id:d.id}))};
}
