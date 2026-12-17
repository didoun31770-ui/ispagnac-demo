import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../js/recipe-photos.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.isConnected=true;this.textContent=''}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
}
const all=n=>[n,...n.children.flatMap(all)];
test('une réservation incomplète reste distincte de la photo validée, avec date et retrait ciblé',async()=>{
 const context={observeIdentity(){},window:{},document:{createElement:t=>new Node(t)},portalConfirm:async message=>{confirmations.push(message);return approved},portalNotice:()=>assert.fail('unexpected notice')};
 const confirmations=[],removals=[],batches=[];let approved=false,refreshes=0;
 vm.runInNewContext(source,context);
 const pending={id:'pending',createdAt:'2026-12-15T12:15:00Z',complete:false,deleting:false,mine:true};
 const complete={id:'complete',createdAt:'2026-12-17T04:15:00Z',complete:true,deleting:false,mine:true};
 const deleting={id:'deleting',complete:false,deleting:true,mine:true};
 const unknown={id:'unknown',createdAt:'invalid',complete:false,deleting:false,mine:true};
 const host=new Node('main'),session={current:()=>true,url:()=> 'blob:verified',api:{readThumbnails:async rows=>{batches.push(Array.from(rows,x=>x.id));return rows.map(()=>({}))},remove:async row=>removals.push(row.id)}};
 await context.drawPhotos(session,host,[pending,complete,deleting,unknown],()=>refreshes++);
 const cells=all(host).filter(n=>n.className==='recipe-photo-cell');
 assert.equal(cells.length,4);assert.ok(all(cells[0]).some(n=>n.textContent==='Envoi incomplet'));
 assert.ok(all(cells[0]).some(n=>n.textContent.includes('15/12/2026')));
 assert.ok(all(cells[3]).some(n=>n.textContent==='Date de début inconnue'));
 assert.deepEqual(batches,[['complete']]);assert.ok(all(cells[1]).some(n=>n.tag==='img'));assert.ok(!all(cells[0]).some(n=>n.tag==='img'));
 assert.ok(all(cells[2]).some(n=>n.textContent==='Terminer la suppression'));
 const remove=all(cells[0]).find(n=>n.textContent==='Retirer l’envoi');await remove.onclick();assert.deepEqual(removals,[]);
 approved=true;await remove.onclick();assert.deepEqual(removals,['pending']);assert.equal(refreshes,1);assert.match(confirmations[0],/envoi incomplet/);
 assert.ok(all(cells[1]).some(n=>n.textContent==='Supprimer'));
});
