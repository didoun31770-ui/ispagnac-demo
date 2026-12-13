import fs from 'node:fs'
import assert from 'node:assert/strict'
import {index,search} from '../js/catalog.js'
import {failed} from '../js/unavailable.js'
import {candidates,sources,media} from '../js/media.js'
const cars=index(JSON.parse(fs.readFileSync(new URL('../data/scalextric-catalogue.json',import.meta.url))))
const all=new Set(Object.keys(sources)),none=new Set()
const tally=rows=>[rows.length,new Set(rows.map(c=>c.ref)).size]
const table={}
for(const media of ['direct','photo','art','page','source','none','local']){
 const rows=search(cars,{},{media})
 table[media]=tally(rows)
}
assert.deepEqual(table.direct,[1396,1214])
assert.deepEqual(table.local,[5,5])
assert.equal(table.source[0],353)
assert.equal(table.none[0],16)
assert.equal(new Set(cars.flatMap(c=>c.visuals.map(m=>m.imageUrl).filter(Boolean))).size,2034)
const enabled=cars.filter(c=>candidates(c,null,null,all).length)
const allUrls=new Set(cars.map(c=>media(c)[0]?.imageUrl).filter(Boolean))
assert.equal(allUrls.size,1336)
assert.equal(cars.flatMap(c=>c.visuals).filter(m=>m.mismatch).length,49)
assert.equal(cars.filter(c=>c.visuals.some(m=>m.mismatch)).length,48)
assert(cars.find(c=>c.ref==='C2080').visuals.some(m=>m.mismatch))
assert(!enabled.some(c=>c.ref==='C2080'))
assert(enabled.some(c=>c.ref==='C3825A'))
for(const href of failed)assert(allUrls.has(href))
const loaded=rows=>rows.filter(c=>c.visuals.some(m=>m.imageUrl&&allUrls.has(m.href)&&!failed.has(m.href)))
const aligned=enabled.filter(c=>candidates(c,null,null,all).some(i=>allUrls.has(i.src)))
const offered=cars.filter(c=>c.visuals[0]?.imageUrl&&!c.visuals[0].failed&&!c.visuals[0].mismatch)
console.log('Liens principaux',allUrls.size,'Échecs enregistrés',failed.size,'Couverture documentaire',tally(loaded(cars)),'Candidats',tally(enabled),'Candidats parmi les URL principales',tally(aligned),'Accès direct',tally(offered))
assert.equal(cars.filter(c=>candidates(c,null,null,none).length).length,5)
for(const c of cars){
 const chain=candidates(c,'personal','local',all)
 assert.equal(chain[0].src,'personal')
 assert.equal(chain[1].src,'local')
 for(const item of chain.slice(2)){
  const source=c.images.find(i=>i.imageUrl===item.src)
  assert(!c.visuals.find(m=>m.href===item.src).mismatch&&!failed.has(item.src))
  assert(source&&source.kind!=='catalogue'&&item.src.startsWith('https://'))
 }
 assert.equal(new Set(chain.map(x=>x.src)).size,chain.length)
}
const urlIndex=new Map()
for(const c of cars)for(const m of c.visuals)if(m.imageUrl){
 if(!urlIndex.has(m.href))urlIndex.set(m.href,[])
 urlIndex.get(m.href).push(c.variantId)
}
for(const c of cars)for(const m of c.visuals)if(m.imageUrl)assert.equal(m.shared,urlIndex.get(m.href).length>1)
console.log('Photos · tests réussis',table,'· images partagées',Array.from(urlIndex.values()).filter(v=>v.length>1).length)
const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"'
const rows=cars.map(c=>{
 const m=c.visuals[0],primary=media(c)[0]
 const fallback=m?.mismatch||m?.failed
 return [c.variantId,c.ref,c.model,fallback?'Fiche source':m?.type||'Sans lien',m?.host,fallback?m.source:m?.href,m?.source,m?.match,m?.license,m?.shared?'Oui':'',c.visuals.filter(v=>v.imageUrl).length,
  primary?.imageUrl,primary?.imageUrl?(failed.has(primary.href)?'Échec':['upload.wikimedia.org','www.slotcar-boutique.com','slotracer.online'].includes(primary.host)?'Chargé':'Non confirmé individuellement'):'Sans test',c.visuals.filter(v=>v.mismatch).map(v=>v.href).join(' | '),enabled.includes(c)?(c.image?'Locale':'Selon autorisation'):'Lien seul ou absent']
})
const csv=['Variante;Référence;Modèle;Type;Domaine;Lien principal;Page source;Correspondance;Licence;Image partagée;Nombre de liens directs;URL principale du relevé;Résultat réseau du 13-12-2026;Références à vérifier;Vignette',...rows.map(row=>row.map(quote).join(';'))]
if(process.argv.includes('--export'))fs.writeFileSync(new URL('../documentation/INDEX-VISUELS.csv',import.meta.url),'\ufeff'+csv.join('\r\n'))
