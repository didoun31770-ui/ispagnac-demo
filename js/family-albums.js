import {observeIdentity} from "./firebase-auth.js";
import {readFamilyNames} from "./firebase-family-profiles.js";
import {photoMime,photoIssue,optimizePhoto,BATCH_MAX} from "./atc-photo-optimize.mjs?v=2";
import {createFamilyAlbumApi,groupFamilyAlbums,periodText,albumHeaders,FamilyAlbumError} from "./family-albums-api.mjs?v=8";

import {createPhotoWindow,albumCover} from "./family-photo-window.mjs?v=4";
import {makePhotoThumbnail} from "./atc-media-photo.mjs?v=1";

let identity=null,ready=false,active=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn,cls)=>{const b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
const field=(label,input)=>{const l=el("label",label);l.append(input);return l};
function dispose(){
 if(!active)return;const view=active;active=null;view.controller.abort();view.cleanup?.();
 for(const url of view.urls)URL.revokeObjectURL(url);
 view.urls.clear();if(view.dialog?.open)view.dialog.close();view.dialog?.remove();if(view.message?.dialog.open)view.message.dialog.close();view.message?.dialog.remove();
}
function mount(){
 dispose();const host=document.getElementById("familyAlbums");if(!host)return;
 host.replaceChildren();const status=el("p","Chargement des albums familiaux…","family-album-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");host.append(status);
 if(!ready)return;
 if(!identity){status.textContent="Connecte-toi pour accéder aux albums familiaux.";const link=el("a","Se connecter","primary");link.href="connexion.html";host.append(link);return;}
 const user=identity,controller=new AbortController();
 const view={controller,urls:new Set(),dialog:null,message:null};active=view;
 const current=()=>active===view&&host.isConnected&&identity===user&&!controller.signal.aborted;
 const api=createFamilyAlbumApi({user,signal:controller.signal,current});
 let data={albums:[],photos:[]},names=Object.create(null),selected=null,busy=false,albumFeedback=null;
 let retry=null;
 let thumbEpoch=0,thumbObserver=null,thumbQueue=[],thumbRunning=0;const thumbCache=new Map();
 const panel=el("div");host.append(panel);
 const who=(uid,mine)=>mine?"Moi":names[uid]||"Membre de la famille";
 const state=text=>{if(current()){status.textContent=text;if(albumFeedback)albumFeedback.textContent=text;}};
 function messageBox(title,text,working=false,outcome=""){
  if(active!==view||!host.isConnected||identity!==user)return;
  let m=view.message;
  if(!m){
   const dialog=el("dialog",undefined,"portal-message-box family-album-message"),heading=el("h2"),body=el("p"),bar=el("progress",undefined,"family-upload-progress"),actions=el("div",undefined,"portal-message-actions");
   bar.setAttribute("aria-label","Transfert en cours");
   body.setAttribute("role","status");body.setAttribute("aria-live","polite");dialog.tabIndex=-1;
   const content=el("div",undefined,"family-dialog-content");
   const close=button("J’ai compris",()=>dialog.close(),"portal-message-primary");
   actions.append(close);dialog.append(heading,body,content,bar,actions);
   m={dialog,heading,body,content,bar,actions,close,working:false};view.message=m;
   dialog.addEventListener("cancel",e=>{if(m.working)e.preventDefault();});
   dialog.addEventListener("close",()=>{dialog.remove();if(view.message===m)view.message=null;},{once:true});
   host.append(dialog);
  }
  m.content.replaceChildren();m.actions.replaceChildren(m.close);m.body.hidden=!text;
  m.body.dataset.state=working?"working":outcome;m.body.dataset.motion=working&&title==="Suppression en cours"?"delete":"";m.working=working;m.heading.textContent=title;m.dialog.setAttribute("aria-label",title);m.body.textContent=text;m.close.hidden=working;m.actions.hidden=working;m.bar.hidden=!working;
  if(!m.dialog.open){try{m.dialog.showModal();m.dialog.focus();}catch{m.dialog.remove();view.message=null;state(text);return;}}
  if(!working)m.close.focus();
  if(current()){if(albumFeedback)albumFeedback.textContent="";status.textContent="";}
  return m;
 }
 function progress(text){messageBox("Ajout des photos",text,true);}
 function result(title,text,outcome=""){messageBox(title,text,false,outcome);}

 function fail(e,interactive=false){
  if(!current())return;
  if(e?.status===403||e?.status===401){
   view.cleanup?.();if(view.dialog?.open)view.dialog.close();view.dialog?.remove();for(const url of view.urls)URL.revokeObjectURL(url);view.urls.clear();
   if(view.message?.dialog.open)view.message.dialog.close();view.message?.dialog.remove();view.message=null;
   controller.abort();albumFeedback=null;host.replaceChildren(status);status.hidden=false;status.textContent="Accès aux albums partagés réservé aux membres autorisés.";
   host.append(button("Réessayer",mount));if(interactive)result("Accès non autorisé","Ce compte n’est pas autorisé à accéder aux albums partagés.","error");return;
  }
  const text=e?.message||"Opération non confirmée. Réessaie.";if(interactive)result("Opération non aboutie",text,"error");else state(text);
 }
 function lock(value){
  busy=value;
  for(const n of panel.querySelectorAll("button,input,select")){if(value){n.dataset.wasDisabled=n.disabled?"1":"0";n.disabled=true;}else{n.disabled=n.dataset.wasDisabled==="1";delete n.dataset.wasDisabled;}}
 }
 async function run(fn){if(!current()||busy)return;lock(true);try{await fn()}catch(e){fail(e,true)}finally{if(current())lock(false)}}
 async function refresh(message=""){
  let next;try{next=await api.list()}catch(e){if(current()&&e?.status!==401&&e?.status!==403&&!retry){retry=button("Réessayer le chargement",()=>run(()=>refresh()),"family-refresh");host.append(retry);}throw e;}if(!current())return;retry?.remove();retry=null;
  purgeThumbCache();data=next;if(selected&&!data.albums.some(a=>a.id===selected))selected=null;
  draw();state(message);
 }
 function closeMessage(){if(view.message?.dialog.open)view.message.dialog.close();}
 function dialogAction(m,label,fn,cls="portal-message-primary"){const b=button(label,fn,cls);m.actions.append(b);return b;}
 function createForm(){
  const m=messageBox("Créer un album","");if(!m)return;
  const title=el("input");title.maxLength=100;title.required=true;title.placeholder="Ex. Vacances en famille";
  const year=el("input");year.type="text";year.inputMode="numeric";year.maxLength=4;year.placeholder="Ex. 2023";
  const start=el("input"),end=el("input");start.type=end.type="date";
  const advanced=el("details");advanced.append(el("summary","Préciser les dates (facultatif)"));
  const dates=el("div",undefined,"album-date-fields");dates.append(field("Date de début",start),field("Date de fin",end));advanced.append(dates,button("Effacer les dates précises",()=>{start.value=end.value=""},"album-clear-dates"));
  const error=el("p","","family-form-error");error.setAttribute("role","alert");
  m.content.append(field("Nom de l’album (obligatoire)",title),field("Année du séjour (facultative)",year),advanced,error);
  m.actions.replaceChildren();
  dialogAction(m,"Créer mon album",()=>{if(!title.value.trim()){error.textContent="Veuillez renseigner le titre de l’album.";title.focus();return;}
   if(start.validity.badInput||end.validity.badInput){error.textContent="Vérifie les dates ou laisse-les vides.";return;}
   const fields={title:title.value,year:year.value,start:start.value,end:end.value};
   try{albumHeaders(fields);}catch(e){error.textContent=e.message;return;}
   void run(async()=>{
    messageBox("Création de l’album","Enregistrement dans le stockage familial…",true);
    const created=await api.create(fields);if(!current())return;selected=created.album.id;await refresh();
    const done=messageBox(created.duplicate?"Album déjà existant":"Album créé","Tu peux maintenant ajouter tes photos.",false,"success");
    if(done){done.actions.replaceChildren();dialogAction(done,"Ajouter mes photos",()=>openUpload(created.album));dialogAction(done,"Prendre une photo",()=>openUpload(created.album,true),"family-secondary");dialogAction(done,"Voir mon album",closeMessage,"family-secondary");}
   });
  });
  dialogAction(m,"Annuler",closeMessage,"family-secondary");title.focus();
 }
 function quotaText(){
  const q=data.quota;return q?"Capacité familiale : "+q.albums+" / "+q.maxAlbums+" albums · "+q.count+" / "+q.maxCount+" photos · "+(q.bytes/1e6).toFixed(2)+" / "+(q.maxBytes/1e6).toFixed(0)+" Mo":"";
 }
 function clearThumbs(){
  thumbEpoch++;thumbObserver?.disconnect();thumbObserver=null;thumbQueue=[];
 }
 function purgeThumbCache(){for(const url of thumbCache.values())release(url);thumbCache.clear();}
 view.cleanup=()=>{view.closeViewer?.();clearPicker();clearThumbs();purgeThumbCache();};
 function thumbnail(p,cls){
  const tile=el("span",undefined,cls),fallback=el("span","Photo","family-thumb-placeholder");tile.append(fallback);
  if(!p)return tile;
  const item={p,tile,fallback,epoch:thumbEpoch};
  if(typeof IntersectionObserver==="function"){
   if(!thumbObserver)thumbObserver=new IntersectionObserver((entries,observer)=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);const job=entry.target._familyThumb;if(job){thumbQueue.push(job);scheduleThumbs();}}},{rootMargin:"150px"});
   tile._familyThumb=item;thumbObserver.observe(tile);
  }else{thumbQueue.push(item);scheduleThumbs();}
  return tile;
 }
 let thumbScheduled=false;
 function scheduleThumbs(){if(thumbScheduled)return;thumbScheduled=true;void Promise.resolve().then(()=>{thumbScheduled=false;void loadThumbs();});}
 function displayThumb(job,url){
  if(!current()||job.epoch!==thumbEpoch)return;
  const img=el("img");img.alt="";img.src=url;img.decoding="async";img.onerror=()=>{if(thumbCache.get(job.p.id)===url){release(url);thumbCache.delete(job.p.id);}job.tile.replaceChildren(job.fallback);};job.tile.replaceChildren(img);
 }
 function rememberThumb(job,small){
  if(!current()||job.epoch!==thumbEpoch)return;
  let url=thumbCache.get(job.p.id);if(!url){url=URL.createObjectURL(small);view.urls.add(url);thumbCache.set(job.p.id,url);}
  displayThumb(job,url);
 }
 async function loadThumbs(){
  if(thumbRunning>=2)return;thumbRunning++;
  try{while(thumbQueue.length&&current()){
   const job=thumbQueue.shift();if(job.epoch!==thumbEpoch)continue;
   if(!job.tile.isConnected&&typeof IntersectionObserver==="function")continue;
   try{
    if(data.thumbnailVersion>=2&&job.p.thumbnailReady===true&&!thumbCache.has(job.p.id)){
     const batch=[job],seen=new Set([job.p.id]);
     for(let i=0;i<thumbQueue.length&&batch.length<4;){
      const next=thumbQueue[i];
      if(next.epoch===thumbEpoch&&next.p.thumbnailReady===true&&!thumbCache.has(next.p.id)&&!seen.has(next.p.id)){
       batch.push(next);seen.add(next.p.id);thumbQueue.splice(i,1);
      }else i++;
     }
     try{
      const items=await api.readThumbnails(batch.map(x=>x.p));
      if(!current())return;
      for(const [i,x] of batch.entries())if(x.epoch===thumbEpoch){
       if(items[i])rememberThumb(x,items[i]);else x.fallback.textContent="Aperçu indisponible";
      }
     }catch(e){if(e?.status===401||e?.status===403)throw e;for(const x of batch)if(current()&&x.epoch===thumbEpoch)x.fallback.textContent="Aperçu indisponible";}
     continue;
    }
    let backfill=null,url=thumbCache.get(job.p.id);
    if(!url){
     let small;
     if(data.thumbnailVersion>=1&&job.p.thumbnailReady===true)small=await api.readThumbnail(job.p);
     else{
      const blob=await api.read(job.p);if(!current())return;
      // Compatibility with old Worker and legacy photos. Only their contributor may backfill.
      try{small=await makePhotoThumbnail(new File([blob],job.p.name,{type:job.p.mime}));}catch{small=blob;}
      if(!current())return;
      if(small!==blob&&data.thumbnailVersion>=1&&job.p.mine)backfill=small;
     }
     if(!current())return;
     if(job.epoch!==thumbEpoch)continue;
     url=URL.createObjectURL(small);view.urls.add(url);thumbCache.set(job.p.id,url);
    }
    if(!current()||job.epoch!==thumbEpoch)continue;
    displayThumb(job,url);
    if(backfill){try{await api.uploadThumbnail(job.p,backfill);job.p.thumbnailReady=true;}catch(e){if(e?.status===401||e?.status===403)throw e;}}
   }catch(e){if(!current())continue;if(e?.status===401||e?.status===403){fail(e);return;}if(job.epoch!==thumbEpoch)continue;job.fallback.textContent="Aperçu indisponible";}
  }}finally{thumbRunning--;if(thumbQueue.length&&current())void loadThumbs();}
 }
 function draw(){
  if(!current())return;clearThumbs();albumFeedback=null;status.hidden=false;panel.replaceChildren();
  const toolbar=el("div",undefined,"family-album-toolbar");
  if(selected)toolbar.append(button("‹ Tous les albums",()=>{selected=null;draw();state("");}));
  if(selected)panel.append(toolbar);
  const album=data.albums.find(a=>a.id===selected);
  if(album){drawAlbum(album);return;}
  panel.append(button("+ Créer un album",createForm,"primary family-album-main-action"));
  if(!data.albums.length){panel.append(el("p","Aucun album familial pour l’instant.","memory-empty"));return;}
  for(const [year,albums] of groupFamilyAlbums(data.albums)){
   panel.append(el("h3",year?String(year):"Année à préciser","album-year-heading"));
   const grid=el("div",undefined,"family-album-grid");panel.append(grid);
   for(const a of albums){
    const photos=data.photos.filter(p=>p.album===a.id&&p.complete&&!p.deleting),count=photos.length;
    const card=button("",()=>{if(busy)return;selected=a.id;draw();state("");},"family-album-card");
    card.setAttribute("aria-label",a.name+" · "+count+" photo(s)");
    card.append(thumbnail(albumCover(a,photos),"family-album-cover"),el("strong",a.name),el("small",[periodText(a),count+" photo"+(count===1?"":"s")].filter(Boolean).join(" · ")));
    if(a.deleting)card.append(el("small","Suppression à terminer"));else if(!a.folderReady)card.append(el("small","Création à terminer"));
    grid.append(card);
   }
  }
 }
 function confirmRemoval(target,isAlbum){
  if(busy||!current()||data.deletionVersion!==1||!(isAlbum?target.canDelete:target.mine))return;
  const title=isAlbum?"Supprimer cet album ?":"Supprimer cette photo ?";
  const count=data.photos.filter(p=>p.album===target.id&&p.complete).length;
  const details=isAlbum?"L’album « "+target.name+" » ("+count+" photo"+(count===1?"":"s")+") et son contenu seront retirés d’Ispagnac.":"La photo « "+target.name+" » sera retirée d’Ispagnac.";
  const m=messageBox(title,details+" Les fichiers seront mis dans la corbeille du stockage privé. Tes originaux sur ton appareil restent inchangés.");if(!m)return;
  m.actions.replaceChildren();dialogAction(m,isAlbum?"Supprimer l’album":"Supprimer la photo",()=>void run(async()=>{
    messageBox("Suppression en cours","Retrait des fichiers et des miniatures…",true);
    try{if(isAlbum)await api.deleteAlbum(target,remaining=>{if(current())messageBox("Suppression en cours",remaining+" photo(s) et leurs miniatures restent à retirer…",true);});else await api.deletePhoto(target);}
    catch(e){if(!current())return;try{await refresh()}catch{}if(!current())return;result("Suppression non confirmée","Le retrait n’a pas été confirmé. Vérifie la liste ou reprends la suppression si elle est en cours. "+(e.message||""));return;}
    if(!current())return;try{await refresh()}catch{result("Suppression confirmée","Le stockage a confirmé le retrait. Réessaie le chargement pour actualiser la liste.","warning");return;}
    result("Suppression confirmée",isAlbum?"L’album a été retiré d’Ispagnac.":"Ta photo a été retirée d’Ispagnac.","success");
  }),"family-danger");dialogAction(m,"Annuler",closeMessage,"family-secondary");
 }
 function drawAlbum(a){
  const section=el("section",undefined,"family-album-detail");const photos=data.photos.filter(p=>p.album===a.id&&p.complete&&!p.deleting);
  section.append(el("h3",a.name),el("small",[a.year||"Année à préciser",periodText(a),photos.length+" photo"+(photos.length===1?"":"s")].filter(Boolean).join(" · ")));
  if(data.deletionVersion===1&&a.canDelete) section.append(button(a.deleting?"Reprendre la suppression de l’album":"Supprimer l’album",()=>confirmRemoval(a,true),"family-danger-outline"));
  else if(data.deletionVersion===1&&a.mine) section.append(el("small","Cet album contient des contributions d’autres membres. Chacun peut supprimer ses propres photos."));
  if(a.deleting){section.append(el("p","Suppression en attente de confirmation."));panel.append(section);return;}
  if(!a.folderReady){section.append(el("p","La création du dossier n’est pas encore confirmée."),button("Reprendre la création",()=>run(async()=>{await api.create({title:a.name,year:a.year?String(a.year):"",start:a.start||"",end:a.end||""});await refresh("Dossier vérifié.");}),"primary"));panel.append(section);return;}
  const sources=el("div",undefined,"photo-source-actions");sources.append(button("+ Ajouter des photos",()=>openUpload(a),"primary"),button("Prendre une photo",()=>openUpload(a,true),"family-secondary"));section.append(sources,el("p","Privilégions nos plus belles photos pour préserver notre espace de stockage. 10 photos maximum par envoi.","album-local-notice"));panel.append(section);
  if(data.deletionVersion===1)for(const p of data.photos.filter(p=>p.album===a.id&&p.mine&&(p.deleting||!p.complete)))panel.append(button(p.deleting?"Reprendre la suppression : "+p.name:"Retirer le transfert incomplet : "+p.name,()=>confirmRemoval(p,false),"family-danger-outline"));
  const incomplete=data.photos.filter(p=>p.album===a.id&&!p.complete&&!p.deleting).length;
  if(incomplete)panel.append(el("p",incomplete+" transfert(s) incomplet(s). Sélectionne à nouveau le même fichier et la même qualité.","family-album-status"));
  if(!photos.length){panel.append(el("p","Ajoute les premiers souvenirs de cet album.","memory-empty"));return;}
  if(data.coverVersion===1&&a.canSetCover)panel.append(button("Choisir la couverture",()=>chooseCover(a,photos),"family-secondary"));
  const grid=el("div",undefined,"family-photo-grid");panel.append(grid);
  photos.forEach((p,i)=>{const tile=button("",()=>openViewer(photos,i),"family-photo-tile");tile.setAttribute("aria-label","Voir la photo "+(i+1)+" sur "+photos.length);tile.append(thumbnail(p,"family-photo-thumbnail"));if(albumCover(a,photos)?.id===p.id)tile.append(el("small","Couverture","family-cover-label"));grid.append(tile);});
 }
 function chooseCover(a,photos){
  if(busy||!current()||!a.canSetCover||data.coverVersion!==1)return;
  const m=messageBox("Choisir la couverture","Sélectionne la photo qui représentera cet album.");if(!m)return;
  let choice=albumCover(a,photos)?.id;
  const grid=el("div",undefined,"family-photo-grid family-cover-grid"),tiles=[];
  const selection=el("p","","family-cover-selection");selection.setAttribute("role","status");selection.setAttribute("aria-live","polite");
  for(const [i,p] of photos.entries()){
   const tile=button("",()=>{choice=p.id;update();},"family-photo-tile");
   tile.setAttribute("aria-label","Photo "+(i+1));const mark=el("span","✓ Sélectionnée","family-cover-check");mark.setAttribute("aria-hidden","true");tile.append(thumbnail(p,"family-photo-thumbnail"),mark);tiles.push([p,tile,mark]);grid.append(tile);
  }
  function update(){for(const [p,tile,mark] of tiles){const selected=p.id===choice;tile.setAttribute("aria-pressed",String(selected));mark.hidden=!selected;}const n=photos.findIndex(p=>p.id===choice)+1;selection.textContent=n?"Photo "+n+" sur "+photos.length+" sélectionnée":"Choisis une photo.";}
  update();m.content.append(selection,grid);m.actions.replaceChildren();
  dialogAction(m,"Valider",()=>{const p=photos.find(p=>p.id===choice);if(p)void saveCover(a,p);});
  dialogAction(m,"Annuler",closeMessage,"family-secondary");
 }
 async function saveCover(a,p){
  if(!a.canSetCover||data.coverVersion!==1)return;
  await run(async()=>{messageBox("Couverture de l’album","Enregistrement…",true);await api.setCover(a,p);
   try{await refresh()}catch(e){if(e?.status===401||e?.status===403)throw e;result("Couverture enregistrée","Actualise les albums pour afficher le changement.","warning");return;}
   result("Couverture enregistrée","La photo représente désormais cet album.","success");
  });
 }
 function clearPicker(){
  const input=view.picker;if(!input)return;view.picker=null;input.onchange=null;input.remove();
 }
 function pickPhotos(container,onSelected,camera=false){
  clearPicker();
  const input=el("input");input.type="file";input.multiple=!camera;if(camera)input.setAttribute("capture","environment");input.accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";input.hidden=true;
  view.picker=input;
  input.addEventListener("cancel",()=>{if(view.picker===input)clearPicker();});
  input.onchange=()=>{
   if(view.picker!==input)return;
   const alive=current()&&input.isConnected,files=Array.from(input.files||[]);
   clearPicker();if(alive&&files.length)onSelected(files);
  };
  container.append(input);
  try{input.click();}catch{clearPicker();result("Sélection indisponible","Réessaie d’ajouter tes photos depuis l’album.");}
 }
 function openUpload(a,camera=false){
  if(busy||!current())return;
  // Close the creation confirmation before opening the native picker. Its queued close event
  // must never remove a subsequent selection confirmation.
  const previous=view.message;
  if(previous?.dialog.open){view.message=null;previous.dialog.close();}
  pickPhotos(host,files=>{if(current()&&selected===a.id)confirmUpload(a,files);},camera);
 }
 function confirmUpload(a,files){
  const m=messageBox("Photos sélectionnées","Tes originaux restent sur ton appareil.");if(!m)return;
  const original=el("input");original.type="checkbox";
  const advanced=el("details");advanced.append(el("summary","Options avancées"),field("Conserver la qualité originale lorsque possible",original));
  const limits=el("p","10 photos par sélection · JPEG, PNG, WebP · source 25 Mo et 64 mégapixels maximum. Copie JPEG 2 Mo maximum, sans métadonnées ni animation.","album-local-notice");
  original.onchange=()=>{limits.textContent=original.checked?"10 photos par sélection · JPEG, PNG, WebP · original 5 Mo et 40 mégapixels maximum. Les métadonnées du fichier sont conservées.":"10 photos par sélection · JPEG, PNG, WebP · source 25 Mo et 64 mégapixels maximum. Copie JPEG 2 Mo maximum, sans métadonnées ni animation.";};
  advanced.append(limits,el("small",quotaText(),"album-local-notice"));
  const selection=el("p","","family-photo-selection");
  const choose=button("Modifier la sélection",()=>pickPhotos(m.content,next=>{if(view.message===m&&m.dialog.open){files=next;updateSelection();}}),"family-secondary");
  const upload=button("Envoyer les photos",()=>{if(!files.length||files.length>BATCH_MAX)return;const quality=original.checked?"original":"optimized";void run(()=>transferPhotos(a,files,quality));},"portal-message-primary");
  function updateSelection(){selection.textContent=files.length+" photo(s) sélectionnée(s)"+(files.length>BATCH_MAX?" — sélectionne dix photos maximum à la fois.":"");upload.hidden=!files.length||files.length>BATCH_MAX;}
  // PC : dépôt de fichiers dans la fenêtre de confirmation ; mobile : sélecteur natif inchangé.
  const drop=el("div","Sur PC : glisse ici tes photos depuis l’explorateur de fichiers.","family-album-drop");
  drop.tabIndex=0;drop.setAttribute("role","group");drop.setAttribute("aria-label","Zone de dépôt de photos");
  for(const name of ["dragenter","dragover"])drop.addEventListener(name,e=>{e.preventDefault();e.stopPropagation();if(e.dataTransfer)e.dataTransfer.dropEffect="copy";drop.classList.add("dragging")});
  for(const name of ["dragleave","drop"])drop.addEventListener(name,e=>{e.preventDefault();e.stopPropagation();drop.classList.remove("dragging")});
  drop.addEventListener("drop",e=>{
   if(!current()||busy||view.message!==m||!m.dialog.open)return;
   const items=[...(e.dataTransfer?.items||[])];
   if(items.some(item=>item.kind!=="file"||(typeof item.webkitGetAsEntry==="function"&&item.webkitGetAsEntry()?.isDirectory))){selection.textContent="Dépose uniquement des fichiers photos, pas de dossier.";return;}
   const next=[...(e.dataTransfer?.files||[])];
   if(!next.length)return;
   files=next;updateSelection();
  });
  drop.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose.click()}});
  updateSelection();
  m.content.append(selection,choose,drop,advanced);
  m.actions.replaceChildren(upload);dialogAction(m,"Annuler",closeMessage,"family-secondary");
 }
 async function transferPhotos(a,files,quality){
  if(!files.length||files.length>BATCH_MAX)return;
   let added=0,duplicates=0,skipped=[],pendingThumbs=0;
   const summary=()=>added+" photo(s) transférée(s) et vérifiée(s), "+duplicates+" déjà présente(s)."+(skipped.length?" "+skipped.length+" photo(s) non ajoutée(s) : "+skipped.join(" ; ")+".":"")+(pendingThumbs?" "+pendingThumbs+" miniature(s) à préparer ultérieurement.":"");
   for(const [i,source] of files.entries()){
    if(!current())return;
    let f;
    try{
     progress("Préparation de la photo "+(i+1)+" / "+files.length+" : "+source.name+"…");
     const issue=photoIssue(source,quality);if(issue)throw Error(issue);
     f=quality==="optimized"?await optimizePhoto(source):source;
    }catch(e){if(!current())return;skipped.push(source.name+" : "+(e?.message||"Préparation impossible."));continue;}
    if(!current())return;
    try{
     progress("Envoi de la photo "+(i+1)+" / "+files.length+" vers Google Drive…");
     const r=await api.upload(a.id,f,photoMime(f));if(!current())return;
     if(r.duplicate)duplicates++;else added++;
     if(data.thumbnailVersion>=1&&r.photo.mine&&!r.photo.thumbnailReady){
      try{
       progress("Création de la miniature "+(i+1)+" / "+files.length+"…");
       const miniature=await makePhotoThumbnail(f);
       if(!current())return;
       await api.uploadThumbnail(r.photo,miniature);
      }catch(e){if(!current())return;if(e?.status===401||e?.status===403)throw e;pendingThumbs++;}
     }
    }catch(e){if(!current())return;if(e.status===401||e.status===403)throw e;const reason=e?.name==="TimeoutError"?"Délai de connexion dépassé.":e instanceof TypeError?"Connexion au stockage impossible. Vérifie le réseau.":e.message||"transfert non confirmé";const message=summary()+" Arrêt sur "+source.name+" : "+reason+" "+(files.length-i-1)+" fichier(s) suivant(s) non envoyé(s).";try{await refresh()}catch(err){if(err?.status===401||err?.status===403)throw err;result("Transfert interrompu",message+" Réessaie le chargement pour vérifier les fichiers déjà reçus.","error");return;}result("Transfert interrompu",message,"error");return;}
   }
   const message=summary(),title=skipped.length?(added||duplicates?"Transfert terminé avec des photos non ajoutées":"Aucune photo ajoutée"):"Transfert terminé";
   if(added||duplicates){try{await refresh()}catch(err){if(err?.status===401||err?.status===403)throw err;result(title,message+" Réessaie le chargement pour afficher les photos.","warning");return;}}
   result(title,message,skipped.length||pendingThumbs?"warning":"success");
 }
 function release(url){if(view.urls.delete(url))URL.revokeObjectURL(url);}
 function openViewer(photos,start){
  if(!current()||busy)return;
  const d=el("dialog",undefined,"family-gallery-viewer");view.dialog=d;d.setAttribute("aria-label","Visionneuse photo");
  const count=el("span"),close=button("Fermer",()=>d.close(),"family-viewer-close"),head=el("div",undefined,"family-viewer-header");head.append(count,close);
  const stage=el("div",undefined,"family-viewer-stage"),previewImg=el("img"),img=el("img"),feedback=el("p","","family-viewer-feedback");previewImg.alt=img.alt="";previewImg.hidden=img.hidden=feedback.hidden=true;feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");stage.append(previewImg,img,feedback);
  const info=el("p","","family-viewer-info");info.hidden=true;
  let index=start,seq=0,url=null,playing=false,timer=null,statusTimer=null,slowTimer=null,reading=false,touchX=null,touchY=null;
  const viewerController=new AbortController();
  const viewerApi=createFamilyAlbumApi({user,signal:viewerController.signal,current:()=>alive()});
  const photoWindow=createPhotoWindow(p=>viewerApi.read(p),{readBatch:data.photoBatchVersion===1?ps=>viewerApi.readBatch(ps):null,onError:e=>{if(alive()&&(e?.status===401||e?.status===403))fail(e,true);}});
  const album=data.albums.find(a=>a.id===photos[start].album);
  const saveData=()=>globalThis.navigator?.connection?.saveData||/^(slow-)?2g$/.test(globalThis.navigator?.connection?.effectiveType||"");
  function nearby(){
   const n=photos.length,indices=[index,(index+n-1)%n];if(!saveData())indices.push((index+1)%n,(index+2)%n);
   return [...new Set(indices)].map(i=>photos[i]);
  }
  function prefetch(){if(!alive()||saveData())return;const n=photos.length;const next=photos[(index+1)%n];if(data.photoBatchVersion===1&&photoWindow.status(next)!=="missing")return;for(const i of new Set([(index+1)%n,(index+2)%n]))if(i!==index)void photoWindow.get(photos[i],1).catch(()=>{});}
  const shutdown=()=>{clearStatusTimers();photoWindow.close();viewerController.abort();};view.closeViewer=shutdown;
  const controls=el("div",undefined,"family-viewer-controls");
  const prev=button("‹",()=>move(-1)),next=button("›",()=>move(1)),play=button("Diaporama",()=>{playing=!playing;play.textContent=playing?"Pause":"Diaporama";schedule();}),details=button("Infos",()=>{info.hidden=!info.hidden;}),zoom=button("Zoom",()=>{const enlarged=stage.className.includes("family-viewer-zoom");stage.className=enlarged?"family-viewer-stage":"family-viewer-stage family-viewer-zoom";zoom.textContent=enlarged?"Zoom":"Réduire";if(!enlarged){playing=false;play.textContent="Diaporama";stop();}}),download=button("Télécharger",()=>{if(!url||reading)return;const link=el("a");link.href=url;link.download=photos[index].name;link.hidden=true;host.append(link);link.click();link.remove();});
  prev.setAttribute("aria-label","Photo précédente");next.setAttribute("aria-label","Photo suivante");controls.append(prev,play,next,zoom,details,download);
  const remove=button("Supprimer",()=>{const p=photos[index];if(reading||!p.mine||data.deletionVersion!==1)return;d.close();confirmRemoval(p,false);},"family-danger");remove.hidden=true;controls.append(remove);
  const retryPhoto=button("Réessayer",()=>void load(),"family-viewer-retry");retryPhoto.hidden=true;controls.append(retryPhoto);
  if(data.coverVersion===1&&album?.canSetCover)controls.append(button("Définir comme couverture",()=>{const p=photos[index];d.close();void saveCover(album,p);},"family-viewer-cover"));
  d.append(head,stage,info,controls);
  const alive=()=>current()&&view.dialog===d&&d.open;
  const stop=()=>{if(timer!==null){clearTimeout(timer);timer=null;}};
  function clearStatusTimers(){if(statusTimer!==null){clearTimeout(statusTimer);statusTimer=null;}if(slowTimer!==null){clearTimeout(slowTimer);slowTimer=null;}}
  function schedule(){stop();if(playing&&alive()&&!reading&&photos.length>1)timer=setTimeout(()=>move(1,true),4500);}
  function move(delta,loop=false){if(!alive())return;const n=loop?(index+delta+photos.length)%photos.length:index+delta;if(n>=0&&n<photos.length){index=n;void load();}}
  async function load(){
   stop();stage.className="family-viewer-stage";zoom.textContent="Zoom";zoom.disabled=true;const p=photos[index],id=++seq;reading=true;count.textContent=(index+1)+" / "+photos.length;prev.disabled=index===0;next.disabled=index===photos.length-1;download.disabled=true;remove.hidden=data.deletionVersion!==1||!p.mine;remove.disabled=true;
   const description=p.name+" · Ajoutée par "+who(p.contributorUid,p.mine)+" · "+(p.size/1000).toFixed(1)+" Ko";info.textContent=description;
   const clock=()=>globalThis.performance?.now()??Date.now(),started=clock();
   clearStatusTimers();retryPhoto.hidden=true;img.onerror=null;img.hidden=true;img.removeAttribute("src");previewImg.hidden=true;previewImg.removeAttribute("src");
   if(url){release(url);url=null;}const preview=thumbCache.get(p.id);if(preview){previewImg.src=preview;previewImg.hidden=false;}
   feedback.hidden=!!preview;feedback.textContent="Chargement de la photo…";
   const relevant=()=>alive()&&id===seq;
   statusTimer=setTimeout(()=>{if(relevant()){feedback.hidden=false;feedback.textContent=preview?"Aperçu provisoire · chargement de la photo…":"Chargement de la photo…";}},650);
   slowTimer=setTimeout(()=>{if(relevant()){feedback.hidden=false;feedback.textContent=preview?"Connexion lente · miniature affichée en attendant la photo.":"Connexion lente · la photo est toujours en cours de chargement."; }},12000);
   photoWindow.window(nearby());
   const source=photoWindow.status(p);const sourceLabel=source==="ready"?"cache mémoire":source==="pending"?"préchargement en cours":"lecture réseau";
   try{
    const blob=await photoWindow.get(p);if(!relevant())return;
    const received=clock();url=URL.createObjectURL(blob);view.urls.add(url);img.src=url;prefetch();
    // Keep the miniature visible until the full image has actually decoded.
    if(typeof img.decode==="function")await img.decode();
    if(!relevant())return;
    info.textContent=description+" · "+sourceLabel+" · Attente "+((received-started)/1000).toFixed(2)+" s · Décodage "+((clock()-received)/1000).toFixed(2)+" s";
    clearStatusTimers();img.hidden=false;previewImg.hidden=true;previewImg.removeAttribute("src");feedback.hidden=true;feedback.textContent="";download.disabled=false;zoom.disabled=false;
   }
   catch(e){if(!relevant())return;if(e?.status===401||e?.status===403){fail(e,true);return;}
    info.textContent=description+" · "+sourceLabel+" · Échec après "+((clock()-started)/1000).toFixed(2)+" s";
    clearStatusTimers();photoWindow.forget(p);img.hidden=true;feedback.hidden=false;feedback.textContent=preview?"Photo de qualité indisponible · miniature affichée.":"Photo indisponible. Réessaie ou passe à la suivante.";retryPhoto.hidden=false;playing=false;play.textContent="Diaporama";
   }
   finally{if(alive()&&id===seq){reading=false;remove.disabled=false;prev.disabled=index===0;next.disabled=index===photos.length-1;schedule();}}
  }
  play.disabled=photos.length<2;
  d.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();move(-1);}if(e.key==="ArrowRight"){e.preventDefault();move(1);}});
  stage.addEventListener("touchstart",e=>{if(e.touches.length===1){touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;}else touchX=null;},{passive:true});
  stage.addEventListener("touchend",e=>{if(touchX===null||!e.changedTouches.length||stage.className.includes("family-viewer-zoom"))return;const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;touchX=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);},{passive:true});
  d.addEventListener("close",()=>{stop();seq++;shutdown();previewImg.removeAttribute("src");if(view.closeViewer===shutdown)view.closeViewer=null;img.removeAttribute("src");if(url)release(url);d.remove();if(view.dialog===d)view.dialog=null;},{once:true});
  host.append(d);try{d.showModal();close.focus();void load();}catch(e){shutdown();if(view.closeViewer===shutdown)view.closeViewer=null;d.remove();view.dialog=null;result("Aperçu indisponible","Réessaie.");}
 }

 void (async()=>{try{data=await api.list();if(!current())return;try{names=await readFamilyNames(user)}catch{/* No access to names: generic labels, no UID displayed. */}if(!current())return;draw();state("");}catch(e){fail(e);if(current())panel.append(button("Réessayer",mount));}})();
}
observeIdentity(user=>{identity=user;ready=true;mount()});
window.addEventListener("family-albums-open",mount);
window.addEventListener("family-albums-close",dispose);
window.addEventListener("pagehide",()=>{dispose();const host=document.getElementById("familyAlbums");if(host)host.replaceChildren(el("p","Reconnexion aux albums familiaux…"));});
window.addEventListener("pageshow",e=>{if(e.persisted)mount();});

