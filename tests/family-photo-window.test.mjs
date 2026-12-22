import assert from "node:assert/strict";
import {createPhotoWindow,albumCover} from "../js/family-photo-window.mjs";
const photos=Array.from({length:10},(_,i)=>({id:String(i)}));
const tick=()=>new Promise(r=>setImmediate(r));
let calls=[],pending=[],active=0,peak=0;
const cache=createPhotoWindow(p=>{calls.push(p.id);peak=Math.max(peak,++active);return new Promise(resolve=>pending.push(()=>{active--;resolve(new Blob([p.id]));}));});
cache.window(photos.slice(0,4));const first=cache.get(photos[0]);await tick();pending.shift()();await first;
const pre1=cache.get(photos[1],1),pre2=cache.get(photos[2],1);await tick();assert.equal(peak,2);const next=cache.get(photos[1]);assert.equal(next,pre1);while(pending.length)pending.shift()();await Promise.all([pre1,pre2]);await tick();
await cache.get(photos[0]);await cache.get(photos[1]);assert.deepEqual(calls,["0","1","2"]);
cache.window(photos.slice(3,7));const p=cache.get(photos[4]);await tick();cache.close();await assert.rejects(p,{name:"AbortError"});pending.shift()();await tick();await assert.rejects(cache.get(photos[4]),{name:"AbortError"});
assert.equal(albumCover({coverPhotoId:"2"},photos),photos[2]);assert.equal(albumCover({coverPhotoId:"missing"},photos),photos[0]);assert.equal(albumCover({},[]),undefined);
console.log("Cache privé : 3 requêtes pour 5 consultations, 2 simultanées maximum ; fermeture et repli couverture OK.");


const albumPhotos=Array.from({length:5},(_,i)=>({id:String(i),album:"same",size:20}));
const batches=[],singles=[];
const grouped=createPhotoWindow(async p=>{singles.push(p.id);return new Blob([p.id]);},{readBatch:async ps=>{batches.push(ps.map(p=>p.id));return ps.map(p=>new Blob([p.id]));}});
grouped.window(albumPhotos);
await grouped.get(albumPhotos[0]);
await Promise.all([grouped.get(albumPhotos[1],1),grouped.get(albumPhotos[2],1)]);
assert.deepEqual(singles,["0"]);assert.deepEqual(batches,[["1","2"]]);
assert.equal(await (await grouped.get(albumPhotos[1])).text(),"1");
grouped.close();
console.log("Lecture visible individuelle, deux voisins préchargés en un lot, réutilisation mémoire.");
