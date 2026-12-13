import {mediaFilter,prepare} from './media.js'
export const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
const categories=[['Endurance',/le mans|endurance|lmp\d|wec/i],['GT',/\bgt[123er]?\b|\bgtr\b/i],['Formule 1',/formula 1|formule 1|\bf1\b/i],['Rallye',/rally|wrc/i],['Tourisme',/touring|btcc|wtcc|tourisme/i],['Route',/road car|street car|voiture de route/i],['NASCAR',/nascar/i]]
export function index(cars){
 const result=cars.map(c=>({...c,cat:categories.find(([,r])=>r.test(c.model+' '+(c.series||'')))?.[0],
 decade:c.year?Math.floor(c.year/10)*10:null,
 text:norm([c.ref,c.model,c.brand,c.color,c.series,c.raceNumber,c.description,c.year,c.years,c.livery,c.technology,c.variantId].join(' '))}))
 prepare(result)
 return result
}
export function search(cars,flags,f){
 const terms=norm(f.q).split(/\s+/),ref=norm(f.ref).replaceAll('.','')
 const out=cars.filter(c=>mediaFilter(c,flags[c.variantId]?.photos?.length,f.media)&&(!f.state||flags[c.variantId]?.[f.state])&&terms.every(w=>c.text.includes(w))&&norm(c.ref).replaceAll('.','').includes(ref)&&
 (!f.min||c.year>=+f.min)&&(!f.max||(c.year&&c.year<=+f.max))&&
 ['brand','year','decade','cat','technology','series','color','mechanical','electric'].every(k=>!f[k]||String(c[k]??'?')===f[k]||(k==='technology'&&f[k]==='Analogique'&&c[k]?.startsWith('Analogique'))))
 const key=f.sort
 if(key==='year'||key==='recent')out.sort((a,b)=>a.year&&b.year?(a.year-b.year)*(key==='year'?1:-1):!!b.year-!!a.year)
 else if(key){const cmp=new Intl.Collator('fr',{numeric:true}).compare;out.sort((a,b)=>cmp(a[key]||'￿',b[key]||'￿'))}
 else {
  const rank=c=>{
   if(flags[c.variantId]?.photos?.length)return 4
   if(c.image)return c.ref==='C3021W'?3:c.ref==='C.52'?2:1
   return c.visuals.some(m=>!m.failed&&!m.mismatch&&m.imageUrl&&m.kind!=='catalogue'&&f.grants?.has(m.host)) ? 0.5 : 0
  }
  out.sort((a,b)=>rank(b)-rank(a))
 }
 return out
}
