import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const load=async p=>readFile(new URL(p,import.meta.url),"utf8");
const strip=s=>s.replace(/^import .*;\r?\n/gm,"").replace(/export (async )?function /g,(_,a)=>(a||"")+"function ");
const source=strip(await load("../js/calendar-dates.js"))+"\n"+strip(await load("../js/sharing-confirmation.js"))+"\n"+strip(await load("../js/firebase-calendar.js"))+"\ncreateFamilyStay";
const start="2099-01-02",end="2099-01-04",user={uid:"cathy"};
const common={id:"common",ownerUid:"bruno",participantUids:["maggy"],start:"2099-01-01",end:"2099-01-03"};
const yes={id:"yes",stayId:"common",requesterUid:"cathy",recipientUid:"maggy",start,end:"2099-01-03",status:"accepted"};
async function scenario(stays,sent,expected,active=true){
 const writes=[];
 const create=vm.runInNewContext(source,{app:{},getFirestore:()=>({}),checkMembership:async()=>active,collection:(_,name)=>name,getDocsFromServer:async()=>({docs:stays.map(s=>({id:s.id,data:()=>s}))}),readMySharingRequests:async()=>({sent}),addDoc:async(_,data)=>{writes.push(data);return {id:"new"};},serverTimestamp:()=> "server"});
 if(!active){await assert.rejects(create(user,start,end));assert.equal(writes.length,0);return;}
 const result=await create(user,start,end);
 assert.equal(result.created,expected);assert.equal(writes.length,expected?1:0);
 if(expected){assert.equal(writes[0].ownerUid,user.uid);assert.equal(writes[0].start,start);assert.equal(writes[0].end,end);}
}
await scenario([],[],true);
await scenario([common],[],false);
await scenario([common],[yes],true);
await scenario([common],[{...yes,status:"pending"}],false);
await scenario([common],[{...yes,end}],false);
await scenario([common],[{...yes,recipientUid:"outsider"}],false);
await scenario([common,{...common,id:"other",ownerUid:"harry",participantUids:[]}],[yes],false);
await scenario([],[],false,false);
console.log("8 scénarios adaptateur calendrier réussis (Firestore simulé)");
