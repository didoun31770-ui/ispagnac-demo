import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const code=(await readFile(new URL("../js/profil-famille.js",import.meta.url),"utf8")).replace(/^import .*;\r?\n/gm,"");
function node(){
 return {children:[],dataset:{},style:{},value:"",textContent:"",hidden:false,disabled:false,open:false,opened:0,handlers:{},addEventListener(e,fn){this.handlers[e]=fn},setAttribute(){},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},showModal(){this.open=true;this.opened++},close(){this.open=false}};
}
const ids=["profileSaved","saveMessage","name","palette","save","colorFieldset","profile","login","status"];
function setup(){
 const dom=Object.fromEntries(ids.map(id=>[id,node()]));
 let observe,resolve,reject,calls=0;
 const saving=()=>{calls++;return new Promise((a,b)=>{resolve=a;reject=b})};
 vm.runInNewContext(code,{document:{getElementById:id=>dom[id],createElement:()=>node()},observeIdentity:fn=>{observe=fn},palette:{blue:"#123456",red:"#654321"},readFamilyProfiles:async()=>({profiles:[{uid:"member",firstName:"Test",color:"blue"}],colors:[]}),saveFamilyProfile:saving});
 return {dom,observe,resolve:()=>resolve(),reject:e=>reject(e),calls:()=>calls};
}
const submit=s=>s.dom.profile.handlers.submit({preventDefault(){}});
let s=setup();await s.observe({uid:"member"});
const success=submit(s);assert.equal(s.dom.profileSaved.open,false);assert.equal(s.dom.save.disabled,true);assert.equal(s.dom.save.textContent,"Enregistrement…");
await submit(s);assert.equal(s.calls(),1);s.resolve();await success;
assert.equal(s.dom.profileSaved.open,true);assert.equal(s.dom.profileSaved.opened,1);
let prevented=false;s.dom.profileSaved.handlers.cancel({preventDefault(){prevented=true}});assert.equal(prevented,true);
s=setup();await s.observe({uid:"member"});const fail=submit(s);s.reject(new Error("network"));await fail;assert.equal(s.dom.profileSaved.open,false);assert.equal(s.dom.saveMessage.hidden,false);assert.match(s.dom.saveMessage.textContent,/Enregistrement impossible/);
s=setup();await s.observe({uid:"member"});const taken=submit(s);s.reject(new Error("Cette couleur est déjà choisie"));await taken;assert.equal(s.dom.profileSaved.open,false);assert.match(s.dom.saveMessage.textContent,/couleur vient/);
s=setup();await s.observe({uid:"member"});const stale=submit(s);await s.observe(null);s.resolve();await stale;assert.equal(s.dom.profileSaved.open,false);
console.log("Enregistrement profil : confirmation uniquement après succès, erreur visible, concurrence, changement de session.");
