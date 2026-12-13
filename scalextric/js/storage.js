export const empty=()=>({format:'atelier-v1',cars:{},boards:[],archive:{}})
export async function localStore(uid){
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open('scalextric.atelier.v1',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('profiles')
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
 })
 let rev=0
 return {
 load:()=>new Promise((ok,no)=>{
 const r=db.transaction('profiles').objectStore('profiles').get(uid)
 r.onsuccess=()=>{rev=r.result?.rev||0;ok(r.result?.value||empty())};r.onerror=()=>no(r.error)
 }),
 save:value=>new Promise((ok,no)=>{
 const t=db.transaction('profiles','readwrite'),s=t.objectStore('profiles'),r=s.get(uid)
 r.onsuccess=()=>{if((r.result?.rev||0)!==rev)return t.abort()
 s.put({value,rev:rev+1},uid)}
 t.oncomplete=()=>{rev++;ok()};t.onabort=()=>no(Error('Conflit ou espace insuffisant. Exportez puis rechargez.'))
 }),close:()=>db.close()}
}
export const keys=['collection-v1','personal-v2','board-v1','library-v1'].map(k=>'ispagnac-slot-'+k)
export function migrate(raw,cars,current){
 const next=structuredClone(current),issues=[],choices=new Map()
 const [old,personal,board,library]=keys.map(k=>raw[k])
 const norm=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
 for(const [key,value] of [...Object.entries(old||{}),...Object.entries(personal||{})]){
  const exact=cars.find(c=>c.variantId===key)
  const hits=exact?[exact]:cars.filter(c=>norm(c.ref)===norm(key))
  if(hits.length!==1){issues.push(key+' · '+hits.length+' correspondance(s)');continue}
  const id=hits[0].variantId
  if(current.cars[id]){issues.push(key+' · déjà renseignée');continue}
  if(!['owned','wanted'].includes(value)&&(!value||typeof value!=='object'))continue
  choices.set(id,{owned:value==='owned'||value.owned===true,wanted:value==='wanted'||value.wanted===true,fav:value.fav===true})
 }
 Object.assign(next.cars,Object.fromEntries(choices))
 next.archive={raw,issues}
 return {next,issues,count:choices.size,plans:(board?1:0)+(library?.length||0)}
}
export function validBoard(b,db,usable){
 return b&&typeof b.name==='string'&&typeof b.id==='string'&&[b.created,b.modified].every(v=>typeof v==='string'&&Number.isFinite(Date.parse(v)))&&
 [b.w,b.h,b.grid].every(v=>Number.isFinite(v)&&v>=10&&v<=30000)&&Array.isArray(b.pieces)&&b.pieces.length<=1000&&
 b.pieces.every(p=>p&&usable(db.get(p.id))&&[p.x,p.y,p.a].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))
}
