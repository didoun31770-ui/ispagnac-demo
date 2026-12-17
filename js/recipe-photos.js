import {createNativePhotoPicker} from './native-photo-picker.mjs?v=1';
import {observeIdentity} from './firebase-auth.js';
import {recipeKey,photoLimit,prepareRecipePhoto,createRecipePhotoApi} from './recipe-photos-api.mjs?v=5';
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
const btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
let user=null,enabled=false;const sessions=new Set();
observeIdentity(u=>{for(const s of [...sessions])s.dispose();user=u;enabled=false});
function openSession(host){
 const identity=user;if(!identity||!host.isConnected)return null;
 const abort=new AbortController(),urls=new Set(),dialogs=new Set();let observer,disposed=false;
 const current=()=>!disposed&&host.isConnected&&user?.uid===identity.uid;
 const native=createNativePhotoPicker({host,current,onError:()=>window.portalNotice?.("Sélection indisponible. Réessaie.")});
 const revoke=url=>{if(urls.delete(url))URL.revokeObjectURL(url)};
 const clear=()=>{native.cancel();for(const dlg of [...dialogs]){if(dlg.open)dlg.close();dlg.remove()}dialogs.clear();for(const url of [...urls])revoke(url);host.replaceChildren()};
 const dispose=()=>{if(disposed)return;disposed=true;abort.abort();observer?.disconnect();clear();host.hidden=true;sessions.delete(s)};
 const s={current,clear,dispose,revoke,native,hasDialog:()=>[...dialogs].some(d=>d.open),url(blob){const url=URL.createObjectURL(blob);urls.add(url);return url},api:createRecipePhotoApi({user:identity,signal:abort.signal,current}),
 dialog(title){const dlg=el('dialog');dlg.className='portal-message-box recipe-photo-dialog';dlg.setAttribute('aria-label',title);dlg.append(el('h2',title));host.append(dlg);dialogs.add(dlg);dlg.addEventListener('close',()=>{dialogs.delete(dlg);dlg.remove()},{once:true});return dlg;}};
 observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});observer.observe(document.body,{childList:true,subtree:true});sessions.add(s);return s;
}
async function preview(s,r,photos){
 if(!s.current())return;const dlg=s.dialog('Photo familiale'),img=el('img'),status=el('p'),controls=el('div');img.alt='Photo de la recette';img.hidden=true;img.className='recipe-photo-full';status.setAttribute('role','status');controls.className='recipe-photo-actions';
 let index=photos.indexOf(r),revision=0,url=null;
 const previous=btn('‹',()=>show(index-1)),next=btn('›',()=>show(index+1));previous.setAttribute('aria-label','Photo précédente');next.setAttribute('aria-label','Photo suivante');controls.append(previous,next,btn('Fermer',()=>dlg.close()));dlg.append(img,status,controls);
 dlg.addEventListener('close',()=>{revision++;if(url)s.revoke(url)},{once:true});
 async function show(i){index=i;const run=++revision;previous.disabled=i<=0;next.disabled=i>=photos.length-1;img.hidden=true;img.removeAttribute('src');if(url){s.revoke(url);url=null}status.textContent='Chargement…';try{const blob=await s.api.read(photos[i]);if(!s.current()||!dlg.open||run!==revision)return;url=s.url(blob);img.src=url;img.hidden=false;status.textContent=(i+1)+' / '+photos.length+(photos[i].mine?' · Ma photo':'');}catch{if(s.current()&&dlg.open&&run===revision)status.textContent='Impossible de charger cette photo.'}}
 dlg.showModal();show(index);
}
function uploadDialog(s,key,count,refresh,initial){
 if(!s.current()||s.hasDialog()||!initial.length)return;
 const dlg=s.dialog('Ajouter des photos'),limit=el('p','Les photos seront optimisées automatiquement. Tes originaux restent sur ton appareil.'),capacity=el('small'),status=el('p'),list=el('div'),camera=el('input'),gallery=el('input');
 dlg.className+=' recipe-photo-upload';limit.className='recipe-upload-intro';capacity.className='recipe-upload-capacity';
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');list.className='recipe-photo-selection';
 for(const input of [camera,gallery]){input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true}
 camera.setAttribute('capture','environment');gallery.multiple=true;
 const capture=btn('Prendre une photo',()=>camera.click()),choose=btn('Choisir dans la galerie',()=>gallery.click()),close=btn('Annuler',()=>dlg.close()),send=btn('Envoyer',submit);send.className='portal-message-primary';send.disabled=true;
 const sources=el('div');sources.className='recipe-upload-sources';sources.append(capture,choose);
 const actions=el('div');actions.className='recipe-photo-actions recipe-upload-footer';actions.append(close,send);
 let selected=[],busy=false,changed=false;
 function draw(){list.replaceChildren();capacity.textContent=selected.length+' sélectionnée(s) · '+Math.max(0,photoLimit-count)+' place(s) disponible(s) dans la recette · 25 Mo max. par photo';for(const item of selected){const row=el('div'),img=el('img'),name=el('span',item.file.name);img.src=item.url;img.alt='';img.onerror=()=>{img.hidden=true};name.title=item.file.name;const remove=btn('Retirer',()=>{s.revoke(item.url);selected=selected.filter(x=>x!==item);draw()});remove.setAttribute('aria-label','Retirer '+item.file.name);row.append(img,name,remove);list.append(row)}send.disabled=busy||!selected.length}
 function addFiles(incoming){if(!incoming.length)return;const accepted=incoming.slice(0,Math.max(0,photoLimit-count-selected.length));selected.push(...accepted.map(file=>({file,url:s.url(file)})));status.removeAttribute('data-state');status.textContent=accepted.length<incoming.length?'La limite de photos a été atteinte.':'';draw()}
 function add(input){const incoming=Array.from(input.files||[]);input.value='';addFiles(incoming)}
 camera.onchange=()=>add(camera);gallery.onchange=()=>add(gallery);
 const lock=on=>{busy=on;capture.disabled=choose.disabled=close.disabled=on;for(const b of list.querySelectorAll('button'))b.disabled=on;send.disabled=on||!selected.length};
 async function submit(){if(busy||!selected.length)return;lock(true);let ok=0,duplicates=0,failed=[];
  changed=true;const batch=[...selected];for(const [i,item] of batch.entries()){if(!s.current())return;status.dataset.state='working';status.textContent='Préparation de la photo '+(i+1)+' / '+batch.length+'…';try{item.pair??=await prepareRecipePhoto(item.file);if(!s.current())return;status.textContent='Envoi de la photo '+(i+1)+' / '+batch.length+'…';const result=await s.api.upload(key,item.pair);if(result.duplicate)duplicates++;else{ok++;count++}s.revoke(item.url);selected=selected.filter(x=>x!==item)}catch(e){if(!s.current())return;failed.push(item.file.name+' : '+e.message)}}
  if(!s.current())return;
  draw();lock(false);status.dataset.state=failed.length?'error':'success';status.textContent=ok+' ajoutée(s), '+duplicates+' déjà présente(s).'+(failed.length?' Photos non envoyées : '+failed.join(' ; '):'');
  if(!selected.length){close.textContent='Terminer';close.className='portal-message-primary';sources.hidden=true;send.hidden=true;}else{close.textContent='Fermer';send.textContent='Réessayer'}
 }
 dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 dlg.addEventListener('close',()=>{for(const item of selected)s.revoke(item.url);selected=[];if(changed&&s.current())refresh()},{once:true});
 dlg.append(limit,sources,camera,gallery,capacity,list,status,actions);addFiles(initial);dlg.showModal();
}
async function drawPhotos(s,host,rows,refresh){
 const gallery=el('div');gallery.className='recipe-photo-grid';host.append(gallery);
 const complete=rows.filter(r=>r.complete&&!r.deleting);
 const jobs=[];
 for(const r of rows){
  const cell=el('div');cell.className='recipe-photo-cell';gallery.append(cell);
  if(r.complete&&!r.deleting){
   const b=btn('Voir la photo',()=>preview(s,r,complete));b.className='recipe-photo-tile';cell.append(b);
   jobs.push({row:r,run:blob=>{try{if(!blob)return;if(!s.current()||!b.isConnected)return;const img=el('img');img.alt='Aperçu de la photo';img.src=s.url(blob);b.replaceChildren(img)}catch{if(s.current()&&b.isConnected)b.textContent='Voir la photo'}}});
  }else{
   const status=el('div');status.className='recipe-photo-unfinished';
   const label=el('strong',r.deleting?'Suppression à terminer':'Envoi incomplet');
   status.append(label);
   if(!r.deleting){const date=typeof r.createdAt==='string'?new Date(r.createdAt):null;status.append(el('small',date&&Number.isFinite(date.getTime())?'Début : '+date.toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'Date de début inconnue'),el('small','Transfert non confirmé.'))}
   cell.append(status);
  }
  if(r.mine){const remove=btn(r.deleting?'Terminer la suppression':r.complete?'Supprimer':'Retirer l’envoi',async()=>{if(!s.current()||!await portalConfirm(r.deleting||r.complete?'Supprimer ta photo de cette recette ?':'Retirer cet envoi incomplet et ses éventuels fichiers transférés ?')||!s.current()||!remove.isConnected)return;remove.disabled=true;try{await s.api.remove(r);if(s.current())refresh()}catch{if(s.current())portalNotice('Suppression non confirmée. Réessaie.')}finally{remove.disabled=false}});remove.className='recipe-photo-remove';cell.append(remove)}
 }
 // Keep two thumbnail reads in flight at most, stop when the gallery is detached.
 let index=0;async function worker(){while(s.current()&&gallery.isConnected&&index<jobs.length){const group=jobs.slice(index,index+4);index+=4;try{const blobs=await s.api.readThumbnails(group.map(j=>j.row));group.forEach((j,i)=>j.run(blobs[i]))}catch{/* private thumbnails unavailable */}}}await Promise.all([worker(),worker()]);
}
async function mount(host,r,knownKeys=null){
 host.hidden=true;const key=r&&recipeKey(r);if(r&&!key)return;
 const s=openSession(host);if(!s)return;
 let generation=0;
 async function refresh(){const run=++generation;try{const all=await s.api.list();if(!s.current()||run!==generation)return;enabled=true;s.clear();const rows=key?all.filter(x=>x.recipe===key):all.filter(x=>!knownKeys.has(x.recipe));if(!key&&!rows.length){host.hidden=true;return}
  host.hidden=false;host.className='recipe-family-photos';host.append(el('h3',key?'Nos photos':'Photos des recettes retirées'));
  if(key){const count=rows.length;if(!count)host.append(el('p','Ajoute une photo de ta réalisation.'));const sources=el('div');sources.className='photo-source-actions';const start=camera=>{if(!s.current()||s.hasDialog()||count>=photoLimit)return;s.native.open({camera,onFiles:files=>uploadDialog(s,key,count,refresh,files)})};const add=btn('+ Ajouter des photos',()=>start(false)),take=btn('Prendre une photo',()=>start(true));add.className='primary';add.disabled=take.disabled=count>=photoLimit;sources.append(add,take);host.append(sources);if(count>=photoLimit)host.append(el('small','10 photos maximum par recette.'));await drawPhotos(s,host,rows,refresh)}
  else{host.append(el('p','Ces photos sont conservées même si leur recette a été retirée.'));const groups=new Map();for(const row of rows){if(!groups.has(row.recipe))groups.set(row.recipe,[]);groups.get(row.recipe).push(row)}for(const group of groups.values()){if(!s.current()||run!==generation)return;const section=el('section');section.append(el('h4',group[0].title));host.append(section);await drawPhotos(s,section,group,refresh)}}
 }catch{if(!s.current()||run!==generation)return;if(enabled){s.clear();host.hidden=false;host.append(el('p','Photos momentanément indisponibles.'),btn('Réessayer',refresh))}}}
 await refresh();
}
window.RecipePhotos={mount:(host,r)=>mount(host,r),archives:(host,recipes)=>mount(host,null,new Set(recipes.map(recipeKey).filter(Boolean)))};
