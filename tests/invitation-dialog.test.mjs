import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const code=(await readFile(new URL("../js/family-invitations-ui.js",import.meta.url),"utf8")).replace(/^import .*;\r?\n/gm,"").replace("export function","function")+"\ninitInvitationUI";
function node(tag="div"){return {tag,children:[],textContent:"",value:"",hidden:false,disabled:false,open:false,handlers:{},addEventListener(e,fn){this.handlers[e]=fn},setAttribute(){},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},focus(){},select(){}}}
const ids=["invitationDialog","inviteClose","inviteNew","invitationMessage","invitationJoin","register","acceptInvitation","forgetInvitation","invitationHint","invitationManage","invitationList","inviteGroup","inviteSingle","inviteManageLinks","invitationTitle","invitationExplanation"];
const dom=Object.fromEntries(ids.map(id=>[id,node()]));
const rows=[{id:"single",kind:"individual",uses:0,revoked:false},{id:"used",kind:"individual",uses:1,revoked:false}];
let issued=0,listed=0,copied="";
const api={
 available:async()=>true,
 list:async()=>{listed++;return rows.map(r=>({...r}))},
 issue:async(u,kind)=>{issued++;rows.unshift({id:"new"+issued,kind,uses:0,revoked:false})},
 revoke:async(u,id)=>{rows.find(r=>r.id===id).revoked=true}
};
const init=vm.runInNewContext(code,{document:{getElementById:id=>dom[id],createElement:node},window:{},location:{href:"https://example.test/connexion.html"},history:{},pendingInvitation:()=>null,forgetInvitation(){},invitationUrl:id=>"https://example.test/connexion.html#invitation="+id,invitations:api,navigator:{clipboard:{writeText:async v=>{copied=v}}},confirm:()=>true});
const ui=init({});
const member={uid:"member",emailVerified:true};
const descendants=n=>[n,...n.children.flatMap(descendants)];
const inputs=()=>descendants(dom.invitationList).filter(n=>n.tag==="input");
await ui.identity(member,true);assert.equal(dom.invitationManage.hidden,false);
assert.equal(dom.invitationDialog.open,false);assert.equal(listed,0);assert.equal(inputs().length,0);
await dom.inviteSingle.onclick();
assert.equal(dom.invitationDialog.open,true);assert.equal(dom.invitationTitle.textContent,"Invitation individuelle");assert.equal(issued,0);assert.equal(inputs().length,1);assert.match(inputs()[0].value,/single$/);
assert.equal(descendants(dom.invitationList).filter(n=>n.tag==="details").length,0);
assert.equal(descendants(dom.invitationList).some(n=>n.textContent==="Désactiver ce lien"),false);
await descendants(dom.invitationList).find(n=>n.textContent==="Copier").onclick();assert.match(copied,/single$/);
dom.inviteClose.onclick();assert.equal(dom.invitationDialog.open,false);assert.equal(inputs().length,0);
await dom.inviteGroup.onclick();assert.equal(issued,1);assert.equal(dom.invitationTitle.textContent,"Invitation collective");assert.equal(inputs().length,1);assert.match(inputs()[0].value,/new1$/);
dom.inviteClose.onclick();await dom.inviteGroup.onclick();assert.equal(issued,1);
await dom.inviteNew.onclick();assert.equal(issued,2);assert.equal(inputs().length,2);
assert.equal(descendants(dom.invitationList).some(n=>n.textContent==="Désactiver ce lien"),false);
dom.inviteClose.onclick();await dom.inviteManageLinks.onclick();assert.equal(issued,2);assert.equal(dom.inviteNew.hidden,true);assert.equal(inputs().length,0);assert.equal(descendants(dom.invitationList).filter(n=>n.textContent==="Désactiver ce lien").length,3);assert.equal(dom.invitationList.children[0].children[0].textContent,"Invitation collective");assert.match(dom.invitationList.children[0].children[2].textContent,/new2$/);
assert.equal(descendants(dom.invitationList).filter(n=>n.tag==="details").length,1);
await dom.inviteNew.onclick();assert.equal(issued,2);
descendants(dom.invitationList).find(n=>n.textContent==="Désactiver ce lien").onclick();
await new Promise(r=>setTimeout(r,0));assert.equal(rows[0].revoked,true);assert.equal(descendants(dom.invitationList).filter(n=>n.textContent==="Désactiver ce lien").length,2);assert.equal(issued,2);
await ui.identity({uid:"other"},false);assert.equal(dom.invitationDialog.open,false);assert.equal(inputs().length,0);assert.equal(dom.invitationManage.hidden,true);
await dom.inviteSingle.onclick();assert.equal(dom.invitationDialog.open,false);assert.equal(issued,2);
console.log("Invitations modales : aucun lien initial, filtrage, réutilisation, création, copie, gestion distincte sans création, ordre récent, désactivation, fermeture et isolation.");
