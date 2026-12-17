import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('css/message-box.css'),index=read('index.html'),sw=read('sw.js');
test('shared themed states, distinct motion and reduced motion',()=>{
 assert.match(css,/\.portal-message-box \[data-state=working\]/);
 for(const name of ['main','surface','ink','soft','border','on-main'])assert.ok(css.includes('var(--'+name+')'));
 for(const name of ['recipe-photo-upload','guestbook-compose','issue-dialog','family-album-message','expense-dialog','family-support-dialog'])assert.ok(css.includes('.'+name+' [data-state=working]'));
 for(const name of ['msg-insert','msg-steam','msg-write','msg-beacon','msg-coin','msg-confirm'])assert.ok(css.includes('@keyframes '+name));
 assert.match(css,/\.issue-dialog \[data-state=working\],\.family-support-dialog \[data-state=working\]\{[^}]*beacon\.svg[^}]*beaconrays\.svg[^}]*msg-beacon/);
 assert.match(css,/prefers-reduced-motion:reduce[\s\S]+animation:none/);
 assert.equal([...read('css/style.css').matchAll(/:root\[data-palette="([0-7])"\]/g)].map(x=>x[1]).filter((v,i,a)=>a.indexOf(v)===i).length,8);
});
test('all animation artwork is relative, separate, parseable and precached',()=>{
 const links=[...css.matchAll(/url\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(links.length>=12);
 for(const path of new Set(links)){assert.match(path,/^\.\.\/images\/animations\/[a-z]+\.svg$/);const local=path.slice(3);assert.ok(existsSync(local),local);assert.match(read(local),/^<svg[\s\S]+<\/svg>\s*$/);assert.ok(sw.includes("'./"+local+"'"),local);assert.doesNotMatch(read(local),/data:|base64,/i)}
 assert.ok(index.includes('css/message-box.css?v=2'));assert.ok(sw.includes('./css/message-box.css?v=2'));
 assert.ok(index.lastIndexOf('css/message-box.css')>index.lastIndexOf('css/recipe-photos.css'));
 assert.doesNotMatch(css,/data:|base64,/i);
});
test('real asynchronous states still drive the presentation',()=>{
 for(const file of ['family-documents','family-issues','family-guestbook','recipe-photos','family-expenses','family-support','family-albums','issue-dialog']){
  assert.match(read('js/'+file+'.js'),/['"]working['"]/);
 }
 assert.match(read('js/family-expenses.js'),/lock\(true\);busy=true;error.dataset.state='working'/);
 assert.match(read('js/family-expenses.js'),/transfer\?\.failures.length\?'warning':'success'/);
 assert.match(read('js/family-albums.js'),/m.body.dataset.state=working\?"working":outcome/);
 assert.match(read('js/family-albums.js'),/m.bar.hidden=!working/);
 assert.match(read('js/help.js'),/\["success","warning","error"\].includes\(options.state\)/);
 assert.match(read('js/family-documents.js'),/await api.upload\(meta,prepared\)[\s\S]+state:'success'/);
});
