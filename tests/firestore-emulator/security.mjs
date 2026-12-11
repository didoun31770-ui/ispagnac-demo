import {initializeTestEnvironment,assertFails,assertSucceeds} from "@firebase/rules-unit-testing";
import {readFile} from "node:fs/promises";
import {doc,setDoc,getDoc,getDocs,collection,serverTimestamp} from "firebase/firestore";
const env=await initializeTestEnvironment({projectId:"demo-ispagnac",firestore:{rules:await readFile("firestore.rules","utf8")}});
try{
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async c=>{for(const [id,active] of [["alice",true],["bob",true],["inactive",false]])await setDoc(doc(c.firestore(),"members",id),{active});});
 const db=(id,verified=true)=>env.authenticatedContext(id,{email_verified:verified}).firestore();
 const alice=db("alice"), bob=db("bob");
 const read=d=>getDocs(collection(d,"stays"));
 const stay=(d,id,ownerUid,extra={})=>setDoc(doc(d,"stays",id),{ownerUid,start:"2099-01-01",end:"2099-01-02",createdAt:serverTimestamp(),...extra});
 await assertFails(read(env.unauthenticatedContext().firestore()));
 await assertFails(read(db("alice",false)));
 await assertFails(read(db("unknown")));
 await assertFails(read(db("inactive")));
 await assertSucceeds(read(alice));
 await assertFails(stay(alice,"spoof","bob"));
 await assertFails(stay(alice,"extra","alice",{extra:true}));
 await assertSucceeds(stay(alice,"valid","alice"));
 await assertSucceeds(getDoc(doc(bob,"stays","valid")));
 await assertFails(stay(alice,"reverse","alice",{end:"2098-01-01"}));
 await assertFails(setDoc(doc(alice,"members","alice"),{active:true}));
 await assertFails(getDoc(doc(alice,"members","bob")));
 console.log("12 assertions sécurité exécutées");
}finally{await env.cleanup();}
