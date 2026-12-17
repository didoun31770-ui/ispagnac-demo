import {createNativePhotoPicker} from './native-photo-picker.mjs?v=1';
import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {createIssuePhotoApi,prepareRecipePhoto} from './recipe-photos-api.mjs?v=5';
import {getFirestore,collection,doc,onSnapshot,getDocsFromServer,addDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const db=getFirestore(app),ref=collection(db,'familyIssues');
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const btn=(t,f,cls)=>{const n=el('button',t,cls);n.type='button';n.onclick=f;return n};
let user=null,session=0,unsubscribe=null,rows=null,names=new Map(),mode='open',view=null,available=false;
const count=()=>rows?.filter(r=>r.status==='open').length||0;
function notify(){window.dispatchEvent(new CustomEvent('family-issue-count',{detail:count()}))}
function cleanup(){if(view){view.dispose();view=null}}
function name(uid){return names.get(uid)?.firstName||'Membre de la famille'}
function date(t){try{return t.toDate().toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})}catch{return 'Date non renseignée'}}
async function subscribe(identity){
 const run=++session;unsubscribe?.();unsubscribe=null;cleanup();rows=null;available=false;names=new Map();user=identity;mode='open';notify();mount();
 if(!identity)return;
 try{if(!await checkMembership(identity)||run!==session)return;
  getDocsFromServer(collection(db,'familyProfiles')).then(snap=>{if(run!==session)return;names=new Map(snap.docs.map(d=>[d.id,d.data()]));refreshView()}).catch(()=>{});
  unsubscribe=onSnapshot(ref,{includeMetadataChanges:true},snap=>{
   if(run!==session||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
   rows=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));available=true;notify();refreshView();
  },()=>{if(run!==session)return;available=false;rows=null;notify();cleanup();mount()});
 }catch{if(run===session){available=false;rows=null;notify();mount()}}
}
function refreshView(){if(view?.dialog?.open||view?.native?.pending||view?.isBusy()){if(view)view.refreshQueued=true;return}mount()}
function localMode(shared){
 const legacy=document.getElementById('localIssues');if(!legacy)return;
 legacy.hidden=shared&&Number(legacy.dataset.count||0)===0;
 const add=legacy.querySelector('.alert-add');if(add)add.hidden=shared;
 const title=legacy.querySelector('h3');if(title)title.textContent=shared?'Anciens signalements de cet appareil':'Signalements de cet appareil';
}
function mount(){
 cleanup();const host=document.getElementById('familyIssues');if(!host)return;host.replaceChildren();localMode(available);
 if(!user){host.append(el('p','Connecte-toi pour partager les signalements avec la famille.'));return}
 if(!available||!rows){host.append(el('p','Les signalements familiaux ne sont pas encore disponibles. Les signalements locaux restent accessibles.'));return}
 const identity=user,abort=new AbortController(),urls=new Set();let observer,intersection,disposed=false,busy=false,photos=null;
 const current=()=>!disposed&&host.isConnected&&user===identity&&available;
 const native=createNativePhotoPicker({host,current,onError:()=>{window.portalNotice?.("Sélection indisponible. Réessaie.");if(s.refreshQueued&&current())mount()},onCancel:()=>{if(s.refreshQueued&&current())mount()}});
 const api=createIssuePhotoApi({user:identity,signal:abort.signal,current});
 const s={dialog:null,native,refreshQueued:false,isBusy:()=>busy,dispose(){if(disposed)return;disposed=true;native.cancel();abort.abort();observer?.disconnect();intersection?.disconnect();if(s.dialog?.open)s.dialog.close();s.dialog?.remove();for(const url of urls)URL.revokeObjectURL(url);urls.clear()}};
 view=s;observer=new MutationObserver(()=>{if(!host.isConnected)s.dispose()});observer.observe(document.body,{childList:true,subtree:true});
 function objectUrl(blob){const url=URL.createObjectURL(blob);urls.add(url);return url}
 function revoke(url){if(urls.delete(url))URL.revokeObjectURL(url)}
 function dialog(title){if(s.dialog?.open)return null;const d=el('dialog',undefined,'portal-message-box issue-dialog');s.dialog=d;d.setAttribute('aria-label',title);d.append(el('h2',title));host.append(d);d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>{s.dialog=null;d.remove();if(current())mount()},{once:true});return d}
 function picker(limit,initial=[]){
  const box=el('div',undefined,'shared-issue-picker contribution-photos'),camera=el('input'),gallery=el('input'),list=el('div',undefined,'contribution-file-list'),status=el('small',undefined,'contribution-picker-note'),heading=el('div',undefined,'contribution-photo-heading'),counter=el('small');
  heading.append(el('strong','Photos'),counter);let files=initial.slice(0,limit);const previews=new Map();
  function release(file){const url=previews.get(file);if(url){revoke(url);previews.delete(file)}}
  function dispose(){for(const file of [...previews.keys()])release(file)}
  for(const field of [camera,gallery]){field.type='file';field.accept='image/jpeg,image/png,image/webp';field.hidden=true}
  camera.setAttribute('capture','environment');gallery.multiple=true;
  const take=btn('Prendre une photo',()=>camera.click()),choose=btn('Choisir des photos',()=>gallery.click());const actions=el('div',undefined,'shared-issue-actions');actions.append(take,choose);
  function paint(){list.replaceChildren();counter.textContent=files.length+' / '+limit;for(const file of files){const row=el('div',undefined,'shared-issue-file contribution-file'),img=el('img'),label=el('span',file.name);if(!previews.has(file))previews.set(file,objectUrl(file));img.src=previews.get(file);img.alt='';img.onerror=()=>{img.hidden=true};label.title=file.name;const remove=btn('Retirer',()=>{release(file);files=files.filter(f=>f!==file);paint()});remove.setAttribute('aria-label','Retirer '+file.name);row.append(img,label,remove);list.append(row)}}
  function add(input){const selected=Array.from(input.files||[]);input.value='';const keep=selected.filter(f=>!files.includes(f)).slice(0,Math.max(0,limit-files.length));files.push(...keep);status.textContent=keep.length<selected.length?'Limite de '+limit+' photo(s).':'';paint()}
  camera.onchange=()=>add(camera);gallery.onchange=()=>add(gallery);box.append(heading,el('small','Facultatives · optimisées automatiquement · 25 Mo maximum chacune.','contribution-photo-help'),actions,camera,gallery,list,status);if(initial.length>limit)status.textContent='Limite de '+limit+' photo(s).';paint();
  return {box,dispose,get files(){return [...files]},lock(on){take.disabled=choose.disabled=on;for(const b of list.querySelectorAll('button'))b.disabled=on}};
 }
 async function upload(entry,files,status){let ok=0,fail=0;for(const [i,file] of files.entries()){if(!current())return;try{status.textContent='Préparation de la photo '+(i+1)+' / '+files.length+'…';const pair=await prepareRecipePhoto(file);if(!current())return;status.textContent='Envoi '+(i+1)+' / '+files.length+'…';await api.upload(entry,pair);ok++}catch{fail++}}return{ok,fail}}
 function compose(entry=null,remaining=3,initial=[]){
  if(busy||!current()||(entry&&!initial.length))return;const d=dialog(entry?'Photos sélectionnées':'Signaler une anomalie');if(!d)return;d.className+=' contribution-dialog';const body=el('div',undefined,'contribution-body'),footer=el('div',undefined,'contribution-footer');
  const location=el('input'),description=el('textarea'),locLabel=el('label','Où est le problème ?'),descLabel=el('label','Que se passe-t-il ?');location.maxLength=200;description.maxLength=4000;location.placeholder='Ex. Salle de bain';description.placeholder='Décris ce qui ne fonctionne pas…';locLabel.append(location);descLabel.append(description);
  if(!entry){body.append(locLabel,descLabel)}const pick=photos?picker(remaining,initial):null;if(pick){body.append(pick.box);d.addEventListener('close',()=>pick.dispose(),{once:true})}
  const status=el('p',undefined,'contribution-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');let created=entry,finished=false;const feedback=(message,state)=>{status.textContent=message;status.dataset.state=state};
  const cancel=btn('Annuler',()=>d.close()),save=btn(entry?'Envoyer les photos':'Enregistrer le signalement',async()=>{
   if(busy||finished||!current())return;const loc=location.value.trim(),desc=description.value.trim(),selected=pick?.files||[];
   if(!entry&&!loc){feedback('Indique où se trouve le problème.','error');location.focus();return}if(!entry&&!desc){feedback('Décris le problème rencontré.','error');description.focus();return}if(entry&&!selected.length){feedback('Choisis une photo.','error');return}
   busy=true;for(const control of [location,description,cancel,save])control.disabled=true;pick?.lock(true);feedback('Enregistrement…','working');
   try{if(!created){const row=await addDoc(ref,{ownerUid:identity.uid,location:loc,description:desc,createdAt:serverTimestamp(),status:'open',updatedAt:serverTimestamp(),updatedBy:identity.uid});created=row.id}
    if(!current())return;const result=selected.length?await upload(created,selected,status):{ok:0,fail:0};if(!current())return;
    finished=true;feedback((entry?'':'Signalement enregistré. ')+(selected.length?result.ok+' photo(s) confirmée(s). '+(result.fail?result.fail+' non confirmée(s). Tu pourras reprendre depuis la fiche.':''):''),result.fail?'error':'success');cancel.textContent='Terminer';cancel.className='portal-message-primary';save.hidden=true;
   }catch{if(current())feedback(created?'Signalement enregistré ; transfert non confirmé. Ferme pour consulter la fiche.':'Signalement non confirmé. Vérifie ta connexion avant de réessayer.','error');if(created&&!entry){finished=true;save.hidden=true;cancel.textContent='Fermer'}}
   finally{busy=false;if(current()){cancel.disabled=false;if(!finished){location.disabled=description.disabled=save.disabled=false;pick?.lock(false)}}}
  },'portal-message-primary');const actions=el('div',undefined,'portal-message-actions');actions.append(cancel,save);footer.append(status,actions);d.append(body,footer);d.showModal();if(!entry)location.focus()
 }
 // The private media API removes the image and thumbnail together and invalidates their cache.
 async function removeEntryPhotos(entry){
  // Read the authoritative index, including incomplete/deleting reservations belonging to the author.
  const list=(await api.list()).filter(p=>p.entry===entry);
  if(list.some(p=>!p.mine))throw Error('Photo appartenant à un autre membre');
  for(const p of list){if(!current())throw Error('Session modifiée');await api.remove(p)}
  if((await api.list()).some(p=>p.entry===entry))throw Error('Des photos restent à supprimer');
 }
 async function mutate(r,operation){
  if(busy||!current())return;const question=operation==='delete'?'Supprimer ce signalement et toutes ses photos ?':operation==='resolved'?'Confirmer la résolution ?':'Rouvrir cette anomalie ?';if(!await window.portalConfirm(question)||!current()||busy)return;
  busy=true;let parentDeleted=false;
  try{
   if(operation==='delete'){
    if(r.ownerUid!==identity.uid)throw Error('Auteur requis');
    // Keep the parent if storage is unavailable or any photo removal is not confirmed.
    await removeEntryPhotos(r.id);if(!current())return;
    await deleteDoc(doc(ref,r.id));parentDeleted=true;
    // Catch a photo reserved concurrently from another device before the parent disappeared.
    if(current())await removeEntryPhotos(r.id);
    if(current())window.portalNotice?.('Signalement et photos supprimés.');
   }else await updateDoc(doc(ref,r.id),{status:operation,updatedAt:serverTimestamp(),updatedBy:identity.uid});
  }catch{if(current())window.portalNotice?.(operation==='delete'?(parentDeleted?'Signalement supprimé. Nettoyage des photos à terminer.':'Suppression non terminée. Le signalement est conservé ; réessaie.'):'Opération non confirmée. Réessaie.')}
  finally{busy=false;if(current())mount()}
 }
 async function cleanRetiredPhotos(){
  if(busy||!current()||!await window.portalConfirm('Supprimer tes anciennes photos associées à des signalements déjà supprimés ?')||!current()||busy)return;
  busy=true;
  try{
   const list=await api.list();
   // Only delete own photos; a fresh server snapshot after the media list excludes live/resolved parents.
   const snap=await getDocsFromServer(ref);
   if(!current())return;
   const ids=new Set(snap.docs.map(d=>d.id));
   for(const p of list.filter(p=>p.mine&&!ids.has(p.entry))) {
    if(!current())return;
    await api.remove(p);
   }
   if(current())window.portalNotice?.('Anciennes photos supprimées.');
  }catch{if(current())window.portalNotice?.('Nettoyage non terminé. Réessaie.')}
  finally{busy=false;if(current())mount()}
 }
 async function preview(photo){if(!current()||busy)return;const d=dialog('Photo du signalement');if(!d)return;const img=el('img',undefined,'shared-issue-preview'),status=el('p','Chargement…');img.hidden=true;d.append(img,status,btn('Fermer',()=>d.close()));let url=null;d.addEventListener('close',()=>{if(url)revoke(url)},{once:true});d.showModal();try{const blob=await api.read(photo);if(!current()||!d.open)return;url=objectUrl(blob);img.src=url;img.hidden=false;status.textContent=''}catch{if(current()&&d.open)status.textContent='Photo indisponible.'}}
 const tabs=el('div',undefined,'alert-tabs');for(const [key,title,n] of [['open','En cours',count()],['resolved','Historique',rows.length-count()]]){const b=btn(title+' ('+n+')',()=>{mode=key;mount()});b.setAttribute('aria-pressed',String(mode===key));tabs.append(b)}host.append(tabs);
 if(mode==='open')host.append(btn('+ Signaler une anomalie',()=>compose(),'primary alert-add'));
 const cards=new Map(),allIds=new Set(rows.map(r=>r.id));
 for(const r of rows.filter(r=>r.status===mode)){const card=el('section',undefined,'shared-issue-card'),box=el('div',undefined,'shared-issue-photos');card.append(el('b',r.location),el('p',r.description),el('small','Signalé par '+name(r.ownerUid)+' · '+date(r.createdAt)),box);
  if(r.status==='resolved')card.append(el('p','Résolu par '+name(r.updatedBy)+' · '+date(r.updatedAt)),btn('Rouvrir',()=>mutate(r,'open')));
  else card.append(btn('Marquer comme résolue',()=>mutate(r,'resolved')));
  if(r.ownerUid===identity.uid)card.append(btn('Supprimer',()=>mutate(r,'delete'),'alert-delete'));
  host.append(card);cards.set(r.id,{box,owner:r.ownerUid===identity.uid});
 }
 if(!cards.size)host.append(el('p',mode==='open'?'Aucune anomalie en cours.':'Aucune anomalie résolue.'));
 const jobs=[];
 function renderPhotos(box,list,entry,owner){for(const p of list){const cell=el('div',undefined,'shared-issue-photo');box.append(cell);if(p.complete&&!p.deleting){const tile=btn('Voir la photo',()=>preview(p),'shared-issue-tile');cell.append(tile);jobs.push({tile,row:p,run:blob=>{try{if(!blob)return;if(!current()||!tile.isConnected)return;const img=el('img');img.alt='Photo du signalement';img.src=objectUrl(blob);tile.replaceChildren(img)}catch{}}})}else cell.append(el('small',p.deleting?'Suppression à terminer':'Transfert à terminer'));if(p.mine)cell.append(btn('Retirer',async()=>{if(busy||!current()||!await window.portalConfirm('Retirer cette photo ?')||!current())return;busy=true;try{await api.remove(p)}catch{if(current())window.portalNotice?.('Suppression non confirmée. Réessaie.')}finally{busy=false;if(current())mount()}}))}
  if(owner&&list.length<3){const sources=el('div',undefined,'photo-source-actions');const start=camera=>{if(busy||!current()||s.dialog?.open)return;native.open({camera,onFiles:files=>{if(!rows?.some(r=>r.id===entry&&r.ownerUid===identity.uid)){mount();return}compose(entry,3-list.length,files)}})};sources.append(btn('+ Ajouter des photos',()=>start(false),'shared-issue-attach'),btn('Prendre une photo',()=>start(true),'shared-issue-attach'));box.append(sources)}
 }
 api.list().then(list=>{if(!current())return;photos=list;for(const [entry,card] of cards)renderPhotos(card.box,list.filter(p=>p.entry===entry),entry,card.owner);
 const retired=list.filter(p=>p.mine&&!allIds.has(p.entry));if(retired.length)host.append(btn('Nettoyer mes anciennes photos ('+retired.length+')',cleanRetiredPhotos,'alert-delete'));
 let running=0;const queue=[];function pump(){while(current()&&running<2&&queue.length){running++;const group=queue.splice(0,4);api.readThumbnails(group.map(j=>j.row)).then(blobs=>group.forEach((j,i)=>j.run(blobs[i]))).catch(()=>{}).finally(()=>{running--;pump()})}}
 if(typeof IntersectionObserver==='function'){const lookup=new Map(jobs.map(j=>[j.tile,j]));intersection=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){intersection.unobserve(entry.target);const job=lookup.get(entry.target);lookup.delete(entry.target);if(job)queue.push(job)}pump()},{rootMargin:'180px'});for(const j of jobs)intersection.observe(j.tile)}else{queue.push(...jobs);pump()}
 }).catch(()=>{/* Retain text-only sharing while media endpoint is not deployed. */});
}
observeIdentity(subscribe);
window.addEventListener('family-issues-open',mount);
window.addEventListener('pagehide',()=>{cleanup();++session;unsubscribe?.();unsubscribe=null;rows=null;available=false;notify()});
window.addEventListener('pageshow',e=>{if(e.persisted&&user)subscribe(user)});
