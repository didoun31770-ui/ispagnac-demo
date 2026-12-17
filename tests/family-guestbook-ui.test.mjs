import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const code=fs.readFileSync(new URL("../js/family-guestbook.js",import.meta.url),"utf8").replace(/^import .*;\r?\n/gm,"");
const nativePicker=fs.readFileSync(new URL("../js/native-photo-picker.mjs",import.meta.url),"utf8").replace("export function","function");
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.textContent="";this.dataset={};this.style={};this.disabled=false;this.value="";this.validity={badInput:false};this.handlers={};this.open=false;this.connected=true;}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const n of this.children)n.connected=false;this.children=[];this.append(...nodes)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 querySelectorAll(){return this.children.flatMap(n=>[...(["button","input","select"].includes(n.tag)?[n]:[]),...n.querySelectorAll()])}
 setAttribute(k,v){this[k]=v} removeAttribute(k){delete this[k]} addEventListener(k,v){(this.handlers[k]??=[]).push(v)}
 showModal(){this.open=true} close(){this.open=false;for(const fn of this.handlers.close||[])fn()} focus(){} click(){this.onclick?.()}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const host=new Node('div'),body=new Node('body'),events={},notices=[],writes=[],deletions=[],mediaSessions=[];body.append(host);let authCallback,allow=true,fail=false,mediaAvailable=true;
const user={uid:'one'},other={uid:'two'},date={seconds:1,toDate:()=>new Date(2023,6,14)};
let rows=[{id:'a',data:()=>({ownerUid:'one',text:'Un beau séjour',createdAt:date})},{id:'b',data:()=>({ownerUid:'two',text:'Encore un souvenir',createdAt:date})}];
vm.runInNewContext(nativePicker+"\n"+code,{AbortController,URL,MutationObserver:class{observe(){}disconnect(){}},createGuestbookPhotoApi:({user,signal,current})=>{mediaSessions.push({user,signal,current});return {list:async()=>{if(!mediaAvailable)throw Error("photo service unavailable");return []}}},app:{},getFirestore:()=>({}),collection:(_,name)=>name,doc:(_,id)=>id,getDocsFromServer:async ref=>({docs:ref==='familyProfiles'?[{id:'one',data:()=>({firstName:'Sylvain',color:'red'})},{id:'two',data:()=>({firstName:'Test',color:'blue'})}]:rows}),observeIdentity:cb=>authCallback=cb,checkMembership:async()=>allow,palette:{red:'#C94D48',blue:'#387AC5'},serverTimestamp:()=>date,addDoc:async(_,x)=>{if(fail)throw Error('network');writes.push(x);rows.push({id:'c',data:()=>x});return{id:'c'}},deleteDoc:async id=>{deletions.push(id);rows=rows.filter(r=>r.id!==id)},window:{addEventListener:(k,fn)=>events[k]=fn,portalNotice:x=>notices.push(x),portalConfirm:async()=>true},document:{body,getElementById:()=>host,createElement:t=>new Node(t)}});
const tick=()=>new Promise(r=>setImmediate(r)),all=n=>[n,...n.children.flatMap(all)],find=(tag,str)=>all(host).find(n=>n.tag===tag&&n.textContent===str),text=()=>all(host).map(n=>n.textContent).join(' ');
authCallback(null);assert.match(text(),/Connecte-toi/);authCallback(user);await tick();assert.match(text(),/Un beau séjour/);assert.match(text(),/2023/);assert.equal(find('button','Actualiser'),undefined);assert.equal(all(host).filter(n=>n['aria-label']==='Supprimer mon souvenir').length,1);assert.equal(all(host).find(n=>n.className==='guestbook-avatar').style.backgroundColor,'#C94D48');
assert.ok(find('button','+ Ajouter une photo'));
find('button','+ Laisser un souvenir').click();assert.ok(find('button','Choisir une photo'));find('button','Publier mon souvenir').click();await tick();assert.match(text(),/Écris un petit mot/);assert.equal(writes.length,0);all(host).find(n=>n.tag==='textarea').value='Une belle journée';fail=true;find('button','Publier mon souvenir').click();await tick();assert.match(text(),/Publication non confirmée/);fail=false;find('button','Publier mon souvenir').click();await tick();assert.equal(writes.length,1);assert.equal(writes[0].ownerUid,'one');assert.match(text(),/Une belle journée/);assert.match(notices[0],/bien été publié/);
all(host).find(n=>n['aria-label']==='Supprimer mon souvenir').click();await tick();assert.equal(deletions[0],'a');assert.doesNotMatch(text(),/Un beau séjour/);find('button','+ Laisser un souvenir').click();const previousSession=mediaSessions.at(-1);authCallback(null);await tick();assert.ok(previousSession.signal.aborted);assert.equal(previousSession.current(),false);assert.equal(all(host).some(n=>n.tag==='dialog'),false);assert.doesNotMatch(text(),/Encore un souvenir/);allow=false;authCallback(other);await tick();assert.match(text(),/indisponible/);assert.equal(find('button','+ Laisser un souvenir'),undefined);
allow=true;mediaAvailable=false;authCallback(user);await tick();assert.match(text(),/Une belle journée/);find('button','+ Laisser un souvenir').click();assert.equal(find('button','Choisir une photo'),undefined);assert.ok(find('button','Publier mon souvenir'));find('button','Annuler').click();
console.log('Livre d’or : parcours guidé, validation, publication, échec récupérable, auteur, changement de compte OK.');
