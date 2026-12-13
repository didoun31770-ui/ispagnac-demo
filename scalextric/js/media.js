import {failed} from './unavailable.js'
// Le nom du fichier est un indice de cohérence et ne garantit pas la livrée.
function differs(ref,href){
 const file=decodeURIComponent(new URL(href).pathname.split('/').pop()).toLowerCase()
 const expected=ref.toLowerCase().replace(/[^a-z0-9]/g,'')
 const normalized=file.replace(/c[ ._-]+(?=\d)/g,'c').replace(/(\d)[ _-]+(?=a[._-])/g,'$1')
 return !new RegExp(expected+'(?![0-9])').test(normalized)
}
export const sources={
 'www.scalextricguide.com':'Scalextric Collector Guide',
 'slot32.de':'Slot32',
 'www.slotcar-boutique.com':'Slot Car Boutique',
 'upload.wikimedia.org':'Wikimedia Commons'
}
export function media(c){
 const unique=new Map()
 for(const m of c.images){
  const key=m.imageUrl||m.source
  if(!key?.startsWith('https://')||unique.has(key))continue
  const host=new URL(key).hostname
  const page=m.kind==='catalogue'
  const type=m.imageUrl?(page?'Catalogue':m.kind==='photo'?'Photo':'Illustration'):'Fiche source'
  const order=!m.imageUrl?4:page?3:m.path?0:m.kind==='photo'?1:2
  const mismatch=!!m.imageUrl&&!page&&!m.path&&differs(c.ref,key)
  unique.set(key,{...m,host,type,order,href:key,mismatch,failed:failed.has(key)})
 }
 return [...unique.values()].sort((a,b)=>a.order-b.order)
}

// Every entitlement applies to one exact hostname. Full-page scans stay external.
export function prepare(cars){
 const variants=new Map()
 for(const c of cars){
  c.visuals=media(c)
  for(const m of c.visuals){
   if(!m.imageUrl)continue
   if(!variants.has(m.href))variants.set(m.href,new Set())
   variants.get(m.href).add(c.variantId)
  }
 }
 for(const c of cars){
  for(const m of c.visuals)m.shared=variants.get(m.href)?.size>1
  const score=m=>m.failed?8:m.mismatch?6:m.order
  c.visuals.sort((a,b)=>score(a)-score(b))
 }
}
export function candidates(c,personal,local,grants){
 const choices=[]
 if(personal)choices.push({src:personal,label:'Photo personnelle'})
 if(local)choices.push({src:local,label:'Photo du catalogue'})
 for(const m of c.visuals){
  if(m.failed||m.mismatch||!m.imageUrl||m.kind==='catalogue'||!Object.hasOwn(sources,m.host))continue
  if(!m.path&&!grants.has(m.host))continue
  // Only the three explicitly licensed Commons originals may substitute a local image.
  if(m.path&&m.host!=='upload.wikimedia.org')continue
  if(m.host==='upload.wikimedia.org'&&!m.path)continue
  const label=m.shared?'Visuel partagé':m.kind==='photo'?'Livrée à vérifier':'Illustration d’époque'
  choices.push({src:m.href,label:label+' · '+sources[m.host],remote:true})
 }
 return choices
}
export function mediaFilter(c,personal,filter){
 switch(filter){
 case 'check':return c.visuals.some(m=>m.failed||m.mismatch||m.shared)
 case 'photo':return c.visuals.some(m=>m.imageUrl&&m.kind==='photo')
 case 'art':return c.visuals.some(m=>m.type==='Illustration')
 case 'page':return c.visuals.some(m=>m.imageUrl&&m.type==='Catalogue')
 case 'source':return c.visuals.length>0&&!c.visuals.some(m=>m.imageUrl)
 case 'none':return !c.visuals.length
 case 'local':return !!(personal||c.image)
 case 'direct':return c.visuals.some(m=>m.imageUrl)
 default:return true
 }
}
