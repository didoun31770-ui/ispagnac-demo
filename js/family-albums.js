import {observeIdentity} from "./firebase-auth.js";
import {readFamilyNames} from "./firebase-family-profiles.js";
import {photoMime,photoIssue,optimizePhoto,BATCH_MAX} from "./atc-photo-optimize.mjs?v=2";
import {createFamilyAlbumApi,groupFamilyAlbums,periodText,FamilyAlbumError} from "./family-albums-api.mjs?v=2";

let identity=null,ready=false,active=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn,cls)=>{const b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
const field=(label,input)=>{const l=el("label",label);l.append(input);return l};
function dispose(){
 if(!active)return;const view=active;active=null;view.controller.abort();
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
 const panel=el("div");host.append(panel);
 const who=(uid,mine)=>mine?"Moi":names[uid]||"Membre de la famille";
 const state=text=>{if(current()){status.textContent=text;if(albumFeedback)albumFeedback.textContent=text;}};
 function messageBox(title,text,working=false){
  if(active!==view||!host.isConnected||identity!==user)return;
  let m=view.message;
  if(!m){
   const dialog=el("dialog",undefined,"portal-message-box family-album-message"),heading=el("h2"),body=el("p"),bar=el("progress",undefined,"family-upload-progress"),actions=el("div",undefined,"portal-message-actions");
   bar.setAttribute("aria-label","Transfert en cours");
   body.setAttribute("role","status");body.setAttribute("aria-live","polite");dialog.tabIndex=-1;
   const close=button("J’ai compris",()=>dialog.close(),"portal-message-primary");
   actions.append(close);dialog.append(heading,body,bar,actions);
   m={dialog,heading,body,bar,actions,close,working:false};view.message=m;
   dialog.addEventListener("cancel",e=>{if(m.working)e.preventDefault();});
   dialog.addEventListener("close",()=>{dialog.remove();if(view.message===m)view.message=null;},{once:true});
   host.append(dialog);
  }
  m.working=working;m.heading.textContent=title;m.dialog.setAttribute("aria-label",title);m.body.textContent=text;m.close.hidden=working;m.actions.hidden=working;m.bar.hidden=!working;
  if(!m.dialog.open){try{m.dialog.showModal();m.dialog.focus();}catch{m.dialog.remove();view.message=null;state(text);return;}}
  if(!working)m.close.focus();
  if(current()){if(albumFeedback)albumFeedback.textContent="";status.textContent="";}
 }
 function progress(text){messageBox("Ajout des photos",text,true);}
 function result(title,text){messageBox(title,text,false);}

 function fail(e,interactive=false){
  if(!current())return;
  if(e?.status===403||e?.status===401){
   if(view.dialog?.open)view.dialog.close();view.dialog?.remove();for(const url of view.urls)URL.revokeObjectURL(url);view.urls.clear();
   if(view.message?.dialog.open)view.message.dialog.close();view.message?.dialog.remove();view.message=null;
   controller.abort();albumFeedback=null;host.replaceChildren(status);status.hidden=false;status.textContent="Accès aux albums partagés réservé aux comptes habilités pour le pilote.";
   host.append(button("Réessayer",mount));if(interactive)result("Accès non autorisé","Ce compte n’est pas habilité à accéder aux albums partagés du pilote. Réessaie avec un compte habilité.");return;
  }
  const text=e?.message||"Opération non confirmée. Réessaie.";if(interactive)result("Opération non aboutie",text);else state(text);
 }
 function lock(value){
  busy=value;
  for(const n of panel.querySelectorAll("button,input,select")){if(value){n.dataset.wasDisabled=n.disabled?"1":"0";n.disabled=true;}else{n.disabled=n.dataset.wasDisabled==="1";delete n.dataset.wasDisabled;}}
 }
 async function run(fn){if(!current()||busy)return;lock(true);try{await fn()}catch(e){fail(e,true)}finally{if(current())lock(false)}}
 async function refresh(message=""){
  const next=await api.list();if(!current())return;
  data=next;if(selected&&!data.albums.some(a=>a.id===selected))selected=null;
  draw();state(message);
 }
 function createForm(){
  const section=el("section",undefined,"memory-compose memory-album");
  const details=el("details",undefined,"album-create");details.append(el("summary","+ Créer un album de séjour"));
  const title=el("input");title.maxLength=100;title.required=true;title.placeholder="Ex. Vacances en famille";
  const year=el("input");year.type="text";year.inputMode="numeric";year.maxLength=4;year.placeholder="Ex. 2023";
  const start=el("input"),end=el("input");start.type=end.type="date";
  const advanced=el("details");advanced.append(el("summary","Préciser les dates (facultatif)"));
  const dates=el("div",undefined,"album-date-fields");dates.append(field("Date de début",start),field("Date de fin",end));advanced.append(dates,button("Effacer les dates précises",()=>{start.value=end.value=""},"album-clear-dates"));
  const create=button("Créer l’album",()=>run(async()=>{
   if(!title.value.trim()){result("Titre de l’album","Veuillez renseigner le titre de l’album.");return;}
   if(start.validity.badInput||end.validity.badInput)throw Error("Vérifie les dates ou laisse-les vides.");
   messageBox("Création de l’album","Enregistrement dans le stockage familial…",true);
   const created=await api.create({title:title.value,year:year.value,start:start.value,end:end.value});
   if(!current())return;selected=created.album.id;await refresh();messageBox(created.duplicate?"Album déjà existant":"Album créé","Tu peux maintenant ajouter tes photos.");
  }),"primary");
  details.append(field("Titre de l’album (obligatoire)",title),field("Année du séjour (facultative)",year),el("small","Indique l’année si tu la connais.","album-local-notice"),advanced,create);section.append(details);return section;
 }
 function quota(){
  const q=data.quota;if(!q)return null;
  return el("p",q.albums+" / "+q.maxAlbums+" albums · "+q.count+" / "+q.maxCount+" photos · "+(q.bytes/1e6).toFixed(2)+" / "+(q.maxBytes/1e6).toFixed(0)+" Mo","family-album-quota");
 }
 function draw(){
  if(!current())return;albumFeedback=null;status.hidden=false;panel.replaceChildren(el("p","Stockage partagé Google Drive · pilote","album-local-notice"));
  const toolbar=el("div",undefined,"family-album-toolbar");
  if(selected)toolbar.append(button("‹ Tous les albums",()=>{selected=null;draw();state("");}));
  toolbar.append(button("Actualiser",()=>run(()=>refresh("Albums actualisés."))));panel.append(toolbar);
  const album=data.albums.find(a=>a.id===selected);
  if(album){drawAlbum(album);return;}
  panel.append(createForm());const q=quota();if(q)panel.append(q);
  if(!data.albums.length){panel.append(el("p","Aucun album familial pour l’instant.","memory-empty"));return;}
  for(const [year,albums] of groupFamilyAlbums(data.albums)){
   panel.append(el("h3",year?String(year):"Année à préciser","album-year-heading"));
   const grid=el("div",undefined,"family-album-grid");
   for(const a of albums){
    const count=data.photos.filter(p=>p.album===a.id&&p.complete).length;
    const card=button("",()=>{selected=a.id;draw();state("");},"family-album-card");
    card.append(el("strong",a.name),el("small",[periodText(a),count+" photo"+(count===1?"":"s")].filter(Boolean).join(" · ")));
    if(!a.folderReady)card.append(el("small","Création à terminer"));
    grid.append(card);
   }panel.append(grid);
  }
 }
 function drawAlbum(a){
  const section=el("section",undefined,"family-album-detail");section.append(el("h3",a.name),el("small",[a.year||"Année à préciser",periodText(a),"Créé par "+who(a.creatorUid,a.mine)].filter(Boolean).join(" · ")));
  if(!a.folderReady){
   section.append(el("p","La création du dossier n’est pas encore confirmée."),button("Reprendre la création",()=>run(async()=>{await api.create({title:a.name,year:a.year?String(a.year):"",start:a.start||"",end:a.end||""});await refresh("Dossier vérifié.");}),"primary"));panel.append(section);return;
  }
  const input=el("input");input.type="file";input.multiple=true;input.accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
  const mode=el("select");for(const [v,label] of [["optimized","Optimisée (2 Mo maximum)"],["original","Original (5 Mo maximum)"]]){const opt=el("option",label);opt.value=v;mode.append(opt);}
  mode.value="optimized";
  const hint=el("small","Copie JPEG, 2 560 px maximum ; métadonnées et transparence non conservées. Source de 25 Mo maximum. L’original reste sur ton appareil.","album-local-notice");
  mode.onchange=()=>{hint.textContent=mode.value==="optimized"?"Copie JPEG, 2 560 px maximum ; métadonnées et transparence non conservées. L’original reste sur ton appareil.":"Fichier inchangé, 40 mégapixels maximum.";};
  const selection=el("p","Aucune photo sélectionnée.","family-photo-selection");
  const feedback=el("p","","family-album-status family-upload-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");albumFeedback=feedback;status.hidden=true;
  input.onchange=()=>{const files=Array.from(input.files||[]);selection.textContent=files.length?files.length+" photo(s) sélectionnée(s) · "+(files.reduce((sum,f)=>sum+(Number(f.size)||0),0)/1e6).toFixed(2)+" Mo":"Aucune photo sélectionnée.";state("");};
  const upload=button("Ajouter les photos",()=>{
   const files=Array.from(input.files||[]),quality=mode.value;void run(async()=>{
   if(!files.length){result("Aucune photo sélectionnée","Choisis au moins une photo, puis appuie sur Ajouter les photos.");return;}
   if(files.length>BATCH_MAX){result("Trop de photos","Sélectionne dix photos maximum à la fois.");return;}
   upload.textContent="Transfert en cours…";let added=0,duplicates=0,skipped=[];
   const summary=()=>added+" photo(s) transférée(s) et vérifiée(s), "+duplicates+" déjà présente(s)."+(skipped.length?" "+skipped.length+" photo(s) non ajoutée(s) : "+skipped.join(" ; ")+".":"");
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
    }catch(e){if(!current())return;if(e.status===401||e.status===403)throw e;const reason=e?.name==="TimeoutError"?"Délai de connexion dépassé.":e instanceof TypeError?"Connexion au stockage impossible. Vérifie le réseau.":e.message||"transfert non confirmé";const message=summary()+" Arrêt sur "+source.name+" : "+reason+" "+(files.length-i-1)+" fichier(s) suivant(s) non envoyé(s).";try{await refresh()}catch(err){if(err?.status===401||err?.status===403)throw err;result("Transfert interrompu",message+" Actualise les albums pour vérifier les fichiers déjà reçus.");return;}result("Transfert interrompu",message);return;}
   }
   const message=summary(),title=skipped.length?(added||duplicates?"Transfert terminé avec des photos non ajoutées":"Aucune photo ajoutée"):"Transfert terminé";
   if(added||duplicates){try{await refresh()}catch(err){if(err?.status===401||err?.status===403)throw err;result(title,message+" Actualise les albums pour afficher les photos.");return;}}
   result(title,message);
  }).finally(()=>{if(current()&&upload.isConnected)upload.textContent="Ajouter les photos";});},"primary");
  section.append(field("Qualité de stockage",mode),hint,field("Sélectionner les photos (10 maximum)",input),selection,upload,feedback);panel.append(section);
  const q=quota();if(q)panel.append(q);
  const photos=data.photos.filter(p=>p.album===a.id);
  if(!photos.length){panel.append(el("p","Aucune photo dans cet album.","memory-empty"));return;}
  const list=el("section",undefined,"family-photo-list");
  for(const p of photos){
   const row=el("div",undefined,"family-photo-row");
   row.append(el("strong",p.name),el("small","Ajoutée par "+who(p.contributorUid,p.mine)+" · "+(p.size/1000).toFixed(1)+" Ko"));
   if(p.complete){
    const actions=el("div",undefined,"family-photo-actions");
    actions.append(button("Aperçu",()=>run(()=>showPhoto(p,false))),button("Télécharger",()=>run(()=>showPhoto(p,true))));row.append(actions);
   }else row.append(el("small","Transfert incomplet : sélectionne à nouveau le même fichier et la même qualité."));
   list.append(row);
  }
  panel.append(list);
 }
 function release(url){if(view.urls.delete(url))URL.revokeObjectURL(url);}
 async function showPhoto(p,download){
  state("Lecture privée de la photo…");const blob=await api.read(p);if(!current())return;
  const url=URL.createObjectURL(blob);view.urls.add(url);
  if(download){
   const link=el("a");link.href=url;link.download=p.name;link.hidden=true;host.append(link);link.click();link.remove();setTimeout(()=>release(url),30000);state("Fichier vérifié, téléchargement proposé.");return;
  }
  const d=el("dialog",undefined,"family-photo-preview");view.dialog=d;d.setAttribute("aria-label","Aperçu de "+p.name);
  const img=el("img");img.src=url;img.alt=p.name;
  d.append(el("h3",p.name),img,button("Fermer",()=>d.close(),"primary"));
  d.addEventListener("close",()=>{img.removeAttribute("src");release(url);d.remove();if(view.dialog===d)view.dialog=null;},{once:true});
  host.append(d);try{d.showModal();}catch(e){release(url);d.remove();view.dialog=null;throw e;}state("Photo vérifiée.");
 }
 void (async()=>{try{data=await api.list();if(!current())return;try{names=await readFamilyNames(user)}catch{/* No access to names: generic labels, no UID displayed. */}if(!current())return;draw();state("");}catch(e){fail(e);if(current())panel.append(button("Réessayer",mount));}})();
}
observeIdentity(user=>{identity=user;ready=true;mount()});
window.addEventListener("family-albums-open",mount);
window.addEventListener("family-albums-close",dispose);
window.addEventListener("pagehide",()=>{dispose();const host=document.getElementById("familyAlbums");if(host)host.replaceChildren(el("p","Reconnexion aux albums familiaux…"));});
window.addEventListener("pageshow",e=>{if(e.persisted)mount();});
