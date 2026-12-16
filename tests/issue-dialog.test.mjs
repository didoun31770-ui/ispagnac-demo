import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.files=[];this.disabled=false;this.hidden=false;this.connected=true;this.open=false;}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected);}
 setAttribute(k,v){this[k]=v;}
 addEventListener(k,v){this.handlers[k]=v;}
 showModal(){this.open=true;}
 close(){this.open=false;this.handlers.close?.();}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 click(){return this.onclick?.();}
 focus(){}
}
const code=fs.readFileSync(new URL('../js/issue-dialog.js',import.meta.url),'utf8');
test('dialogue anomalie : champs requis, annulation et succès avec photo privée locale',async()=>{
 const host=new Node('main'),all=n=>[n,...n.children.flatMap(all)],find=(tag,text)=>all(host).find(n=>n.tag===tag&&n.textContent===text);
 const context=vm.createContext({document:{createElement:t=>new Node(t)},portalNotice:()=>{}});
 vm.runInContext(code,context);
 let saved=[],stored=[],discarded=[],completed=0,live=true,preparationError=false,failPersist=false;
 const opts={host,isCurrent:()=>live,prepare:async f=>{if(preparationError)throw Error('Photo illisible');return f;},store:async f=>{stored.push(f);return 'photo-id'},discard:async id=>discarded.push(id),persist:x=>{if(failPersist)throw Error('Stockage saturé');saved.push(x)},completed:()=>completed++};
 context.openIssueDialog(opts);
 await find('button','Enregistrer le signalement').click();assert.equal(saved.length,0);assert.ok(find('p','Veuillez renseigner l’emplacement.'));
 let fields=all(host).filter(n=>n.tag==='input'||n.tag==='textarea');fields[0].value='Cuisine';await find('button','Enregistrer le signalement').click();assert.ok(find('p','Veuillez décrire l’anomalie.'));fields[1].value='Fuite';
 fields[2].files=[{name:'photo.jpg'}];fields[2].onchange();assert.ok(find('p','photo.jpg'));
 preparationError=true;await find('button','Enregistrer le signalement').click();assert.equal(saved.length,0);assert.equal(stored.length,0);assert.ok(all(host).some(x=>x.textContent.includes('Photo illisible')));
 preparationError=false;failPersist=true;await find('button','Enregistrer le signalement').click();assert.deepEqual(discarded,['photo-id']);assert.equal(completed,0);
 failPersist=false;await find('button','Enregistrer le signalement').click();assert.equal(saved[0].photo,'photo-id');assert.equal(completed,1);assert.equal(host.children.length,0);
 context.openIssueDialog(opts);fields=all(host).filter(n=>n.tag==='input'||n.tag==='textarea');fields[0].value='Chambre';fields[1].value='Lampe';
 await find('button','Enregistrer le signalement').click();assert.equal(saved[1].photo,'');assert.equal(completed,2);
 context.openIssueDialog(opts);find('button','Annuler').click();assert.equal(host.children.length,0);assert.equal(saved.length,2);
 context.openIssueDialog({...opts,store:()=>new Promise(r=>context.finishStore=r)});fields=all(host).filter(n=>n.tag==='input'||n.tag==='textarea');fields[0].value='Test';fields[1].value='Test';fields[2].files=[{name:'test.jpg'}];
 const pending=find('button','Enregistrer le signalement').click();await new Promise(r=>setImmediate(r));context.closeIssueDialog();context.finishStore('stale');await pending;assert.equal(saved.length,2);assert.equal(discarded.at(-1),'stale');
});
