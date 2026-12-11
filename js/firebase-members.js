import { app } from "./firebase-config.js";
import { getFirestore, doc, getDocFromServer } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const db=getFirestore(app);
export async function checkMembership(user){
 if(!user || !user.emailVerified)return false;
 const snapshot=await getDocFromServer(doc(db,"members",user.uid));
 return snapshot.exists() && snapshot.data().active===true;
}
