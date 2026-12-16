import {initializeTestEnvironment,assertFails,assertSucceeds} from "@firebase/rules-unit-testing";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import * as sdk from "firebase/firestore";
import {invitationApi} from "../../js/family-invitations-core.mjs";
import {collection,doc,getDoc,getDocs,increment,query,serverTimestamp,setDoc,updateDoc,where,writeBatch,Timestamp} from "firebase/firestore";

const base=await readFile("../../firebase-rules/production-r190.rules","utf8");
const rules=await readFile("../../firebase-rules/production-r191-candidate.rules","utf8");
const anchor="  // Calendrier familial";
assert.equal(rules.slice(rules.indexOf(anchor)),base.slice(base.indexOf(anchor)));
const prefix="  // Membres familiaux";
assert.equal(rules.slice(0,rules.indexOf(prefix)).replace("REVISION 191 (CANDIDATE, non publiée)","REVISION 190"),base.slice(0,base.indexOf(prefix)));
const env=await initializeTestEnvironment({projectId:"demo-ispagnac",firestore:{rules}});
const key=n=>n.toString(16).padStart(64,"0");
const db=(uid,verified=true)=>env.authenticatedContext(uid,{email_verified:verified}).firestore();
const inv=(d,id)=>doc(d,"familyInvitations",id);
const mem=(d,uid)=>doc(d,"members",uid);
const limit=(d,uid)=>doc(d,"familyInvitationLimits",uid);
const invitation=(uid,kind)=>({ownerUid:uid,kind,createdAt:serverTimestamp(),revoked:false,uses:0,lastRedeemer:"",lastRedeemedAt:null});
const membership=(id,extra={})=>({active:true,invitationId:id,joinedAt:serverTimestamp(),...extra});
const delta=uid=>({uses:increment(1),lastRedeemer:uid,lastRedeemedAt:serverTimestamp()});
function issue(d,uid,id,kind,extra={}) {
 const batch=writeBatch(d);
 batch.set(inv(d,id),{...invitation(uid,kind),...extra});
 batch.set(limit(d,uid),{lastInvitationId:id,lastCreatedAt:serverTimestamp()});
 return batch.commit();
}
function redeem(d,uid,id,extra={},change={}) {
 const batch=writeBatch(d);
 batch.set(mem(d,uid),membership(id,extra));
 batch.update(inv(d,id),{...delta(uid),...change});
 return batch.commit();
}
try {
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async c=>{
  const d=c.firestore();
  for(const [uid,active] of [["alice",true],["bob",true],["inactive",false],["donor",true],["singleowner",true]]) await setDoc(mem(d,uid),{active});
  for(const [n,owner,kind,revoked] of [[4,"alice","group",true],[5,"inactive","group",false],[6,"alice","individual",false],[7,"alice","group",false]]) {
   await setDoc(inv(d,key(n)),{...invitation(owner,kind),createdAt:Timestamp.fromMillis(1000),revoked});
  }
 });
 const alice=db("alice"), bob=db("bob"), guest=db("guest"), anon=env.unauthenticatedContext().firestore();
 await assertFails(issue(guest,"guest",key(1),"group"));
 await assertFails(issue(db("alice",false),"alice",key(1),"group"));
 await assertFails(issue(db("inactive"),"inactive",key(1),"group"));
 await assertFails(issue(alice,"bob",key(1),"group"));
 await assertFails(issue(alice,"alice","short","group"));
 await assertFails(issue(alice,"alice",key(1),"group",{admin:true}));
 await assertFails(setDoc(inv(alice,key(1)),invitation("alice","group")));
 await assertSucceeds(issue(alice,"alice",key(1),"group"));
 await assertFails(issue(alice,"alice",key(2),"group"));
 await assertSucceeds(issue(bob,"bob",key(2),"individual"));
 await assertSucceeds(getDoc(inv(alice,key(1))));
 await assertSucceeds(getDocs(query(collection(alice,"familyInvitations"),where("ownerUid","==","alice"))));
 await assertFails(getDocs(collection(alice,"familyInvitations")));
 await assertFails(getDoc(inv(bob,key(1))));
 await assertFails(getDoc(inv(guest,key(1))));
 await assertFails(getDoc(inv(anon,key(1))));
 await assertFails(getDocs(collection(guest,"familyInvitations")));
 await assertFails(setDoc(mem(guest,"guest"),membership(key(1))));
 await assertFails(updateDoc(inv(guest,key(1)),delta("guest")));
 await assertFails(redeem(anon,"guest",key(1)));
 await assertFails(redeem(db("guest",false),"guest",key(1)));
 await assertFails(redeem(guest,"stranger",key(1)));
 await assertFails(redeem(guest,"guest",key(999)));
 await assertFails(redeem(guest,"guest",key(1),{admin:true}));
 await assertFails(redeem(guest,"guest",key(1),{}, {uses:increment(2)}));
 await assertFails(redeem(guest,"guest",key(1),{}, {revoked:true}));
 await assertFails(redeem(guest,"guest",key(4)));
 await assertFails(redeem(guest,"guest",key(5)));
 await assertFails(redeem(db("inactive"),"inactive",key(1)));
 await assertFails(getDocs(collection(guest,"stays")));
 await assertSucceeds(redeem(guest,"guest",key(1)));
 await assertSucceeds(getDocs(collection(guest,"stays")));
 await assertSucceeds(redeem(db("second"),"second",key(1)));
 await assertFails(redeem(guest,"guest",key(1)));
 await assertSucceeds(issue(guest,"guest",key(3),"group"));
 await assertFails(updateDoc(inv(bob,key(1)),{revoked:true}));
 await assertSucceeds(updateDoc(inv(alice,key(1)),{revoked:true}));
 await assertFails(updateDoc(inv(alice,key(1)),{revoked:false}));
 await assertFails(redeem(db("late"),"late",key(1)));
 await assertSucceeds(getDocs(collection(guest,"stays")));
 await assertSucceeds(redeem(db("individual"),"individual",key(2)));
 await assertFails(redeem(db("second-individual"),"second-individual",key(2)));
 const concurrent=await Promise.allSettled([redeem(db("race1"),"race1",key(6)),redeem(db("race2"),"race2",key(6))]);
 assert.equal(concurrent.filter(x=>x.status==="fulfilled").length,1);
 await assertFails(getDoc(mem(alice,"guest")));
 await assertFails(updateDoc(mem(guest,"guest"),{active:false}));
 await assertFails(getDocs(collection(db("unknown"),"stays")));
 await assertFails(getDocs(collection(db("alice",false),"stays")));
 await assertSucceeds(getDocs(collection(alice,"stays")));
 // Exercise the exact client implementation, not just equivalent test batches.
 const donor=db("donor"),donorUser={uid:"donor",emailVerified:true};
 const api=invitationApi(donor,sdk,()=>key(20));
 assert.equal(await api.available(donorUser),true);
 assert.equal(await invitationApi(db("unknown"),sdk).available({uid:"unknown",emailVerified:true}),false);
 assert.equal(await api.issue(donorUser,"group"),key(20));
 assert.equal((await api.list(donorUser))[0].id,key(20));
 const clientUser={uid:"clientGuest",emailVerified:true};
 await invitationApi(db(clientUser.uid),sdk).accept(clientUser,key(20));
 assert.equal((await api.list(donorUser))[0].uses,1);
 await api.revoke(donorUser,key(20));
 await assertFails(invitationApi(db("lateClient"),sdk).accept({uid:"lateClient",emailVerified:true},key(20)));
 console.log("R191: admission, invitation, expiration non imposée, révocation, accès, atomicité et R190 préservée.");
} finally {await env.cleanup();}
