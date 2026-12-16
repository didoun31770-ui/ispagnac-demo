import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const code=read('js/sejours-famille.js').replace(/^import .*;\r?\n/gm,'');
let focused=null,identity,sequence=0,stays=[]; const cancelled=[];const timers=new Map();
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.textContent='';this.hidden=false;this.open=false;this.disabled=false;this.style={setProperty(){}};this.classList={add(){}};}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 querySelectorAll(){return []}
 querySelector(selector){return selector==='button.date:not(:disabled)'?this.children.flatMap(n=>n.children).find(n=>n.className==='date'&&!n.disabled):null}
 setAttribute(k,v){this[k]=v} addEventListener(k,v){this.handlers[k]=v}
 showModal(){this.open=true} close(value){this.returnValue=value;this.open=false;this.handlers.close?.()} focus(){focused=this} click(){return this.onclick?.()}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const ids=new Map(),panel=new Node('main'),body=new Node('body');panel.querySelector=k=>ids.get(k.slice(1))||ids.set(k.slice(1),new Node('div')).get(k.slice(1));const get=id=>panel.querySelector('#'+id);get('selectionDialog').tag='dialog';const user={uid:'one'};
class FixedDate extends Date{constructor(...a){super(...(a.length?a:['2026-12-16T12:00:00Z']))}static now(){return Date.parse('2026-12-16T12:00:00Z')}}
const tomorrow='2026-12-17',next='2026-12-18';
const document={querySelector:()=>panel,body,createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t),addEventListener(){}};
vm.runInNewContext(code,{Date:FixedDate,document,window:{addEventListener(){}},observeIdentity:cb=>identity=cb,readFamilyProfiles:async()=>({profiles:[{uid:'one',firstName:'Sylvain',color:'blue'}]}),palette:{blue:'#123456'},readCalendar:async()=>stays,cancelStay:async(u,e)=>{cancelled.push(e.id);stays=stays.filter(x=>x.id!==e.id)},findConflicts:()=>[],ownOverlap:()=>false,monthWeeks:()=>[[{date:tomorrow,inMonth:true,day:1},{date:next,inMonth:true,day:2}]],selectDate:(start,end,date)=>!start?{start:date,end:''}:{start,end:date},validInterval:(a,b)=>a&&b&&a<b,setTimeout:fn=>{timers.set(++sequence,fn);return sequence},clearTimeout:id=>timers.delete(id)});
await identity(user);assert.equal(get('newStay').hidden,false);get('newStay').click();assert.equal(get('newStay').hidden,true);assert.match(get('selection').textContent,/première date/);const prompt=body.children.at(-1);assert.equal(prompt.open,true);assert.match(prompt.children[0].textContent,/Choisis les dates/);assert.match(prompt.children[1].textContent,/arrivée et ton départ/);prompt.children.at(-1).click();assert.equal(prompt.open,false);assert.equal(focused.className,'date');focused.click();assert.match(get('selection').textContent,/autre date/);const cells=get('days').children[1].children;cells[1].click();assert.match(get('selection').textContent,/Arrivée.*Départ/);for(const cb of [...timers.values()])cb();assert.equal(get('selectionDialog').open,true);get('clear').click();assert.equal(get('selectionDialog').open,false);assert.equal(get('newStay').hidden,false);
const html=read('index.html'),css=read('css/family-account.css'),sw=read('sw.js');assert.equal((html.match(/id="selection"/g)||[]).length,1);assert.ok(html.indexOf('id="selection"')<html.indexOf('id="days"'));assert.doesNotMatch(html,/confirme ton séjour \(gris\)/);assert.match(css,/\.essential-grid \.wa-split\{background:var\(--surface\)\}/);assert.match(css,/border-left:1px solid var\(--main\)/);for(const p of ['family-account.css?v=2','sejours-famille.js?v=1245','calendar-portal.css?v=1244']){assert.ok(html.includes(p));assert.ok(sw.includes(p));}
console.log('Guidage du séjour, sélection, confirmation, annulation et carte WhatsApp : contrôles réussis.');

const active={id:'active',ownerUid:'one',status:'confirmed',start:'2026-12-15',end:'2026-12-19'};
stays=[active,{...active,id:'other',ownerUid:'two'},{...active,id:'past',start:'2026-12-10',end:'2026-12-15'},{...active,id:'future',start:'2026-12-20',end:'2026-12-23'}];
await identity(user);
const deletes=get('mine').children.map(n=>n.children.find(x=>x.className==='delete-stay'));
assert.ok(deletes[0]);assert.equal(deletes[1],undefined);assert.ok(deletes[2]);assert.equal(get('mine').children.length,3);
const pending=deletes[0].click();const confirm=body.children.at(-1);assert.match(confirm.children[0].textContent,/Supprimer ce séjour/);confirm.close('accept');await pending;await new Promise(r=>setImmediate(r));assert.deepEqual(cancelled,['active']);assert.equal(stays.some(x=>x.id==='other'),true);assert.equal(stays.some(x=>x.id==='active'),false);
const serviceSource=read('js/firebase-family-stays.js').replace(/^import .*;\r?\n/gm,'').replace(/export (async )?function /g,(_,a)=>(a||'')+'function ');
let member=true;const deleted=[];
const cancel=vm.runInNewContext(serviceSource+'\n;cancelStay',{Date:FixedDate,app:{},getFirestore:()=>({}),checkMembership:async()=>member,doc:(_,collection,id)=>collection+'/'+id,deleteDoc:async p=>deleted.push(p)});
await cancel(user,active);assert.deepEqual(deleted,['stays/active']);await assert.rejects(cancel(user,{...active,end:'2026-12-16'}),/terminé/);await assert.rejects(cancel(user,{...active,ownerUid:'two'}),/appartient/);member=false;await assert.rejects(cancel(user,active),/Accès familial/);assert.equal(deleted.length,1);
assert.match(read('js/sejours-famille.js'),/firebase-family-stays\.js\?v=2/);assert.ok(sw.includes('firebase-family-stays.js?v=2'));
console.log('Séjour du 15 au 19 décembre : suppression le 16, refus séjour terminé, non-auteur et non-membre OK.');
