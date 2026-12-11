import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const load=async p=>readFile(new URL(p,import.meta.url),"utf8");
const strip=s=>s.replace(/^import .*;\r?\n/gm,"").replace(/^export \{respondSharing\};\r?\n/gm,"").replace(/export (async )?function /g,(_,a)=>(a||"")+"function ");
const source=strip(await load("../js/calendar-dates.js"))+"\n"+strip(await load("../js/sharing-confirmation.js"))+"\n"+strip(await load("../js/firebase-calendar-ui.js"))+"\nproposeFamilySharing";
const user={uid:"cathy"},start="2099-01-02",end="2099-01-04";
const common={id:"common",ownerUid:"bruno",participantUids:["maggy","bruno"],start:"2099-01-01",end:"2099-01-03"};
const req={stayId:"common",requesterUid:"cathy",recipientUid:"bruno",start,end:"2099-01-03",status:"pending"};
async function scenario(stays,sent,expected){
 const calls=[];
 const propose=vm.runInNewContext(source,{readFamilyStays:async()=>stays,readMySharingRequests:async()=>({sent,received:[]}),requestSharing:async(u,id,s,e,uid)=>{assert.equal(u,user);assert.equal(s,start);assert.equal(e,"2099-01-03");calls.push(uid);return uid;}});
 const result=await propose(user,start,end);
 assert.equal(JSON.stringify(calls),JSON.stringify(expected));assert.equal(result.length,expected.length);
}
await scenario([common],[],["bruno","maggy"]);
await scenario([common],[req],["maggy"]);
await scenario([common],[{...req,status:"accepted"}],[]);
await scenario([common],[{...req,status:"declined"}],["bruno","maggy"]);
await scenario([{...common,participantUids:["cathy"]}],[],[]);
await scenario([],[],[]);
console.log("6 scénarios demandes familiales réussis");
