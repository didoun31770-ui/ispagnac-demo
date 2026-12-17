import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.connected=true;this.open=false;this.textContent='';this.value='';this.style={};this.dataset={};}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const n of this.children)n.connected=false;this.children=[];this.append(...nodes)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 querySelectorAll(tag){return this.children.flatMap(n=>[...(tag==='button'&&n.tag==='button'?[n]:[]),...n.querySelectorAll(tag)])}
 setAttribute(k,v){this[k]=v} removeAttribute(k){delete this[k]} addEventListener(k,v){(this.handlers[k]??=[]).push(v)}
 dispatch(k){for(const f of this.handlers[k]||[])f({preventDefault(){}})}
 showModal(){this.open=true} close(){this.open=false;this.dispatch('close')} focus(){} click(){this.clicked=true;this.onclick?.()}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const all=n=>[n,...n.children.flatMap(all)],tick=()=>new Promise(r=>setImmediate(r));
const helper=fs.readFileSync(new URL('../js/native-photo-picker.mjs',import.meta.url),'utf8').replace('export function','function');
const read=p=>fs.readFileSync(new URL('../js/'+p,import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');
const user={uid:'one'}, file=Object.assign(new Blob([new Uint8Array(1500)],{type:'image/jpeg'}),{name:'test.jpg'});
async function run(module){
 const revoked=new Set();class TrackingURL extends URL{static revokeObjectURL(url){revoked.add(url);URL.revokeObjectURL(url)}}
 const host=new Node('div'),body=new Node('body');body.append(host);let auth,snapshot,uploads=[],created=[],notices=[];
 const row={id:'entry1',ownerUid:'one',location:'Cuisine',description:'Fuite',status:'open',text:'Souvenir',createdAt:null};
 const entry={id:row.id,data:()=>row};
 const snap={docs:[entry],metadata:{fromCache:false,hasPendingWrites:false}};
 const api={list:async()=>[],upload:async(id,p)=>{uploads.push([id,p]);return {duplicate:false}},read:async()=>new Blob(),remove:async()=>{}};
 const window={addEventListener(){},dispatchEvent(){},portalNotice:t=>notices.push(t),portalConfirm:async()=>true};
 const ctx={document:{body,createElement:t=>new Node(t),getElementById:id=>['familyGuestbook','familyIssues'].includes(id)?host:null},window,observeIdentity:f=>auth=f,checkMembership:async()=>true,app:{},palette:{},getFirestore:()=>({}),collection:(db,name)=>name,doc:()=>({}),getDocsFromServer:async ref=>ref==='familyProfiles'?{docs:[]}:snap,addDoc:async(_ref,data)=>{created.push(data);return{id:'new'}},deleteDoc:async()=>{},updateDoc:async()=>{},serverTimestamp:()=>0,onSnapshot:(_ref,_opts,fn)=>{snapshot=fn;return()=>{}},CustomEvent:class{},MutationObserver:class{observe(){}disconnect(){}},recipeKey:()=>row.id,photoLimit:10,createRecipePhotoApi:()=>api,createGuestbookPhotoApi:()=>api,createIssuePhotoApi:()=>api,prepareRecipePhoto:async f=>({file:f}),AbortController,URL:TrackingURL,Blob,portalConfirm:async()=>true,portalNotice:t=>notices.push(t)};
 vm.runInNewContext(helper+'\n'+read(module),ctx);auth(user);await tick();if(module==='recipe-photos.js')await window.RecipePhotos.mount(host,{});if(module==='family-issues.js'){snapshot(snap);await tick()}await tick();
 const find=label=>all(host).find(n=>n.tag==='button'&&n.textContent===label&&n.isConnected);
 const dialog=()=>all(host).find(n=>n.tag==='dialog'&&n.open);
 const picker=()=>all(host).find(n=>n.tag==='input'&&n.type==='file'&&n.clicked&&n.isConnected);
 const add=module==='family-guestbook.js'?'+ Ajouter une photo':'+ Ajouter des photos';
 assert.ok(find(add),module);
 find(add).click();assert.equal(dialog(),undefined,module+' : pas de dialogue avant le sélecteur');assert.ok(picker()?.clicked);assert.equal(picker().multiple,module!=='family-guestbook.js');
 picker().dispatch('cancel');assert.equal(picker(),undefined);assert.equal(dialog(),undefined);assert.equal(uploads.length,0);
 find('Prendre une photo').click();if(module==='family-issues.js'){snapshot(snap);assert.ok(picker(),'Le rafraîchissement ne détruit pas le sélecteur actif')}assert.equal(dialog(),undefined);assert.equal(picker().capture,'environment');assert.equal(picker().multiple,false);picker().files=[file];picker().onchange();assert.ok(dialog());assert.equal(uploads.length,0);assert.ok(all(dialog()).some(n=>n.tag==='img'&&String(n.src).startsWith('blob:')));if(module!=='recipe-photos.js'){assert.ok(all(dialog()).some(n=>n.className==='contribution-body'));assert.ok(all(dialog()).some(n=>n.className==='contribution-footer'));}
 const firstUrl=all(dialog()).find(n=>n.tag==='img').src;find('Annuler').click();await tick();assert.equal(dialog(),undefined);assert.equal(uploads.length,0);assert.ok(revoked.has(firstUrl));
 find(add).click();const input=picker();input.files=[file];input.onchange();assert.ok(dialog());assert.equal(uploads.length,0);
 const send=module==='family-issues.js'?'Envoyer les photos':'Envoyer';find(send).click();await tick();assert.equal(uploads.length,1);assert.equal(uploads[0][0],row.id);assert.equal(created.length,0);
 if(module!=='family-guestbook.js'){find('Terminer').click();await tick()}
 if(module!=='recipe-photos.js'){const create=module==='family-issues.js'?'+ Signaler une anomalie':'+ Laisser un souvenir';find(create).click();assert.ok(dialog());assert.ok(all(dialog()).some(n=>n.tag==='textarea'));assert.ok(find('Prendre une photo'));find('Annuler').click();await tick();
  find(create).click();const form=dialog(),inside=(tag)=>all(form).find(n=>n.tag===tag),submit=all(form).find(n=>n.tag==='button'&&['Enregistrer le signalement','Publier mon souvenir'].includes(n.textContent));submit.click();await tick();assert.equal(created.length,0);assert.ok(all(form).some(n=>n.dataset.state==='error'));if(module==='family-issues.js')all(form).find(n=>n.tag==='input'&&n.type!=='file').value='Cuisine';inside('textarea').value='Test de contribution';const choose=all(form).find(n=>n.tag==='button'&&n.textContent.startsWith('Choisir'));choose.click();const uploadInput=all(form).find(n=>n.tag==='input'&&n.type==='file'&&n.clicked);uploadInput.files=[file];uploadInput.onchange();const preview=all(form).find(n=>n.tag==='img');assert.ok(preview&&String(preview.src).startsWith('blob:'));submit.click();await tick();assert.equal(created.length,1);assert.equal(uploads.length,2);assert.equal(uploads[1][0],'new');if(module==='family-issues.js'){assert.ok(all(form).some(n=>n.dataset.state==='success'));find('Terminer').click();await tick()}else assert.equal(dialog(),undefined);
 }
 find(add).click();const stale=picker();auth(null);await tick();assert.equal(stale.onchange,null);assert.equal(dialog(),undefined);
 console.log(module+': accès direct, appareil photo, annulation, confirmation, envoi explicite, création et changement de compte OK');
}
for(const p of ['recipe-photos.js','family-guestbook.js','family-issues.js'])await run(p);

async function renderBatches(module){
 const host=new Node('div'),body=new Node('body');body.append(host);let auth,snapshot;const batches=[];
 const rows=Array.from({length:5},(_,i)=>({id:'entry'+i,ownerUid:'one',location:'Cuisine',description:'Fuite',status:'open',text:'Souvenir',createdAt:null}));
 const snap={docs:rows.map(row=>({id:row.id,data:()=>row})),metadata:{fromCache:false,hasPendingWrites:false}};
 const photos=rows.map((row,i)=>({id:String(i).repeat(64),entry:row.id,recipe:'recipe',mine:true,complete:true,deleting:false,title:'Photo'}));
 const api={list:async()=>photos,read:async()=>{throw Error('individual read should not be used')},readThumbnails:async(group)=>{batches.push(group.map(p=>p.id));return group.map(()=>new Blob([new Uint8Array(20)],{type:'image/jpeg'}))}};
 const window={addEventListener(){},dispatchEvent(){},portalNotice(){},portalConfirm:async()=>true};
 const ctx={document:{body,createElement:t=>new Node(t),getElementById:id=>['familyGuestbook','familyIssues'].includes(id)?host:null},window,observeIdentity:f=>auth=f,checkMembership:async()=>true,app:{},palette:{},getFirestore:()=>({}),collection:(db,name)=>name,doc:()=>({}),getDocsFromServer:async ref=>ref==='familyProfiles'?{docs:[]}:snap,onSnapshot:(_ref,_opts,fn)=>{snapshot=fn;return()=>{}},CustomEvent:class{},MutationObserver:class{observe(){}disconnect(){}},recipeKey:()=> 'recipe',photoLimit:10,createRecipePhotoApi:()=>api,createGuestbookPhotoApi:()=>api,createIssuePhotoApi:()=>api,AbortController,URL,Blob};
 vm.runInNewContext(helper+'\n'+read(module),ctx);auth(user);await tick();if(module==='recipe-photos.js')await window.RecipePhotos.mount(host,{});if(module==='family-issues.js'){snapshot(snap);await tick()}await tick();await tick();
 assert.deepEqual(batches.map(g=>g.length),[4,1],module);
 assert.equal(all(host).filter(n=>n.tag==='img'&&String(n.src).startsWith('blob:')).length,5);
 auth(null);await tick();
 console.log(module+': cinq aperçus par deux lots OK');
}
for(const p of ['recipe-photos.js','family-guestbook.js','family-issues.js'])await renderBatches(p);

async function deletionLab(){
 const host=new Node('div'),body=new Node('body');body.append(host);
 let auth,snapshot,confirm=true,fail=false,failList=false,serverError=false,addConcurrent=false;
 const notices=[],calls=[];
 let rows=[{id:'active',ownerUid:'one',location:'Cuisine',description:'Fuite',status:'open'},{id:'resolved',ownerUid:'one',location:'Salle',description:'Réparée',status:'resolved'},{id:'other',ownerUid:'two',location:'Autre',description:'Autre',status:'open'}];
 const photo=(id,entry,mine=true,complete=true,deleting=false)=>({id:id.repeat(64),entry,mine,complete,deleting});
 let photos=[photo('a','active'),photo('b','active',true,false),photo('c','resolved'),photo('d','orphan'),photo('e','orphan2',false),photo('f','other',false)];
 const snap=()=>({docs:rows.map(r=>({id:r.id,data:()=>r})),metadata:{fromCache:false,hasPendingWrites:false}});
 const api={list:async()=>{if(failList)throw Error('offline');return [...photos]},remove:async p=>{calls.push('photo:'+p.id[0]);if(fail)throw Error('offline');photos=photos.filter(x=>x.id!==p.id)},readThumbnails:async group=>group.map(()=>new Blob([new Uint8Array(20)],{type:'image/jpeg'}))};
 const window={addEventListener(){},dispatchEvent(){},portalNotice:t=>notices.push(t),portalConfirm:async()=>confirm};
 const ctx={document:{body,createElement:t=>new Node(t),getElementById:id=>id==='familyIssues'?host:null},window,observeIdentity:f=>auth=f,checkMembership:async()=>true,app:{},getFirestore:()=>({}),collection:(_,name)=>name,doc:(_,id)=>id,getDocsFromServer:async ref=>{if(ref==='familyProfiles')return {docs:[]};if(serverError)throw Error('offline');return snap()},deleteDoc:async id=>{calls.push('parent:'+id);rows=rows.filter(r=>r.id!==id);if(addConcurrent)photos.push(photo('9',id));snapshot(snap())},updateDoc:async(id,change)=>{calls.push('status:'+change.status);rows=rows.map(r=>r.id===id?{...r,status:change.status}:r);snapshot(snap())},serverTimestamp:()=>0,onSnapshot:(_ref,_opts,fn)=>{snapshot=fn;return()=>{}},CustomEvent:class{},MutationObserver:class{observe(){}disconnect(){}},createIssuePhotoApi:()=>api,AbortController,URL,Blob};
 vm.runInNewContext(helper+'\n'+read('family-issues.js'),ctx);auth(user);await tick();snapshot(snap());await tick();
 const find=label=>all(host).find(n=>n.tag==='button'&&n.textContent===label&&n.isConnected);
 const click=async label=>{assert.ok(find(label),label);find(label).click();await tick();await tick()};
 assert.equal(all(host).some(n=>n.textContent==='Photos des signalements retirés'),false);
 assert.ok(find('Nettoyer mes anciennes photos (1)'));
 assert.equal(all(host).filter(n=>n.tag==='img').length,2); // active and other, never orphan previews
 confirm=false;await click('Supprimer');assert.deepEqual(calls,[]);
 confirm=true;failList=true;await click('Supprimer');assert.deepEqual(calls,[]);assert.ok(rows.some(x=>x.id==='active'));
 failList=false;snapshot(snap());await tick();fail=true;await click('Supprimer');assert.deepEqual(calls,['photo:a']);assert.ok(rows.some(x=>x.id==='active'));assert.ok(notices.at(-1).includes('conservé'));
 fail=false;calls.length=0;addConcurrent=true;await click('Supprimer');assert.deepEqual(calls,['photo:a','photo:b','parent:active','photo:9']);assert.ok(!photos.some(x=>x.entry==='active'));assert.ok(photos.some(x=>x.entry==='resolved'));assert.ok(notices.at(-1).includes('supprimés'));
 serverError=true;await click('Nettoyer mes anciennes photos (1)');assert.ok(photos.some(x=>x.entry==='orphan'));
 serverError=false;await click('Nettoyer mes anciennes photos (1)');assert.equal(find('Nettoyer mes anciennes photos (1)'),undefined);assert.ok(!photos.some(x=>x.entry==='orphan'));assert.ok(photos.some(x=>x.entry==='orphan2'));assert.ok(photos.some(x=>x.entry==='other'));
 await click('Historique (1)');await click('Rouvrir');assert.ok(photos.some(x=>x.entry==='resolved'));assert.ok(calls.includes('status:open'));
 await click('En cours (2)');await click('Marquer comme résolue');assert.ok(photos.some(x=>x.entry==='resolved'));assert.ok(calls.includes('status:resolved'));
 console.log('family-issues: annulation, stockage indisponible, retrait des paires avant parent, photo concurrente, nettoyage auteur seul, conservation historique OK');
}
await deletionLab();
