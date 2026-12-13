const rad=Math.PI/180
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const usable=t=>t?.autoAssembly || (t?.geometryStatus==='estimated'&&t.connectors.length===2&&t.lanePaths.length===2)
export function world({x,y,a},[u,v]){
 const c=Math.cos(a*rad),s=Math.sin(a*rad)
 return [x+c*u-s*v,y+s*u+c*v]
}
function port(p,c,i,k){
 return {i,k,type:c.type,xy:world(p,c.positionMm),yaw:p.a+c.outwardYawDeg,
 lanes:c.lanePorts.map(l=>world(p,l.positionMm))}
}
export function ports(p,t,i=0){return t.connectors.map((c,k)=>port(p,c,i,k))}
export function align(t,target,k){
 const c=t.connectors[k],a=(target.yaw+180-c.outwardYawDeg)%360
 const [x,y]=world({x:0,y:0,a},c.positionMm)
 if(c.type!==target.type) throw Error('Raccord incompatible. Intercaler C8222 entre Sport et Classic, ou inverser le sens.')
 return {id:t.id,x:target.xy[0]-x,y:target.xy[1]-y,a}
}
export function snap(p,t,free,radius){
 let best=p
 for(const c of ports(p,t))for(const f of free){
  const d=dist(c.xy,f.xy)
  if(d<radius&&c.type===f.type&&Math.cos((c.yaw-f.yaw)*rad)<-.707){best=align(t,f,c.k);radius=d}
 }
 return best
}
function line(s){
 if(s.type==='line')return [s.start,s.end]
 const n=Math.ceil(Math.abs(s.sweepDeg)/2)
 return Array.from({length:n+1},(_,i)=>{
 const a=(s.startDeg+s.sweepDeg*i/n)*rad
 return [s.center[0]+s.radiusMm*Math.cos(a),s.center[1]+s.radiusMm*Math.sin(a)]})
}
export function shape(p,t){
 const edges=t.outline.map(s=>line(s).map(q=>world(p,q)))
 const polygon=edges.flat(),lanes=t.lanePaths.map(l=>l.segments.flatMap(s=>line(s).map(q=>world(p,q))))
 const parts=[]
 const u=edges[1],v=edges[3].slice().reverse()
 for(let j=1;j<u.length;j++)parts.push([u[j-1],u[j],v[j],v[j-1]])
 return {polygon,lanes,parts,box:bounds(polygon)}
}
function bounds(points){
 const x=points.map(p=>p[0]),y=points.map(p=>p[1])
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
}
function intersects(a,b){
 for(const poly of [a,b])for(let i=0;i<4;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%4]
  const project=([X,Y])=>((u-x)*Y-(v-y)*X)/Math.hypot(u-x,v-y)
  const A=a.map(project),B=b.map(project)
  if(Math.min(Math.max(...A),Math.max(...B))-Math.max(Math.min(...A),Math.min(...B))<=.15)return false
 }
 return true
}
export function analyze(board,db){
 const {pieces,w,h}=board,shapes=[],ends=[],bad=new Set(),outside=[],bom={},links=new Map()
 let estimated=false,errors=0
 pieces.forEach((p,i)=>{
  const t=db.get(p.id),s=shape(p,t)
  estimated ||= !t.autoAssembly
  bom[t.ref]=(bom[t.ref]||0)+1
  const [x,y,X,Y]=s.box
  if(x<-.01||y<-.01||X>w+.01||Y>h+.01)outside.push(i)
  shapes.forEach(({box:[l,b,r,u],parts},j)=>{
   if(X>l&&Y>b&&x<r&&y<u&&parts.some(a=>s.parts.some(e=>intersects(a,e)))){bad.add(i);bad.add(j)}
  })
  shapes.push(s);ends.push(...ports(p,t,i))
 })
 for(let i=0;i<ends.length;i++)for(let j=i+1;j<ends.length;j++){
  const a=ends[i],b=ends[j],d=dist(a.xy,b.xy)
  if(a.i===b.i||d>10)continue
  const swap=dist(a.lanes[0],b.lanes[0])>.01?1:0
  if(d>.01||a.type!==b.type||Math.cos((a.yaw-b.yaw)*rad)>-Math.cos(.001*rad)||
     links.has(i)||links.has(j)||a.lanes.some((q,k)=>dist(q,b.lanes[k^swap])>.01)){errors++;continue}
  links.set(i,[j,swap]);links.set(j,[i,swap])
 }
 const free=ends.filter((_,i)=>!links.has(i)),seen=new Set(),lengths=[0,0]
 let components=0,loops=0
 // Parcourir chaque chaîne depuis une extrémité libre, puis les cycles isolés.
 for(const start of [...ends.keys()].sort((a,b)=>Number(links.has(a))-Number(links.has(b)))){
  if(seen.has(start>>1))continue
  components++
  let e=start,flip=0
  while(!seen.has(e>>1)){
   seen.add(e>>1)
   const t=db.get(pieces[e>>1].id)
   for(let k=0;k<2;k++)lengths[k]+=t.laneLengthsMm[k^flip]
   const pair=links.get(e^1)
   if(!pair)break
   e=pair[0];flip^=pair[1]
   if(e===start&&!flip)loops++
  }
 }
 const box=shapes.length?bounds(shapes.flatMap(({box:[x,y,X,Y]})=>[[x,y],[X,Y]])):[0,0,0,0]
 return {shapes,free,bad,outside,errors,components,box,lengths,bom,estimated,
 closed:components===1&&loops===1&&!free.length&&!errors&&!bad.size}
}
