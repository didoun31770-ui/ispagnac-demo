import {candidates,sources} from './media.js'
import {url,esc,btn,options,download,link} from './ui.js'
import {localStore,keys,migrate,validBoard,empty} from './storage.js'
import {index,search} from './catalog.js'
import {usable} from './geometry.js'
import {circuits} from './circuits.js?v=146'
const read=async n=>{const r=await fetch(url('data/scalextric-'+n+'.json'));if(!r.ok)throw Error(n);return r.json()}
const labels={owned:'Je possède',wanted:'Je recherche',fav:'Favori'}
const glyph={owned:'✓',wanted:'◎',fav:'♥'}
const tabs=['Catalogue','Mes envies','Mes circuits','Ma collection']
const placeholder=url('images/icones/auto.svg')
const fields={quantity:'Quantité',condition:'État général',mechanics:'Fonctionnement mécanique',box:'Boîte d’origine',date:'Acquisition',price:'Prix (€)',notes:'Notes personnelles'}
const types={quantity:'number',price:'number',date:'date'}
async function encode(file){
 const im=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,1200/Math.max(im.width,im.height))
 c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))
 return blob
}
export async function mount(host,opt={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const [catalog,tracks,store]=await Promise.all([read('catalogue'),read('tracks'),opt.storage||localStore(opt.user?.uid||'local')])
 const cars=index(catalog),byId=new Map(cars.map(c=>[c.variantId,c])),db=new Map(tracks.items.map(t=>[t.id,t]))
 const abort=new AbortController(),signal=abort.signal,$=q=>root.querySelector(q)
 let state=await store.load()||empty(),queue=Promise.resolve(),timer
 const write=opt.permissions?.write??!!opt.standalone
 const family=opt.permissions?.wantedOnly===true
 const editable=write&&!family
 const allowed=k=>editable||k==='wanted'&&opt.permissions?.writeWanted===true
 const photos=new Map()
 const prefKey='scalextric.fields.v1.'+(opt.user?.uid||'local');let prefs={date:false,price:false};try{prefs={...prefs,...JSON.parse(localStorage.getItem(prefKey)||'{}')}}catch{}
 let detailScroll=0;function preferences(){modal('Préférences des fiches',Object.entries(fields).map(([k,l])=>`<label class="field-pref"><input type="checkbox" data-pref="${k}" ${prefs[k]!==false?'checked':''}> ${l}</label>`).join('')+btn('savePrefs','Enregistrer','primary'),a=>{if(a==='savePrefs'){body.querySelectorAll('[data-pref]').forEach(e=>prefs[e.dataset.pref]=e.checked);localStorage.setItem(prefKey,JSON.stringify(prefs));back()}})}
 async function exportProfile(name,v){
  const copy=structuredClone(v)
  for(const f of Object.values(copy.cars))if(f.photos)f.photos=await Promise.all(f.photos.map(async p=>p instanceof Blob?[...new Uint8Array(await p.arrayBuffer())]:p))
  download(name,copy)
 }
 function photoUrl(bytes){
  if(!photos.has(bytes))photos.set(bytes,URL.createObjectURL(bytes instanceof Blob?bytes:new Blob([new Uint8Array(bytes)],{type:'image/jpeg'})))
  return photos.get(bytes)
 }
 const preference='scalextric.apercus.v2.'+(opt.user?.uid||'local')
 const configurable=(!!opt.standalone||!!opt.integrated)&&editable
 const domains=Object.keys(sources).filter(k=>k!=='upload.wikimedia.org')
 const grants=new Set(configurable?domains:domains.filter(h=>opt.authorizedPhotoHosts?.includes(h)))
 if(configurable)try{
  const saved=JSON.parse(localStorage.getItem(preference)||'null')
  if(Array.isArray(saved)){
   grants.clear()
   for(const h of domains)if(saved.includes(h))grants.add(h)
  }
 }catch{}
 const unavailable=new Set()
 window.addEventListener('online',()=>{
  if(unavailable.size){
   unavailable.clear()
   if(!track&&!dialog.open)results()
  }
 },{signal})
 function choices(c){
  const first=state.cars[c.variantId]?.photos?.[0]
  return candidates(c,first?photoUrl(first):null,c.image?url(c.image):null,grants)
 }
 function figure(c,full=false){
  const items=choices(c)
  const pos=items.findIndex(i=>!unavailable.has(i.src))
  const item=items[pos]
  const label=item?.remote?(full?item.label:opt.integrated?'':item.label.split(' · ')[0]):!item?(items.length?'Image indisponible':c.visuals.length?'Visuel externe':'Sans visuel'):''
  return `<span class="${full?'hero':'picture'}"><img data-model="${esc(c.variantId)}" data-index="${pos}" referrerpolicy="no-referrer" decoding="async" loading="${full?'eager':'lazy'}" alt="${esc(item?c.ref:'Visuel indisponible')}" src="${esc(item?.src||placeholder)}"><small ${label?'':'hidden'}>${esc(label)}</small></span>`
 }
 function fail(img){
  if(img.src===placeholder)return
  const c=byId.get(img.dataset.model)
  if(!c){img.src=placeholder;return}
  const items=choices(c),current=+img.dataset.index
  if(items[current]?.remote){
   unavailable.add(img.src)
   const anchor=img.closest('article')?.querySelector('.visualLink')
   if(anchor&&anchor.href===img.src)anchor.outerHTML=quick(c)
  }
  const pos=items.findIndex((i,k)=>k>current&&!unavailable.has(i.src))
  const item=items[pos],badge=img.nextElementSibling
  badge.textContent=item?.label||'Image indisponible'
  badge.hidden=!!(opt.integrated&&item&&img.closest('.picture'))
  img.dataset.index=pos
  img.src=item?.src||placeholder
 }
 function destination(m){
  if(m.imageUrl&&(m.failed||m.mismatch||unavailable.has(m.href)))return {href:m.source,type:'Fiche source'}
  return m
 }
 function note(m){
  if(m.failed)return 'Lien indisponible lors du contrôle. '
  if(m.mismatch)return 'Référence différente ou incomplète dans le nom du fichier. '
  return m.shared?'Image associée à plusieurs variantes. ':''
 }
 function quick(c){
  const m=c.visuals.find(x=>!unavailable.has(x.href))||c.visuals[0]
  if(!m)return ''
  const target=destination(m)
  return `<a class="visualLink" target="_blank" rel="noopener noreferrer" href="${esc(target.href)}" title="${esc(note(m)+m.host+' · '+m.match)}" aria-label="${esc(target.type+' · '+c.ref+' · '+m.host)}">${target.type}</a>`
 }
 function photoSettings(){
  const rules={
   'slot32.de':'Autorisation écrite requise. Livrées à vérifier.',
   'www.slotcar-boutique.com':'Autorisation écrite à vérifier.',
   'www.scalextricguide.com':'Autorisation à vérifier. Certaines illustrations sont recolorisées.'
  }
  modal('Photos en ligne · v1.0.2',`<p>Touchez Photo, Illustration ou Catalogue pour ouvrir le visuel chez son éditeur. Les planches de catalogue restent accessibles par lien.</p>
  <p>Les vignettes se chargent automatiquement pour votre consultation personnelle. Décochez une source pour arrêter son chargement. Ce réglage ne donne aucun droit de réutilisation.</p>
  ${domains.map(h=>`<label class="domain"><input type="checkbox" value="${h}" ${grants.has(h)?'checked':''}><span>${sources[h]}<small>${rules[h]}</small></span></label>`).join('')}
  <p>Les sites reçoivent votre adresse IP lors du chargement. Aucune copie dans votre photothèque. Réglage propre à ce navigateur.</p>
  ${btn('usePhotos','Appliquer','primary')} ${btn('disablePhotos','Désactiver tout')}`,action=>{
   if(!['usePhotos','disablePhotos'].includes(action))return
   grants.clear()
   if(action==='usePhotos')body.querySelectorAll('.domain input:checked').forEach(el=>grants.add(el.value))
   try{localStorage.setItem(preference,JSON.stringify([...grants]))}catch{toast('Préférence limitée à cette session')}
   unavailable.clear();page=0;if(!opt.settings&&tab!==2&&!detail)catalogue();back()
  })
 }
 function links(c){
  const external=(href,label)=>link(href,label).replace(' ↗</a>','</a>')
  const all=[...c.visuals].sort((a,b)=>Number(unavailable.has(a.href))-Number(unavailable.has(b.href)))
  if(!all.length)return ''
  const m=all[0],target=destination(m)
  const extra=all.length>1?`<details><summary>Autres liens (${all.length-1})</summary>${all.slice(1).map(x=>`<p>${external(x.href,x.type+' · '+x.host)} · ${esc(note(x)+x.match)}</p>`).join('')}</details>`:''
  return `<section class="sourceLink">${external(target.href,target.type+' · '+m.host)} ${m.imageUrl&&target.href!==m.source?external(m.source,'Source'):''}
   <small>${esc(note(m)+m.match)}${m.credit?' · '+esc(m.credit):''}</small>${extra}</section>`
 }
 function release(){photos.forEach(u=>URL.revokeObjectURL(u));photos.clear()}
 function save(){
  const snapshot=structuredClone(state)
  $('#sync').textContent='Enregistrement…'
  queue=queue.then(()=>store.save(snapshot)).then(()=>{if(!signal.aborted)$('#sync').textContent=opt.storage?'Enregistré':'Sur cet appareil'}).catch(e=>{if(!signal.aborted){$('#sync').textContent='Échec de sauvegarde';toast(e.message)}})
 }
 root.innerHTML=`<link rel="stylesheet" href="${url('css/app.css?v=146')}"><div class="shell${opt.integrated?' integrated'+(opt.settings?' settings-only':'') :''}">
 <header><div class="bar">${opt.onExit?btn('exit',opt.integrated?'‹':'‹ Retour','exit','aria-label="Retour aux jeux"'):''}<div class="brand"><i></i>Scalextric <small title="Atelier v1.0.2">1:32</small></div>
 <small id="sync">${editable?(opt.storage?'Connecté':'Sur cet appareil'):'Consultation'}</small>${editable&&opt.integrated?btn('preferences','⚙','','aria-label="Préférences"'):''}${editable?btn('backup',opt.integrated?'⇩':'Sauvegardes','backup','aria-label="Sauvegardes"'):''}</div>
 <nav>${[0,3,1,2].map(i=>!family||i===1?btn('tab'+i,opt.integrated?`<span class="tab-icon tab-icon-${i}" aria-hidden="true"></span><span>${['Catalogue','Envies','Circuits','Collection'][i]}</span>`:tabs[i]):'').join('')}</nav></header>
 <main></main><dialog><div class="dialogBody"></div></dialog><div class="toast" role="status" hidden></div></div>`
 function theme(values){for(const k of ['main','accent','ink','muted','bg','surface','border','soft','on-main'])if(values?.[k])$('.shell').style.setProperty('--'+k,values[k])}
 theme(opt.palette)
 function toast(s){const el=$('.toast');(dialog.open?dialog:$('.shell')).append(el);el.hidden=false;el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4500)}
 const main=$('main'),dialog=$('dialog'),body=$('.dialogBody')
 const displayKey='scalextric.display.v1.'+(opt.user?.uid||'local')
 let display={sort:'',list:false};if(opt.integrated)try{const d=JSON.parse(localStorage.getItem(displayKey)||'{}');if(['','year','recent','brand','model','ref'].includes(d.sort))display.sort=d.sort;display.list=d.list===true}catch{}
 const rememberDisplay=()=>{if(opt.integrated)try{localStorage.setItem(displayKey,JSON.stringify(display))}catch{}}
 let tab=family?1:0,filter={sort:display.sort},page=0,list=display.list,opened=false,modalAction,track,detail,scroll=0
 const previous=[]
 const historyMode=!!opt.standalone
 function push(){if(historyMode)history.pushState({atelier:true},'');opt.navigation?.push?.()}
 function close(){
  if(dialog.open){$('.shell').append($('.toast'));dialog.close();body.replaceChildren();if(!opt.integrated)detail=null;modalAction=null;return true}
  if(opt.integrated&&detail){detail=null;catalogue();window.scrollTo(0,detailScroll);return true}
  if(track?.editing()){render();window.scrollTo(0,scroll);return true}
  if(previous.length){const prior=previous.pop();tab=prior.tab;filter=prior.filter;page=prior.page;render();window.scrollTo(0,prior.y);return true}
  return false
 }
 function back(){if(historyMode)history.back();else if(opt.navigation?.pop)opt.navigation.pop();else if(close()){}else opt.onExit?.()}
 if(historyMode)window.addEventListener('popstate',close,{signal})
 function modal(title,html,action){
  body.innerHTML=`<div class="row heading"><h2>${esc(title)}</h2>${btn('back','×','close','aria-label="Fermer"')}</div>${html}`
  modalAction=action
  if(!dialog.open){push();dialog.showModal()}
  dialog.scrollTop=0
 }
 dialog.oncancel=e=>{e.preventDefault();back()}
 root.addEventListener('error',e=>{if(e.target.tagName==='IMG')fail(e.target)},{capture:true,signal})
 function confirm(title,text,yes){modal(title,`<p>${esc(text)}</p><div class="row">${btn('back','Annuler')}${btn('yes','Confirmer','primary')}</div>`,id=>{if(id==='yes'){yes();back()}})}
 function stats(){
  const a=Object.values(state.cars),count=k=>a.filter(f=>f[k]).length
  $('#stats').textContent=tab===1?count('wanted')+' variantes recherchées':a.filter(f=>f.owned).reduce((n,f)=>n+Math.max(1,+f.quantity||1),0)+' voitures · '+count('owned')+' variantes possédées · '+count('fav')+' favoris'
 }
 function flags(c,long=false){
  const f=state.cars[c.variantId]||{}
  return `<div class="flags">${Object.entries(labels).filter(([k])=>!family||k==='wanted').map(([k,l])=>btn('flag:'+c.variantId+':'+k,glyph[k]+(long?' '+(opt.integrated?({owned:f.owned?'Dans ma collection':'Ajouter à ma collection',wanted:f.wanted?'Dans mes envies':'Ajouter à mes envies',fav:f.fav?'Favori enregistré':'Ajouter aux favoris'})[k]:l):''),'',`aria-label="${l}" title="${l}" aria-pressed="${!!f[k]}" ${allowed(k)?'':'disabled'}`)).join('')}</div>`
 }
 function card(c){
  const sub=[!state.cars[c.variantId]?.photos?.length&&({'C.51':'À gauche · restaurée','C.52':'À droite · restaurée','C3021W':'Référence non visible'})[c.ref],c.color,c.livery,c.raceNumber?'N° '+c.raceNumber:''].filter(Boolean).join(' · ')
  return `<article><button class="car" data-do="car:${c.variantId}">
  ${figure(c)}
  <span class="caption"><small>${esc(c.ref)} <b>${c.year||'Année inconnue'}</b></small><strong>${esc(c.model)}</strong><span>${esc(sub||c.brand||'Non renseigné')}</span></span></button>${opt.integrated?'':quick(c)}${flags(c)}</article>`
 }
 function results(){
  stats()
  const a=search(cars,state.cars,{...filter,grants,state:tab===1?'wanted':tab===3?'owned':filter.state})
  page=Math.min(page,Math.max(0,Math.ceil(a.length/36)-1))
  $('#count').textContent=a.length.toLocaleString('fr')+(a.length===1?' fiche':' fiches')
  $('#results').className=list?'list':'grid'
  $('#results').innerHTML=a.slice(page*36,page*36+36).map(card).join('')||'<p>Aucun modèle dans cette sélection. '+(tab===1?'Cochez « Je recherche » dans le catalogue.':tab===3?'Cochez « Je possède » dans le catalogue.':'Essayez de réinitialiser les filtres.')+'</p>'
  $('#pages').innerHTML=a.length>36?btn('prev','‹ Précédent','',page?'':'disabled')+`<span>${page+1} / ${Math.ceil(a.length/36)}</span>`+btn('next','Suivant ›','',page*36+36<a.length?'':'disabled'):''
 }
 const filterNames={brand:'Constructeur',year:'Année',decade:'Décennie',min:'De',max:'À',media:'Visuels',ref:'Référence',cat:'Catégorie',technology:'Technologie',color:'Couleur',series:'Gamme',mechanical:'Mécanique',electric:'Électrique'}
 function filterDialog(){
  const source=main.querySelector('#filters'),draft={...filter}
  const field=k=>source.querySelector('[name="'+k+'"]').closest('label').outerHTML
  const years=[...source.querySelector('[name=year]').options].filter(o=>o.value).map(o=>['y:'+o.value,o.textContent])
  const decades=[...source.querySelector('[name=decade]').options].filter(o=>o.value&&o.value!=='?').map(o=>['d:'+o.value,o.textContent])
  const period=filter.min||filter.max?'custom':filter.year?'y:'+filter.year:filter.decade?'d:'+filter.decade:''
  modal('Filtres du catalogue',`<div class="filter-dialog"><div class="fields">${field('brand')}<label>Période<select name="period">${options([['','Toutes les années'],...decades,['custom','Période personnalisée'],...years],period)}</select></label><div class="fields period-range" ${period==='custom'?'':'hidden'}>${field('min')+field('max')}</div>${field('media')}</div><details><summary>Recherche avancée</summary><div class="fields">${['ref','cat','technology','color','series','mechanical','electric'].map(field).join('')}</div></details><div class="row filter-actions">${btn('filterReset','Réinitialiser')}${btn('filterApply','Afficher','primary')}</div></div>`,action=>{
   if(action==='filterReset'){body.querySelectorAll('.filter-dialog input,.filter-dialog select').forEach(el=>el.value='');body.querySelector('.period-range').hidden=true;return}
   if(action!=='filterApply')return
   for(const k of Object.keys(filterNames))delete draft[k]
   body.querySelectorAll('.filter-dialog [name]').forEach(el=>{if(el.name!=='period'&&el.value)draft[el.name]=el.value})
   const p=body.querySelector('[name=period]').value
   if(p!=='custom'){delete draft.min;delete draft.max}
   if(p.startsWith('y:'))draft.year=p.slice(2)
   if(p.startsWith('d:'))draft.decade=p.slice(2)
   if(draft.min&&draft.max&&+draft.min>+draft.max)return toast('La période de début doit précéder la fin.')
   filter=draft;page=0;catalogue();back()
  })
  body.querySelector('[name=period]').addEventListener('change',e=>{body.querySelector('.period-range').hidden=e.target.value!=='custom'})
 }
 function catalogue(){
  function select(k,l,values){
   const choices=values||[...new Set(cars.map(c=>c[k]).filter(Boolean))].sort(new Intl.Collator('fr',{numeric:true}).compare).map(x=>[x,x])
   return `<label>${l}<select name="${k}">${options([['','Tout'],...choices,['?','Inconnu']],filter[k])}</select></label>`
  }
  const input=(k,l,t='text')=>`<label>${l}<input name="${k}" type="${t}" value="${esc(filter[k])}"></label>`
  main.innerHTML=`<section class="summary"><h1>${tab===1?'Mes envies':tab===3?'Ma collection':'Catalogue'}</h1><span id="stats"></span></section>
  ${tab||opt.integrated?'':`<div class="row chips">${[['','Toutes'],['owned','✓ Possédées'],['wanted','◎ Recherchées'],['fav','♥ Favoris']].map(([k,l])=>btn('state:'+k,l,(filter.state||'')===k?'primary':'')).join('')}</div>`}
  <div class="catalogue-sticky"><section class="tools"><div class="row"><input aria-label="Rechercher" type="search" name="q" placeholder="Rechercher…" value="${esc(filter.q)}">${btn('filters',opt.integrated?'<span class="catalog-icon icon-filter"></span>':'Filtres','', 'aria-label="Filtres" title="Filtres"')}${opt.integrated?(tab===0?btn('state:'+((filter.state||'')==='fav'?'':'fav'),'♥',(filter.state||'')==='fav'?'primary':'','aria-label="Favoris"'):''):btn('reset','Effacer')}${opt.integrated?`<span class="compact-sort"><span class="catalog-icon icon-sort" aria-hidden="true"></span><select name="sort" aria-label="Trier">${options([['','Photos d’abord'],['year','Année ↑'],['recent','Année ↓'],['brand','Constructeur'],['model','Modèle'],['ref','Référence']],filter.sort)}</select></span>${btn('view',`<span class="catalog-icon ${list?'icon-grid':'icon-list'}"></span>`,'',`aria-label="${list?'Mosaïque':'Liste'}" title="${list?'Mosaïque':'Liste'}"`)}`:''}</div>
  <div id="filters" ${!opt.integrated&&opened?'':'hidden'}>${opt.integrated?btn('reset','Effacer les filtres'):''}<div class="fields"><label>Visuels<select name="media">${options([['','Tous'],['direct','Lien image direct'],['photo','Photographie liée'],['art','Illustration du guide'],['page','Planche de catalogue'],['source','Fiche source seule'],['local','Photo locale'],['check','À vérifier'],['none','Sans lien visuel']],filter.media)}</select></label>${input('ref','Référence')+select('brand','Constructeur')+select('year','Année')+select('decade','Décennie')+input('min','De','number')+input('max','À','number')}</div>
  <details><summary>Autres critères</summary><div class="fields">${select('cat','Catégorie indicative')+select('technology','Technologie',[['Analogique','Analogique'],['Numérique','Numérique'],['Analogique, pré-équipée pour conversion numérique','Pré-équipée pour conversion'],['DPR','Digital Plug Ready']])+select('color','Couleur')+select('series','Gamme')+select('mechanical','Piste · mécanique')+select('electric','Piste · électrique')}</div>
  <p>Catégorie suggérée par le libellé. Compatibilités et DPR non précisés dans cette édition.</p></details></div></section>
  ${opt.integrated?`<div class="active-filters">${Object.entries(filterNames).filter(([k])=>filter[k]).map(([k,l])=>btn("clearFilter:"+k,esc(l+" : "+filter[k])+" ×","",`aria-label="Supprimer ${esc(l)}"`)).join("")}</div>`:""}
  <div class="row sort"><b id="count"></b>${opt.integrated?'<span id="sortLabel"></span>':`${configurable?btn('online','Photos'+(grants.size?' •':''),'','aria-label="Photos en ligne"'):''}<select name="sort" aria-label="Trier">${options([['','Photos d’abord'],['year','Année ↑'],['recent','Année ↓'],['brand','Constructeur'],['model','Modèle'],['ref','Référence']],filter.sort)}</select>${btn('view',list?'▦ Mosaïque':'☰ Liste')}`}</div>
  </div><div id="results"></div><div class="row pages" id="pages"></div>`
  main.oninput=e=>{if(e.target.name){filter[e.target.name]=e.target.value;if(e.target.name==='sort'){display.sort=e.target.value;rememberDisplay();if($('#sortLabel'))$('#sortLabel').textContent=e.target.selectedOptions[0].textContent}page=0;results()}}
  if($('#sortLabel'))$('#sortLabel').textContent=main.querySelector('[name=sort]').selectedOptions[0].textContent
  results()
 }
 function show(c){
  if(opt.integrated&&detail!==c){detailScroll=window.scrollY;push()}
  detail=c
  const id=c.variantId,f=state.cars[id]||{},q=encodeURIComponent('Scalextric '+c.ref+' '+c.model)
  const data={'Référence':c.ref,'Variante':id,'Constructeur':c.brand,'Année miniature':c.year,'Justification':c.yearBasis,'Commercialisation':c.releaseYear,'Présences':c.years.join(', '),'Couleur':c.color,'Livrée':c.livery,'N° course':c.raceNumber,'Échelle':c.scale,'Gamme':c.series,'Technologie':c.technology,'Catégorie indicative':c.cat,'Piste mécanique':null,'Piste électrique':null}
  const html=`${figure(c,true)}${links(c)}
  <p>${esc(c.ref)} · ${c.year||'Année inconnue'} · ${esc(c.color)} ${c.raceNumber?'n° '+esc(c.raceNumber):''}</p>
  <div id="toggles">${flags(c,true)}</div>
  ${!family?`<details id="private"><summary>Ma fiche personnelle</summary><div class="fields">${Object.entries(fields).filter(([k])=>!opt.integrated||prefs[k]!==false).map(([k,l])=>`<label>${l}${k==='notes'?`<textarea name="notes">${esc(f.notes)}</textarea>`:`<input type="${types[k]||'text'}" name="${k}" value="${esc(f[k])}" min="${k==='quantity'?1:0}" step="${k==='price'?'.01':'1'}">`}</label>`).join('')}</div>
  <label>Photos personnelles<input type="file" accept="image/*" multiple id="upload"></label><div class="row">${(f.photos||[]).map((bytes,i)=>{const u=photoUrl(bytes);return btn('delphoto:'+i,`<img width="74" src="${u}" alt="Photo ${i+1}"> ×`)}).join('')}</div><small>Enregistrement automatique</small></details>`:''}
  <p>${link('https://www.ebay.fr/sch/i.html?_nkw='+q,'eBay')} · ${link('https://www.leboncoin.fr/recherche?text='+q,'Leboncoin')}</p>
  ${esc(c.description)}<dl>${Object.entries(data).filter(([k,v])=>!opt.integrated||v&&v!=='Inconnu').map(([k,v])=>`<dt>${k}</dt><dd>${esc(v||'Inconnu')}</dd>`).join('')}</dl>
  <details><summary>Visuels et crédits</summary>${c.images.map(m=>`<p>${link(m.source,m.kind)} ${link(m.imageUrl,'Visuel')} · ${esc(note(m)+m.match)} · ${esc(m.credit)} ${link(m.licenseUrl,m.license)||esc(m.license)}</p>`).join('')||'Aucun visuel documenté'}
  </details><details><summary>Sources</summary>${c.sources.map((s,i)=>link(s,'Source '+(i+1))).join(' · ')}</details>`;const actionHandler=action=>{
   if(action.startsWith('delphoto:')&&editable)confirm('Retirer cette photo ?',c.model,()=>{f.photos.splice(+action.split(':')[1],1);release();save();if(opt.integrated)show(c);else results()})
  };if(opt.integrated){main.oninput=null;main.innerHTML=`<article class="car-detail-page"><div class="row">${btn('back','‹ Retour à '+({0:'la liste',1:'mes envies',3:'ma collection'}[tab]||'la liste'))}</div><h1>${esc(c.model)}</h1>${html}</article>`;modalAction=actionHandler;window.scrollTo(0,0)}else modal(c.model,html,actionHandler)
  if(!family){
   $('#private').querySelectorAll('input,textarea,button').forEach(e=>e.disabled=!editable)
   $('#private').oninput=e=>{const t=e.target;if(editable&&t.name&&t.validity.valid){(state.cars[id]??={})[t.name]=t.value;save();if($('#stats'))stats()}}
   $('#upload').onchange=async e=>{try{
    const files=await Promise.all([...e.target.files].map(encode))
    if(!editable||signal.aborted)return
    const row=state.cars[id]??={};(row.photos??=[]).push(...files)
    save();if(!opt.integrated)results();if(detail===c){show(c);$('#private').open=true}
   }catch{toast('Image illisible')}}
  }
 }
 function backup(){
  modal('Sauvegardes',`<p>Les données restent sur ce navigateur. Exportez régulièrement votre collection, vos photos et vos plans.</p>
  ${btn('export','Exporter tout','primary')}<label>Restaurer un fichier JSON<input id="restore" type="file" accept=".json"></label>
  <details><summary>Reprise d’Ispagnac</summary><p>Même origine requise. Les anciennes clés restent intactes. Les rails génériques restent en archive.</p>${btn('legacy','Analyser les anciennes données')}${state.archive?.raw?btn('archives','Consulter les archives'):''}</details>`,a=>{
   if(a==='export')exportProfile('atelier-sauvegarde.json',state)
   if(a==='archives')archives()
   if(a==='legacy'){
    const raw=Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem(k)||'null')]))
    if(!Object.values(raw).some(Boolean))return toast('Aucune donnée sur cette origine.')
    const m=migrate(raw,cars,state)
    confirm('Importer les sélections ?',m.count+' fiches, '+m.plans+' plans archivés. À vérifier : '+(m.issues.join(', ')||'aucune ambiguïté'),()=>replace(m.next))
   }
  })
  $('#restore').onchange=async e=>{try{
   const v=JSON.parse(await e.target.files[0].text())
   if(v.format!=='atelier-v1'||!v.cars||Array.isArray(v.cars)||typeof v.cars!=='object'||!v.boards.every(b=>validBoard(b,db,usable))||new Set(v.boards.map(b=>b.id)).size!==v.boards.length||
   !Object.entries(v.cars).every(([k,f])=>byId.has(k)&&f&&typeof f==='object'&&Object.keys(labels).every(x=>f[x]==null||typeof f[x]==='boolean')&&(!f.photos||f.photos.every(p=>Array.isArray(p)&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=255)))))throw Error()
   confirm('Remplacer les données locales ?',v.boards.length+' circuits, '+Object.keys(v.cars).length+' fiches. Une copie de secours sera téléchargée.',()=>replace(v))
  }catch{toast('Sauvegarde invalide')}}
 }
 function replace(v){
  exportProfile('atelier-avant-import.json',state).catch(()=>toast('Export de secours impossible'))
  for(const f of Object.values(v.cars))if(f.photos)f.photos=f.photos.map(p=>p instanceof Blob?p:new Blob([new Uint8Array(p)],{type:'image/jpeg'}))
  release();state=v;save();render()
 }
 function archives(){
  const {raw,issues}=state.archive
  const plans=[raw[keys[2]],...(raw[keys[3]]||[]).map(i=>i.board)].filter(Boolean)
  modal('Anciennes données',btn('raw','Exporter les originaux')+'<p>'+esc(issues.join(', '))+'</p>'+plans.map(b=>`<h3>${esc(b.name)}</h3><svg viewBox="0 0 ${+b.length*10} ${+b.width*10}">${(b.pieces||[]).map(p=>`<path transform="translate(${+p.x} ${+p.y}) rotate(${+p.angle})" d="${p.type==='straight'?'M0 0H350':'M0 0A300 300 0 0 1 300 300'}" fill="none" stroke="currentColor" stroke-width="150"/>`).join('')}</svg>`).join(''),a=>{if(a==='raw')download('ispagnac-originaux.json',raw)})
 }
 function studio(active){if(!opt.integrated)return;$('.shell').classList.toggle('studio-mode',active);parent.postMessage({type:'ispagnac-scalextric-studio',active},location.origin)}
 function render(){
  studio(false);
  if(opt.settings){main.innerHTML='<section class="atelier-settings"><h2>Atelier Scalextric</h2>'+btn('preferences','Préférences des fiches')+btn('online','Photographies en ligne · Sources et crédits')+btn('backup','Sauvegardes et restauration')+'</section>';return}
  track?.destroy();track=null;main.oninput=null
  root.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.do==='tab'+tab))
  if(tab===2)track=circuits({main,$,state,db,tracks,save,toast,modal,confirm,back,editable,integrated:opt.integrated,pushLibrary:()=>{scroll=window.scrollY;push();window.scrollTo(0,0)},push:()=>{scroll=window.scrollY;push();studio(true);window.scrollTo(0,0)}})
  else catalogue()
 }
 $('.shell').onclick=e=>{
  const b=e.target.closest('button[data-do]');if(!b||b.disabled)return
  const a=b.dataset.do,[op,key,k]=a.split(':')
  try{
   if(a==='back')return back()
   if(op==='flag'&&allowed(k)&&byId.has(key)){
    const f=state.cars[key]??={};f[k]=!f[k];save();if($('#results'))results()
    if(detail&&$('#toggles'))$('#toggles').innerHTML=flags(detail,true)
    return
   }
   if(dialog.open)return modalAction?.(a)
   if(a==='exit')return opt.onExit()
   if(a==='online'&&configurable)return photoSettings()
   if(a==='preferences'&&editable)return preferences()
   if(a==='backup'&&editable)return backup()
   if(opt.integrated&&detail){
    if(a.startsWith('delphoto:'))return modalAction?.(a)
    if(!/^tab[0-3]$/.test(a)||family)return
    const n=+a.at(-1)
    if(n===tab)return back()
    // Reuse the detail history entry for the destination tab.
    previous.push({tab,page,filter,y:detailScroll})
    detail=null;modalAction=null;tab=n;page=0;filter={sort:display.sort};render();window.scrollTo(0,0);return
   }
   if(a.startsWith('tab')&&!family){
    const n=+a.at(-1)
    if(track?.editing()){back();return}
    if(tab===n)return
    if(previous.at(-1)?.tab===n)return back()
    previous.push({tab,page,filter,y:window.scrollY});push()
    tab=n;page=0;filter={sort:display.sort};render();return
   }
   if(track)return track.action(a)
   if(op==='car')return show(byId.get(key))
   if(op==='clearFilter'&&Object.hasOwn(filterNames,key)){delete filter[key];page=0;return catalogue()}
   if(a==='filters'){if(opt.integrated)return filterDialog();opened=!opened;$('#filters').hidden=!opened;return}
   if(a==='view'){list=!list;display.list=list;rememberDisplay()}
   if(a==='reset'){filter={sort:display.sort};page=0}
   if(op==='state'){filter.state=key;page=0}
   if(a==='prev'||a==='next'){page+=a==='next'?1:-1;main.scrollIntoView()}
   catalogue()
  }catch(err){toast(err.message)}
 }
 function openAtelierSettings(){
  if(!editable||dialog.open||track?.editing())return
  modal('Réglages de l’atelier Scalextric',btn('settingsPrefs','Préférences des fiches')+btn('settingsPhotos','Photographies en ligne · Sources et crédits')+btn('settingsBackup','Sauvegardes et restauration'),action=>{
   if(action==='settingsPrefs')preferences()
   if(action==='settingsPhotos'&&configurable)photoSettings()
   if(action==='settingsBackup')backup()
  })
 }
 if(opt.integrated&&!opt.settings){
  window.addEventListener('message',e=>{
   if(e.origin===location.origin&&e.source===parent&&e.data?.type==='ispagnac-scalextric-settings')openAtelierSettings()
  },{signal})
 }
 const unsub=opt.storage?.subscribe?.(value=>{if(dialog.open||track?.editing())return toast('Données distantes modifiées. Rouvrez l’atelier.');state=value;release();render()})
 render()
 if(opt.integrated&&!opt.settings)parent.postMessage({type:'ispagnac-scalextric-ready'},location.origin)
 return {setPalette:theme,back:close,flush:()=>queue,async unmount(){abort.abort();unsub?.();clearTimeout(timer);track?.destroy();release();root.onclick=null;root.replaceChildren();await queue;store.close?.()}}
}
