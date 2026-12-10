import assert from "node:assert/strict";
import {filterRecords,favoritesStore} from "./core.mjs";
const records=[
{id:"a",label:"Église ancienne",categories:["lieux"],location:{distanceKm:5}},
{id:"b",label:"Marché local",categories:["evenements"],location:{distanceKm:10},periods:[{start:"2026-12-19",end:"2026-12-20"}]},
{id:"c",label:"Restaurant",categories:["restaurants"],location:{distanceKm:25}}
];
const ids = opts => filterRecords(records,opts).map(r=>r.id);
assert.deepEqual(ids({query:"eglise"}),["a"]);
assert.deepEqual(ids({radius:5}),["a"]);
assert.deepEqual(ids({category:"restaurants"}),["c"]);
assert.deepEqual(ids({from:"2026-12-20",to:"2026-12-21"}),["b"]);
assert.deepEqual(ids({from:"2026-12-21"}),[]);
assert.deepEqual(ids({from:"2026-12-21",to:"2026-12-19"}),[]);
const memory=new Map();
const storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
const store=favoritesStore(storage,"ispagnac");
store.toggle("a");
assert.deepEqual(ids({favoritesOnly:true,favorites:favoritesStore(storage,"ispagnac").read()}),["a"]);
assert.equal(favoritesStore(storage,"savignac").read().size,0);
store.toggle("a");
assert.equal(store.read().size,0);
console.log("Tourism core: all 9 assertions passed");
