import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as topCore from '../js/family-top10-core.mjs';
const source=fs.readFileSync(new URL('../prototype-tourisme-v92/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../prototype-tourisme-v92/explorer.css',import.meta.url),'utf8');
const start=source.indexOf('function openMyTop10(){'),end=source.indexOf('function collectiveScores()',start);
assert.ok(start>=0&&end>start);
class Node{
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.handlers={};this.open=false;this.disabled=false;}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 prepend(n){n.parent=this;this.children.unshift(n)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this[k]=v} addEventListener(k,v){this.handlers[k]=v}
 showModal(){this.open=true} close(){this.open=false;this.handlers.close?.()}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 click(){if(!this.disabled)return this.onclick?.()}
}
const body=new Node('body'),user={uid:'u'},entries=Array.from({length:24},(_,i)=>({id:'i'+i,ownerUid:'u',placeId:'p'+i,snapshot:{label:'Lieu '+i}}));
let saved=[],reject=false,resolve;
let viewed=[],activated=[];const ctx={sharedRecords:()=>entries.map(e=>({id:e.placeId})),top10PlaceButton:(entry,rank)=>new Node('button',rank+'. '+entry.snapshot.label),activatePersonalTop:uid=>activated.push(uid),setView:v=>viewed.push(v),sharedReady:true,sharedUser:user,sessionEpoch:1,topEditor:null,topReady:true,topCore,topRankings:[{uid:'u',keys:entries.slice(0,10).map(e=>e.id)}],sharedEntries:entries,topApi:{saveTop10:(_user,keys)=>{saved.push([...keys]);return reject?Promise.reject(Error('offline')):new Promise(r=>resolve=r)}},document:{body},el:(tag,text)=>new Node(tag,text),currentSession:()=>true,render:()=>{}};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);ctx.openMyTop10();
const dialog=body.children[0],scroll=dialog.children.find(n=>n.className==='top10-scroll'),footer=dialog.children.find(n=>n.className==='top10-actions');
assert.ok(scroll&&footer,'La liste et les actions doivent être des régions distinctes');
assert.equal(dialog.children.at(-1),footer);assert.equal(scroll.children.length,2);
assert.equal(scroll.children[0].children.length,11);assert.equal(scroll.children[1].children.length,15);assert.equal(scroll.tabIndex,0);
assert.match(css,/#myTop10Dialog\[open\]\{[^}]*display:flex;flex-direction:column/);
assert.match(css,/#myTop10Dialog>\.top10-scroll\{[^}]*min-height:0;[^}]*overflow-y:auto/);
assert.match(css,/#myTop10Dialog\{[^}]*overflow:hidden/);
assert.match(css,/#myTop10Dialog>h3,#myTop10Dialog>p,#myTop10Dialog>\.top10-actions\{flex:0 0 auto/);
const [save,cancel,visual]=footer.children;assert.equal(visual.textContent,'Visualiser mon Top 10');assert.equal(cancel.textContent,'Annuler');
scroll.children[0].children[1].children[2].click(); // déplacer le premier lieu vers le bas
reject=true;await save.click();assert.equal(save.disabled,false);assert.equal(cancel.disabled,false);assert.match(dialog.children[1].textContent,/impossible/);
reject=false;const pending=save.click();assert.equal(save.disabled,true);assert.equal(cancel.disabled,true);assert.equal(saved[1][0],'i1');resolve();await pending;assert.equal(footer.children.length,2);assert.equal(cancel.textContent,'Fermer');assert.equal(cancel.disabled,false);visual.click();assert.equal(body.children.length,0);assert.deepEqual(activated,['u']);assert.deepEqual(viewed,['map']);assert.equal(saved.length,2);
ctx.openMyTop10();const d2=body.children[0],f2=d2.children.at(-1);f2.children[1].click();assert.equal(body.children.length,0);assert.equal(saved.length,2);
ctx.openMyTop10();const d3=body.children[0],f3=d3.children.at(-1),v3=f3.children[2];reject=true;await v3.click();assert.equal(d3.open,true);assert.equal(activated.length,1);assert.equal(v3.disabled,false);reject=false;const p3=v3.click();assert.equal(activated.length,1);assert.ok(v3.disabled);resolve();await p3;assert.equal(body.children.length,0);assert.deepEqual(activated,['u','u']);assert.deepEqual(viewed,['map','map']);
console.log('Top 10 : zone défilante distincte, actions fixes, ordre, erreur, enregistrement et annulation OK');
