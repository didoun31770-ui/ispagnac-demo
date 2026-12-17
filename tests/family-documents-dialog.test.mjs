import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {categories,validTitle,validYear} from '../js/family-documents-api.mjs';
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.connected=true;this.open=false;this.textContent='';this.value=''}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);if(this.tag==='select'&&this.children.length===1)this.value=node.value}}
 replaceChildren(...nodes){for(const n of this.children)n.connected=false;this.children=[];this.append(...nodes)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 setAttribute(k,v){this[k]=v} addEventListener(k,v){(this.handlers[k]??=[]).push(v)}
 dispatch(k){for(const f of this.handlers[k]||[])f({preventDefault(){}})}
 showModal(){this.open=true} close(){this.open=false;this.dispatch('close')} focus(){this.focused=true} click(){if(!this.disabled){this.clicked=true;return this.onclick?.()}}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const all=n=>[n,...n.children.flatMap(all)],tick=()=>new Promise(r=>setImmediate(r));
const source=fs.readFileSync(new URL('../js/family-documents.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');
const photo=new File(['photo'],'vacances.jpg',{type:'image/jpeg'}),pdf=new File(['%PDF-1.4\n%%EOF'],'notice.pdf',{type:'application/pdf'});
async function fixture(){
 const host=new Node('div'),body=new Node('body');body.append(host);let auth;const revoked=[],uploads=[],prepared=[],notices=[];let fail=false,duplicate=false;
 class TrackingURL extends URL{static revokeObjectURL(url){revoked.push(url);URL.revokeObjectURL(url)}}
 const api={list:async()=>[],upload:async(m,f)=>{uploads.push([m,f]);if(fail)throw Error('Indisponible');return {duplicate}},read:async()=>new Blob(),remove:async()=>{}};
 vm.runInNewContext(source,{document:{body,createElement:t=>new Node(t),getElementById:()=>host},window:{addEventListener(){},portalNotice:t=>notices.push(t)},observeIdentity:f=>auth=f,createDocumentApi:()=>api,prepareDocument:async f=>{prepared.push(f);return f},categories,validTitle,validYear,MutationObserver:class{observe(){}disconnect(){}},AbortController,URL:TrackingURL});
 auth({uid:'one'});await tick();
 const find=t=>all(host).find(n=>n.tag==='button'&&n.textContent===t&&n.isConnected);
 const dialog=()=>all(host).find(n=>n.tag==='dialog'&&n.open);
 const pick=(label,file)=>{find(label).click();const input=all(dialog()).find(n=>n.tag==='input'&&n.type==='file'&&n.clicked);assert.ok(input);input.clicked=false;input.files=[file];input.onchange();return input};
 const open=()=>{find('+ Ajouter un document').click();return dialog()};
 const status=()=>all(dialog()).find(n=>n.className==='contribution-status');
 return {host,find,dialog,pick,open,status,revoked,uploads,prepared,notices,auth,fail:v=>fail=v,duplicate:v=>duplicate=v}
}
test('dépôt photo : aperçu, remplacement, retrait, annulation et libération des URL',async()=>{
 const f=await fixture(),d=f.open();assert.ok(d.className.includes('contribution-dialog'));assert.ok(all(d).some(n=>n.className==='contribution-footer'));assert.ok(all(d).some(n=>n.className==='contribution-body'));
 assert.equal(f.pick('Prendre une photo',photo).capture,'environment');let first=all(d).find(n=>n.tag==='img').src;assert.match(first,/^blob:/);assert.equal(all(d).find(n=>n.tag==='input'&&n.maxLength===120).value,'vacances');
 f.pick('Choisir une photo',photo);assert.ok(f.revoked.includes(first));let second=all(d).find(n=>n.tag==='img').src;f.find('Retirer').click();assert.ok(f.revoked.includes(second));assert.equal(all(d).find(n=>n.tag==='img'),undefined);
 f.pick('Choisir une photo',photo);let third=all(d).find(n=>n.tag==='img').src;f.find('Annuler').click();assert.ok(f.revoked.includes(third));assert.equal(f.uploads.length,0);
});
test('PDF : validation, classement, reprise avec fichier déjà préparé et confirmation',async()=>{
 const f=await fixture(),d=f.open(),title=all(d).find(n=>n.tag==='input'&&n.maxLength===120),year=all(d).find(n=>n.type==='number'),category=all(d).find(n=>n.tag==='select');
 await f.find('Enregistrer').click();assert.match(f.status().textContent,/titre/);title.value='Notice';await f.find('Enregistrer').click();assert.match(f.status().textContent,/PDF ou une photo/);
 assert.equal(f.pick('Choisir un PDF',pdf).accept,'application/pdf,.pdf');assert.ok(all(d).some(n=>n.className==='document-file-badge'&&n.textContent==='PDF'));assert.equal(all(d).some(n=>n.tag==='img'),false);
 year.value='1700';await f.find('Enregistrer').click();assert.match(f.status().textContent,/année/);year.value='2023';category.value='garanties';f.fail(true);await f.find('Enregistrer').click();assert.match(f.status().textContent,/Indisponible/);assert.equal(f.find('Enregistrer').disabled,false);
 f.fail(false);await f.find('Enregistrer').click();await tick();assert.equal(f.prepared.length,1);assert.equal(f.uploads.length,2);assert.equal(f.uploads[1][0].title,'Notice');assert.equal(f.uploads[1][0].year,'2023');assert.equal(f.uploads[1][0].category,'garanties');assert.equal(f.uploads[1][1],pdf);assert.match(f.notices[0],/enregistré et vérifié/);assert.equal(f.dialog(),undefined)
});
test('photo : confirmation de doublon et révocation après fermeture',async()=>{
 const f=await fixture(),d=f.open();f.pick('Choisir une photo',photo);const url=all(d).find(n=>n.tag==='img').src;f.duplicate(true);await f.find('Enregistrer').click();await tick();assert.equal(f.uploads.length,1);assert.equal(f.uploads[0][1],photo);assert.match(f.notices[0],/déjà présent/);assert.ok(f.revoked.includes(url))
});
test('changement de compte : annule la sélection et libère la miniature',async()=>{
 const f=await fixture(),d=f.open();const input=f.pick('Choisir une photo',photo),url=all(d).find(n=>n.tag==='img').src;f.auth(null);await tick();assert.ok(f.revoked.includes(url));input.files=[pdf];input.onchange();assert.equal(f.uploads.length,0);assert.equal(f.dialog(),undefined)
});
