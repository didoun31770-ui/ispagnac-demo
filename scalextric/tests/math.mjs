import assert from 'node:assert/strict'
import fs from 'node:fs'
import {align,ports,snap,analyze,usable} from '../js/geometry.js'
import {migrate,keys,empty} from '../js/storage.js'
import {index,search} from '../js/catalog.js'
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/scalextric-'+n+'.json',import.meta.url)))
const cars=index(read('catalogue')),db=new Map(read('tracks').items.map(t=>[t.id,t]))
assert.equal(cars.length,1765);assert.equal(new Set(cars.map(c=>c.variantId)).size,1765)
assert.equal(db.size,216)
const start=performance.now()
for(let i=0;i<100;i++){
 const a=search(cars,{},{brand:'Ferrari',q:'ferrari',decade:'1950',year:'1957',sort:'year'})
 assert(a.some(c=>c.ref==='C.52'))
}
console.log('100 recherches combinées (ms)',Math.round(performance.now()-start))
for(const key of ['year','recent','model','brand','ref']){
 const a=search(cars,{},{sort:key});assert.equal(a.length,1765)
 if(['year','recent'].includes(key))assert.equal(a.at(-1).year,null)
}
const m=migrate({[keys[0]]:{'C.52':'owned',[cars.find(c=>cars.filter(d=>d.ref===c.ref).length>1).ref]:'wanted'},[keys[1]]:{'c52-catalogue':{fav:true}},[keys[2]]:{pieces:[]},[keys[3]]:[{board:{}}]},cars,empty())
assert.equal(m.count,1);assert.equal(m.issues.length,1);assert.equal(m.plans,2);assert(m.next.cars['c52-catalogue'].fav)
function chain(ids,reverse=0,type='sport'){
 let f={type,yaw:0,xy:[1500,1500]}
 return ids.map(id=>{const t=db.get(id),p=align(t,f,reverse);f=ports(p,t)[1-reverse];return p})
}
const check=pieces=>analyze({w:4000,h:3000,pieces},db)
const curve='sport-c8206',straight='sport-c8205'
for(const t of db.values())if(usable(t)){
 const r=check([{id:t.id,x:500,y:500,a:0}])
 assert.equal(r.free.length,2);assert(r.shapes[0].polygon.every(q=>q.every(Number.isFinite)))
 if(t.angleDeg)for(const k of [0,1]){
 const ring=check(chain(Array(360/t.angleDeg).fill(t.id),k,t.connectors[0].type))
 assert(ring.closed,t.id+JSON.stringify([...ring.bad]));assert(Math.abs(ring.lengths[0]-ring.lengths[1])>1)
 }
}
const loop=chain(Array(8).fill(curve)),r=check(loop)
assert(Math.abs(r.lengths[0]-Math.PI*506)<.001);assert(Math.abs(r.lengths[1]-Math.PI*662)<.001)
assert(!check([...loop,...loop.map(p=>({...p,x:p.x+1000}))]).closed)
assert.equal(check([...loop,...loop]).bad.size,16)
assert.equal(check(loop.slice(1)).free.length,2)
const oval=check(chain(Array(2).fill([straight,straight,curve,curve,curve,curve]).flat()))
assert(oval.closed);assert.equal(oval.bom.C8205,4);assert(Math.abs(oval.lengths[0]-r.lengths[0]-1400)<.001)
assert.throws(()=>chain([straight,'classic-c160']))
assert.equal(check(chain(['classic-c160','sport-c8222',straight],0,'classic')).components,1)
const [a,b]=chain([straight,straight])
assert.deepEqual(snap({...b,x:b.x+40},db.get(straight),check([a]).free,100),b)
assert.equal(check([a,{...b,x:b.x+1}]).errors,1)
assert.equal(check([a,{...b,x:b.x-50}]).bad.size,2)
console.log('OK · catalogue, migration, assemblages, longueurs, collisions et cycles')
