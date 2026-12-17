import {createNativePhotoPicker} from './native-photo-picker.mjs?v=1';
import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {palette} from './firebase-family-profiles.js';
import {createGuestbookPhotoApi,prepareRecipePhoto} from './recipe-photos-api.mjs?v=5';
import {getFirestore,collection,doc,getDocsFromServer,addDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const db=getFirestore(app),ref=collection(db,'familyGuestbook');
let user=null,ready=false,epoch=0,activeDialog=null,mediaCleanup=null;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
function closeDialog(){if(!activeDialog)return;const d=activeDialog;activeDialog=null;if(d.open)d.close();d.remove()}
function cleanup(){closeDialog();mediaCleanup?.();mediaCleanup=null}
async function mount(){
 cleanup();const host=document.getElementById('familyGuestbook'),token=++epoch;if(!host)return;
 const identity=user,current=()=>host.isConnected&&epoch===token&&user===identity;host.replaceChildren();
 const status=el('p','Chargement du livre d’or…','family-album-status');status.setAttribute('role','status');host.append(status);if(!ready)return;
 if(!identity){status.textContent='Connecte-toi pour consulter le livre d’or familial.';const a=el('a','Se connecter');a.href='connexion.html';host.append(a);return}
 const native=createNativePhotoPicker({host,current,onError:()=>window.portalNotice?.('Sélection indisponible. Réessaie.')});
 const abort=new AbortController(),urls=new Set();let observer,thumbObserver,disposed=false;
 function revoke(url){if(urls.delete(url))URL.revokeObjectURL(url)}
 function makeUrl(blob){const url=URL.createObjectURL(blob);urls.add(url);return url}
 function dispose(){if(disposed)return;disposed=true;native.cancel();abort.abort();observer?.disconnect();thumbObserver?.disconnect();for(const url of [...urls])revoke(url);if(!host.isConnected)closeDialog()}
 mediaCleanup=dispose;observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});observer.observe(document.body,{childList:true,subtree:true});
 const media=createGuestbookPhotoApi({user:identity,signal:abort.signal,current:()=>current()&&!disposed});
 try{
  if(!await checkMembership(identity))throw Error('Accès familial requis');
  const [profiles,snap]=await Promise.all([getDocsFromServer(collection(db,'familyProfiles')),getDocsFromServer(ref)]);if(!current())return;status.textContent='';
  const names=new Map(profiles.docs.map(d=>[d.id,d.data()]));let busy=false,photoRows=null;const cards=new Map();
  async function action(fn){if(busy||!current())return false;busy=true;try{await fn();return current()}finally{busy=false}}
  function dialog(title,cls=''){const d=el('dialog',undefined,'portal-message-box '+cls);activeDialog=d;d.setAttribute('aria-label',title);d.append(el('h2',title));host.append(d);d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>{if(activeDialog===d)activeDialog=null;d.remove()},{once:true});return d}
  function picker(initial=null){
   const box=el('div',undefined,'guestbook-photo-picker contribution-photos'),camera=el('input'),gallery=el('input'),selection=el('div',undefined,'contribution-file-list'),heading=el('div',undefined,'contribution-photo-heading'),counter=el('small');heading.append(el('strong','Photo'),counter);let file=initial,url=null;
   for(const input of [camera,gallery]){input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true}
   camera.setAttribute('capture','environment');
   const capture=button('Prendre une photo',()=>camera.click()),choose=button('Choisir une photo',()=>gallery.click()),remove=button('Retirer la photo',()=>{file=null;paint()});
   function dispose(){if(url){revoke(url);url=null}}
   function paint(){dispose();selection.replaceChildren();counter.textContent=file?'1 / 1':'0 / 1';if(file){url=makeUrl(file);const row=el('div',undefined,'contribution-file'),img=el('img'),label=el('span',file.name);img.src=url;img.alt='';img.onerror=()=>{img.hidden=true};label.title=file.name;row.append(img,label,remove);selection.append(row)}}
   for(const input of [camera,gallery])input.onchange=()=>{const f=input.files?.[0];input.value='';if(!f)return;file=f;paint()};paint();
   const actions=el('div',undefined,'guestbook-photo-actions');actions.append(capture,choose);
   box.append(heading,el('small','Facultative · optimisée automatiquement · 25 Mo maximum.','contribution-photo-help'),actions,camera,gallery,selection);
   return {box,dispose,get file(){return file},lock(on){capture.disabled=choose.disabled=remove.disabled=on}};
  }
  function compose(){
   if(busy||!current()||activeDialog)return;const d=dialog('Laisser un souvenir','guestbook-compose contribution-dialog'),label=el('label','Ton souvenir'),input=el('textarea'),body=el('div',undefined,'contribution-body'),footer=el('div',undefined,'contribution-footer');
   input.maxLength=3000;input.placeholder='Une anecdote, un bon moment…';label.append(input);
   const pick=photoRows?picker():null,feedback=el('p','','contribution-status');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');if(pick)d.addEventListener('close',()=>pick.dispose(),{once:true});
   const actions=el('div',undefined,'portal-message-actions'),cancel=button('Annuler',closeDialog,'family-secondary');
   const publish=button('Publier mon souvenir',async()=>{
    if(busy||!current())return;const text=input.value.trim();if(!text){feedback.dataset.state='error';feedback.textContent='Écris un petit mot avant de publier.';input.focus();return}
    publish.disabled=cancel.disabled=input.disabled=true;pick?.lock(true);feedback.dataset.state='working';feedback.textContent='Enregistrement…';let published=false,photoAdded=false,photoProblem=false;
    try{if(await action(async()=>{
     const row=await addDoc(ref,{ownerUid:identity.uid,text,createdAt:serverTimestamp()});published=true;if(!current())return;
     if(pick?.file){try{feedback.textContent='Optimisation de la photo…';const pair=await prepareRecipePhoto(pick.file);if(!current())return;feedback.textContent='Envoi de la photo…';await media.upload(row.id,pair);photoAdded=true}catch{photoProblem=true}}
    })){closeDialog();await mount();if(user===identity)window.portalNotice?.(photoProblem?'Ton souvenir est publié, mais la photo n’a pas pu être confirmée. Tu peux reprendre son ajout sur la carte.':photoAdded?'Ton souvenir et sa photo ont bien été publiés.':'Ton souvenir a bien été publié dans le livre d’or.',{state:photoProblem?'warning':'success'});}}
    catch{if(current()){feedback.dataset.state='error';feedback.textContent=published?'Ton souvenir est enregistré. Ferme cette fenêtre avant de poursuivre.':'Publication non confirmée. Réessaie.';publish.disabled=published;cancel.disabled=false;input.disabled=published;pick?.lock(published)}}
   },'portal-message-primary');actions.append(cancel,publish);body.append(label);if(pick)body.append(pick.box);footer.append(feedback,actions);d.append(body,footer);try{d.showModal();input.focus()}catch{closeDialog()}
  }
  function addPhoto(entry,initial){
   if(busy||!current()||activeDialog||!initial)return;const d=dialog('Photo sélectionnée','guestbook-compose contribution-dialog'),pick=picker(initial),status=el('p',undefined,'contribution-status'),body=el('div',undefined,'contribution-body'),footer=el('div',undefined,'contribution-footer');status.setAttribute('role','status');status.setAttribute('aria-live','polite');d.addEventListener('close',()=>pick.dispose(),{once:true});let pair=null,lastFile=null;
   const cancel=button('Annuler',closeDialog,'family-secondary'),send=button('Envoyer',async()=>{
    if(busy||!current())return;const file=pick.file;if(!file){status.dataset.state='error';status.textContent='Choisis une photo avant de l’envoyer.';return}
    cancel.disabled=send.disabled=true;pick.lock(true);
    try{if(await action(async()=>{status.dataset.state='working';status.textContent='Optimisation…';if(file!==lastFile){pair=await prepareRecipePhoto(file);lastFile=file}if(!current())return;status.textContent='Envoi de la photo…';await media.upload(entry,pair)})){closeDialog();await mount();if(user===identity)window.portalNotice?.('Photo enregistrée.',{state:'success'});}}
    catch(e){if(current()){status.dataset.state='error';status.textContent='Photo non confirmée. '+e.message;send.disabled=cancel.disabled=false;pick.lock(false)}}},'portal-message-primary');
   const actions=el('div',undefined,'portal-message-actions');actions.append(cancel,send);body.append(pick.box);footer.append(status,actions);d.append(body,footer);d.showModal()
  }
  async function preview(row){
   if(!current()||activeDialog)return;const d=dialog('Photo souvenir','guestbook-preview'),status=el('p','Chargement…'),img=el('img');img.hidden=true;img.alt='Photo du souvenir';let url=null;
   d.append(img,status,button('Fermer',closeDialog));d.addEventListener('close',()=>{if(url)revoke(url)},{once:true});d.showModal();
   try{const blob=await media.read(row);if(!current()||!d.open)return;url=makeUrl(blob);img.src=url;img.hidden=false;status.textContent=''}catch{if(current()&&d.open)status.textContent='Photo indisponible.'}
  }
  const thumbJobs=[];
  function renderPhoto(box,row,owner,entry){
   if(!row){if(owner){const sources=el('div',undefined,'photo-source-actions');const start=camera=>{if(busy||!current()||activeDialog)return;native.open({camera,multiple:false,onFiles:files=>addPhoto(entry,files[0])})};sources.append(button('+ Ajouter une photo',()=>start(false),'guestbook-attach'),button('Prendre une photo',()=>start(true),'guestbook-attach'));box.append(sources)}return}
   if(row.complete&&!row.deleting){const tile=button('Voir la photo',()=>preview(row),'guestbook-picture');box.append(tile);thumbJobs.push({tile,row,run:blob=>{try{if(!blob)return;if(!current()||!tile.isConnected)return;const img=el('img');img.alt='Photographie souvenir';img.src=makeUrl(blob);tile.replaceChildren(img)}catch{}}})}
   else box.append(el('small',row.deleting?'Suppression à terminer':'Transfert à terminer. Tu peux retirer la réservation et recommencer.'));
   if(row.mine){const del=button(row.deleting?'Terminer la suppression':'Retirer ma photo',async()=>{
    if(busy||!current()||!await window.portalConfirm('Retirer définitivement cette photo du livre d’or ?')||!current())return;
    del.disabled=true;try{if(await action(()=>media.remove(row)))await mount()}catch{if(current()){del.disabled=false;window.portalNotice?.('Suppression non confirmée. Réessaie.')}}},'guestbook-attach');box.append(del)}
  }
  host.append(button('+ Laisser un souvenir',compose,'primary guestbook-create'));const rows=snap.docs.sort((a,b)=>(b.data().createdAt?.seconds||0)-(a.data().createdAt?.seconds||0));
  if(!rows.length)host.append(el('p','Le livre d’or attend son premier souvenir.','memory-empty'));
  let previous=null;
  for(const row of rows){const data=row.data(),date=data.createdAt?.toDate(),year=date?String(date.getFullYear()):'Sans date';if(year!==previous){host.append(el('h3',year,'guestbook-year'));previous=year}
   const card=el('article',undefined,'guestbook-card'),heading=el('div',undefined,'album-heading'),author=el('div',undefined,'guestbook-author'),profile=names.get(data.ownerUid)||{},name=typeof profile.firstName==='string'&&profile.firstName.trim()?profile.firstName.trim():'Membre de la famille',initial=el('span',Array.from(name)[0].toLocaleUpperCase('fr-FR'),'guestbook-avatar');
   initial.setAttribute('aria-hidden','true');if(Object.hasOwn(palette,profile.color))initial.style.backgroundColor=palette[profile.color];const info=el('div');info.append(el('b',name),el('small',date?date.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'Date non renseignée'));author.append(initial,info);heading.append(author);
   if(data.ownerUid===identity.uid){const b=button('',async()=>{if(busy||!current()||!await window.portalConfirm('Supprimer définitivement ton souvenir du livre d’or ? Si une photo lui est associée, elle restera dans les photos des souvenirs retirés.')||!current())return;try{if(await action(()=>deleteDoc(doc(ref,row.id))))await mount()}catch{if(current())window.portalNotice?.('La suppression n’a pas été confirmée.')}},'album-delete');b.setAttribute('aria-label','Supprimer mon souvenir');b.append(el('span'));heading.append(b)}
   const photoBox=el('div',undefined,'guestbook-photo-box');card.append(heading,el('p',data.text,'memory-text'),photoBox);host.append(card);cards.set(row.id,{box:photoBox,owner:data.ownerUid===identity.uid});
  }
  // Old Worker may reject the new endpoint. Text-only guestbook keeps working.
  try{const all=await media.list();if(!current())return;photoRows=all;for(const [entry,{box,owner}] of cards)renderPhoto(box,all.find(r=>r.entry===entry),owner,entry);
   const archives=all.filter(r=>!cards.has(r.entry));if(archives.length){const section=el('details',undefined,'guestbook-archives');section.append(el('summary','Photos des souvenirs retirés'));for(const row of archives){const box=el('div',undefined,'guestbook-photo-box');section.append(box);renderPhoto(box,row,false,row.entry)}host.append(section)}
   const queue=[];let running=0;
   function pump(){while(current()&&running<2&&queue.length){running++;const group=queue.splice(0,4);media.readThumbnails(group.map(j=>j.row)).then(blobs=>group.forEach((j,i)=>j.run(blobs[i]))).catch(()=>{}).finally(()=>{running--;pump()})}}
   if(typeof IntersectionObserver==="function"){const jobs=new Map(thumbJobs.map(job=>[job.tile,job]));thumbObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){thumbObserver.unobserve(entry.target);const job=jobs.get(entry.target);jobs.delete(entry.target);if(job)queue.push(job)}pump()},{rootMargin:"180px"});for(const job of thumbJobs)thumbObserver.observe(job.tile)}
   else{queue.push(...thumbJobs);pump()}
  }catch{/* Photo service not activated; existing guestbook remains available. */}
 }catch{if(current()){status.textContent='Livre d’or indisponible. Réessaie le chargement.';host.append(button('Réessayer',mount))}}
}
observeIdentity(u=>{user=u;ready=true;mount()});window.addEventListener('family-guestbook-open',mount);window.addEventListener('pagehide',()=>{++epoch;cleanup();document.getElementById('familyGuestbook')?.replaceChildren()});window.addEventListener('pageshow',e=>{if(e.persisted)mount()});
