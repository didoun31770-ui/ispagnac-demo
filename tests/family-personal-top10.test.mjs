import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as topCore from '../js/family-top10-core.mjs';
const source=fs.readFileSync(new URL('../prototype-tourisme-v92/app.js',import.meta.url),'utf8');
class Node{constructor(tag,text){this.tag=tag;this.textContent=text;this.children=[];this.isConnected=true;}append(...n){this.children.push(...n)}setAttribute(k,v){this[k]=v}remove(){}}
const record={id:'p',label:'Lieu A',taxonomy:{groups:['lieux']},detail:'fiche.json'},entries=[{id:'a',ownerUid:'u',placeId:'p'},{id:'b',ownerUid:'u',placeId:'q'},{id:'c',ownerUid:'v',placeId:'r'},{id:'d',ownerUid:'u',placeId:'q'}];
const opened=[],observed=[],loaded=[],editor={open:true},ctx={topReady:true,topCore,topRankings:[{uid:'u',keys:['b','c','d','a','deleted']}],sharedEntries:entries,topEditor:editor,el:(tag,text)=>new Node(tag,text),pictogram:()=>new Node('img',''),groupOf:()=> 'lieux',resolveTopRecord:async r=>r,loadPhotoInto:async(photo,r)=>loaded.push(r.id),detail:(r,from)=>opened.push([r.id,from])};
vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function personalRanks'),source.indexOf('function personalRankingActive'))+source.slice(source.indexOf('function top10PlaceButton'),source.indexOf('function openMyTop10')),ctx);
assert.equal(JSON.stringify([...ctx.personalRanks('u')]),JSON.stringify([['q',1],['p',2]]));assert.equal(ctx.personalRanks('v').size,0);
const b=ctx.top10PlaceButton({placeId:'p',snapshot:{label:'Lieu A'}},2,{observe:x=>observed.push(x)},new Map([['p',record]]));
assert.equal(b.children[1].textContent,'2. Lieu A');assert.equal(b.children[0].children[0].tag,'img');assert.equal(observed.length,1);await observed[0].loadPhoto();assert.deepEqual(loaded,['p']);await b.onclick();assert.deepEqual(opened,[['p','top10']]);editor.open=false;await b.onclick();assert.equal(opened.length,1);
assert.match(source,/personal\?sharedRecords\(\)/);assert.match(source,/personal\?familySelection\(sourceRows\)/);assert.match(source,/key=ranks.size\|\|zoom>=17\?r.id/);assert.match(source,/personal-rank-pin/);assert.match(source,/personal-rank-badge/);assert.match(source,/openedFrom!=="top10"\)mountFavoriteDetail/);
console.log('Top 10 individuel : ordre validé, isolation des favoris, miniature à la demande, fiche consultable, marqueurs et badges.');
