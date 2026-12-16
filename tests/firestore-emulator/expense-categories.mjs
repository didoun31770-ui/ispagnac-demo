import {initializeTestEnvironment,assertFails,assertSucceeds} from "@firebase/rules-unit-testing";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {doc,setDoc,getDoc,updateDoc,deleteDoc,serverTimestamp} from "firebase/firestore";
const base=await readFile("../../firebase-rules/production-r193-candidate.rules","utf8");
const rules=await readFile("../../firebase-rules/production-r194-candidate.rules","utf8");
assert.equal(rules.replace("REVISION 194","REVISION 193").replace(/&& d\.category is string\n    && d\.category\.size\(\) > 0\n    && d\.category\.size\(\) <= 60\n    && d\.category != '__new_category__'\n    && d\.category\.matches\('\.\*\[\^ \]\.\*'\)/,()=>base.match(/&& d\.category in \[\n     'Electricité',[\s\S]*?'Autre'\n    \]/)[0]),base);
const env=await initializeTestEnvironment({projectId:"demo-ispagnac",firestore:{rules}});
const db=uid=>env.authenticatedContext(uid,{email_verified:true}).firestore();
const ref=(d,id="garden")=>doc(d,"familyExpenses",id);
try{
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async c=>{for(const uid of ["alice","bob"])await setDoc(doc(c.firestore(),"members",uid),{active:true})});
 const a=db("alice"),b=db("bob");
 const data={ownerUid:"alice",label:"Gants",category:"Jardin",amountCents:2500,date:"2020-01-01",payer:"Alice",createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
 await assertSucceeds(setDoc(ref(a),data));
 await assertSucceeds(getDoc(ref(b)));
 await assertSucceeds(updateDoc(ref(a),{category:"Équipement extérieur",updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref(b),{category:"Autre",updatedAt:serverTimestamp()}));
 for(const category of ["","   ","a".repeat(61),"__new_category__",123])await assertFails(setDoc(ref(a,"bad"),{...data,category}));
 await assertFails(setDoc(ref(db("stranger"),"bad"),{...data,ownerUid:"stranger"}));
 await assertFails(deleteDoc(ref(b)));
 await assertSucceeds(deleteDoc(ref(a)));
 console.log("R194 : catégories évolutives, limites, lecture familiale et droits auteur OK.");
}finally{await env.cleanup()}
