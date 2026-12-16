import { photoMime, photoIssue, optimizePhoto, BATCH_MAX } from "./atc-photo-optimize.mjs?v=1";
import { observeIdentity } from "./firebase-auth.js?v=1256";
const ORIGIN="https://ispagnac.latelierdescuriosites.fr";
const HOST="https://atc-documents.wispy-dust-cc1c.workers.dev";
const start=document.getElementById("start"),probe=document.getElementById("probe"),folder=document.getElementById("folder");
const identity=document.getElementById("identity"),status=document.getElementById("status");
const pilot=document.getElementById("pilot"),fileInput=document.getElementById("pilot-file"),pilotStatus=document.getElementById("pilot-status");
const docFile=document.getElementById("doc-file"),docCategory=document.getElementById("doc-category"),docUpload=document.getElementById("doc-upload"),docList=document.getElementById("doc-list"),docStatus=document.getElementById("doc-status"),docQuota=document.getElementById("doc-quota"),documents=document.getElementById("documents");
const categories={notices:"Notices et garanties",factures:"Factures",maison:"Maison et entretien",autres:"Autres documents",pilote:"Pilote"};
const albumName=document.getElementById("album-name"),albumSelect=document.getElementById("album-select"),albumCreate=document.getElementById("album-create"),photoFile=document.getElementById("photo-file"),photoUpload=document.getElementById("photo-upload"),photoList=document.getElementById("photo-list"),photoStatus=document.getElementById("photo-status"),photoQuota=document.getElementById("photo-quota"),photoItems=document.getElementById("photo-items"),photoPreview=document.getElementById("photo-preview"),photoImage=document.getElementById("photo-image"),photoClose=document.getElementById("photo-close");
let photoData={albums:[],photos:[]},previewUrl=null;
const albumYear=document.getElementById("album-year"),albumYears=document.getElementById("album-years"),albumYearInfo=document.getElementById("album-year-info");
const movePanel=document.getElementById("album-move-panel"),moveYear=document.getElementById("album-move-year"),moveButton=document.getElementById("album-move");
const currentYear=new Date().getFullYear();
albumYear.value=String(currentYear);albumYear.max=moveYear.max=String(currentYear+1);
const validYear=y=>Number.isSafeInteger(y)&&y>=1800&&y<=currentYear+1;
const yearInput=el=>el.validity.badInput?null:el.value===""?"undated":validYear(Number(el.value))?String(Number(el.value)):null;
const selectedAlbum=()=>photoData.albums.find(a=>a.id===albumSelect.value);
const selectedReady=()=>photoData.albums.some(a=>a.id===albumSelect.value&&a.folderReady!==false&&!a.moving);
function syncMove(){
 const a=selectedAlbum();moveYear.value=a?.moving?(a.moveTarget==="undated"?"":a.moveTarget):a?.year??"";
}
const photoMimes={"jpg":"image/jpeg","jpeg":"image/jpeg","png":"image/png","webp":"image/webp"};
const photoMode=document.getElementById("photo-mode"),photoModeInfo=document.getElementById("photo-mode-info");
let prepared=new Map();
const selectedPhotos=()=>Array.from(photoFile.files);
const validSelection=()=>selectedPhotos().length>0&&selectedPhotos().length<=BATCH_MAX&&!selectedPhotos().some(f=>photoIssue(f,photoMode.value));
const validKey=id=>typeof id==="string"&&/^[a-f0-9]{64}$/.test(id);
let user=null,revision=0,busy=false;
const validFile=f=>f && f.size>=5 && f.size<=5000000 && /\.pdf$/i.test(f.name);
const showPilot=m=>{pilotStatus.textContent=m;};
const update=()=>{
 start.disabled=probe.disabled=folder.disabled=fileInput.disabled=busy||!user||location.origin!==ORIGIN;
 pilot.disabled=fileInput.disabled||!validFile(fileInput.files[0]);
 docFile.disabled=docCategory.disabled=docList.disabled=fileInput.disabled;
 docUpload.disabled=docFile.disabled||!validFile(docFile.files[0]);
 for(const b of documents.querySelectorAll("button"))b.disabled=busy||!user;
 const off=busy||!user||location.origin!==ORIGIN;
 photoList.disabled=albumName.disabled=albumSelect.disabled=off;
 albumYear.disabled=off||photoData.albumYearVersion!==2;
 albumCreate.disabled=off||photoData.albumYearVersion!==2||!albumName.value.trim()||!yearInput(albumYear);
 const a=selectedAlbum();movePanel.hidden=photoData.albumYearVersion!==2||!a?.managed||a.folderReady!==true;
 moveYear.disabled=off||movePanel.hidden||a?.moving===true;
 moveButton.disabled=off||movePanel.hidden||!yearInput(moveYear)||(!a?.moving&&yearInput(moveYear)===(a?.year?String(a.year):"undated"));
 moveButton.textContent=a?.moving?"Reprendre le reclassement":"Reclasser cet album";
 photoMode.disabled=photoFile.disabled=off||!photoData.albumYearVersion||!validKey(albumSelect.value)||!selectedReady();
 for(const b of albumYears.querySelectorAll("button"))b.disabled=off;
 photoUpload.disabled=photoFile.disabled||!validSelection();
 for(const b of photoItems.querySelectorAll("button"))b.disabled=off||!selectedReady();

};
const show=m=>{status.textContent=m;};
function validateAuthorization(raw){
 if(typeof raw!=="string"||raw.length>8192)throw Error("URL");
 const u=new URL(raw);
 const p=u.searchParams;
 if(u.origin!=="https://accounts.google.com"||u.pathname!=="/o/oauth2/v2/auth"||u.username||u.password||u.hash||
 p.get("redirect_uri")!==HOST+"/oauth/callback"||p.get("response_type")!=="code"||
 p.get("scope")!=="https://www.googleapis.com/auth/drive.file"||p.get("code_challenge_method")!=="S256"||
 !/^[a-f0-9]{64}$/.test(p.get("state")||"")||! /^[A-Za-z0-9_-]{43}$/.test(p.get("code_challenge")||"")||
 !p.get("client_id")||p.get("access_type")!=="offline")throw Error("URL");
 for(const k of ["redirect_uri","response_type","scope","code_challenge_method","state","code_challenge","client_id","access_type"])if(p.getAll(k).length!==1)throw Error("URL");
 return u.href;
}
async function request(action){
 if(busy||!user||location.origin!==ORIGIN)return;
 const current=user,rev=revision;busy=true;update();show(action==="folder"?"Création ou vérification du dossier en cours…":"Vérification en cours…");
 try{
 const token=await current.getIdToken(true);
 if(rev!==revision)return;
 const res=await fetch(HOST+"/oauth/"+action,{method:"POST",headers:{Authorization:"Bearer "+token},credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(60000)});
 if(rev!==revision)return;
 if(res.status===403){show("HTTP 403 — Accès propriétaire refusé.");return;}
 if(res.status===404){show("HTTP 404 — Extension OAuth pas encore déployée.");return;}
 if(res.status===409){show(action!=="start"?"HTTP 409 — Autorisation Google non établie.":"HTTP 409 — Autorisation déjà en cours. Attends son expiration avant un nouvel essai.");return;}
 if(!res.ok){
  let detail="";
  if((action==="probe"||action==="folder")&&res.status===503){
   const labels={"credential-read":"Lecture du raccordement","credential-decrypt":"Déchiffrement du raccordement","refresh-token":"Renouvellement Google","account-check":"Vérification du compte Google","folder-check":"Vérification du dossier Drive","folder-reserve":"Réservation du dossier","folder-create":"Création du dossier Drive"};
   const d=await res.json().catch(()=>null);
   if(d&&Object.hasOwn(labels,d.stage))detail=" Étape : "+labels[d.stage]+(Number.isInteger(d.upstreamStatus)&&d.upstreamStatus>=300&&d.upstreamStatus<=599?" (Google HTTP "+d.upstreamStatus+").":".");
  }
  show("HTTP "+res.status+" — Raccordement indisponible."+detail+(action==="folder"?" Aucun document familial modifié. Tu peux réessayer la même action sans créer de doublon.":" Aucun document modifié."));return;
 }
 const data=await res.json();
 if(rev!==revision)return;
 if(action==="start"){
 const url=validateAuthorization(data.authorizationUrl);
 show("Redirection vers Google…");
 location.assign(url);
 }else if(data.authorized===true&&data.folderVerified===true){
 show(action==="folder"?"HTTP 200 — DOSSIER PRÊT\nATC Documents – Ispagnac : dossier privé vérifié.":"HTTP 200 — RACCORDEMENT VALIDÉ\nCompte Google et dossier privé vérifiés.");
 }else{show("Réponse inattendue. Raccordement non validé.");}
 }catch{if(rev===revision)show(action==="folder"?"Opération interrompue ou passerelle indisponible. Le dossier peut avoir été créé ; réessaie la même action.":"Opération interrompue ou passerelle indisponible. Aucun document modifié.");}
 finally{busy=false;update();}
}
async function transferPilot(){
 const file=fileInput.files[0];
 if(busy||!user||location.origin!==ORIGIN||!validFile(file))return;
 const current=user,rev=revision;busy=true;update();showPilot("Transfert et contrôle de l’intégrité en cours…");
 try{
 const token=await current.getIdToken(true);
 if(rev!==revision)return;
 const res=await fetch(HOST+"/oauth/pilot",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/pdf"},body:file,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(120000)});
 if(rev!==revision)return;
 if(res.status===403){showPilot("HTTP 403 — Accès propriétaire ou dossier privé refusé.");return;}
 if(res.status===404){showPilot("HTTP 404 — Transfert pilote pas encore déployé.");return;}
 if(res.status===409){showPilot("HTTP 409 — Document différent déjà réservé, dossier non prêt ou vérification refusée. Aucun écrasement effectué.");return;}
 if(res.status===413||res.status===415){showPilot("HTTP "+res.status+" — PDF refusé (format ou taille).");return;}
 if(!res.ok){showPilot("HTTP "+res.status+" — Résultat non confirmé. Le fichier peut avoir été déposé ; réessaie uniquement avec le même PDF.");return;}
 const data=await res.json();
 if(rev!==revision)return;
 if(data.uploaded===true&&data.verified===true&&data.bytes===file.size){
  showPilot("HTTP 200 — DOCUMENT TRANSFÉRÉ ET VÉRIFIÉ. "+data.bytes+" octets identiques après relecture depuis Google Drive.");
 }else showPilot("Réponse inattendue : transfert non confirmé.");
 }catch{if(rev===revision)showPilot("Résultat non confirmé. Réessaie uniquement avec le même PDF.");}
 finally{busy=false;update();}
}
const showDoc=m=>{docStatus.textContent=m;};
const readableSize=n=>n<1000?n+" octets":n<1000000?(n/1000).toFixed(1)+" Ko":(n/1000000).toFixed(2)+" Mo";
async function docRequest(action,token,headers={},body){
 return fetch(HOST+"/oauth/doc-"+action,{method:"POST",headers:{Authorization:"Bearer "+token,...headers},body,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(120000)});
}
function renderDocuments(data){
 if(!Array.isArray(data.documents)||data.documents.length>21||!data.quota)throw Error("Liste");
 documents.replaceChildren();
 const q=data.quota;
 if(![q.count,q.maxCount,q.bytes,q.maxBytes].every(Number.isSafeInteger))throw Error("Quota");
 docQuota.textContent=q.count+" / "+q.maxCount+" nouveaux documents · "+readableSize(q.bytes)+" / "+readableSize(q.maxBytes)+" (réservations incluses)";
 for(const d of data.documents){
  if(typeof d.name!=="string"||d.name.length>180||!Number.isSafeInteger(d.size)||d.size<5||d.size>5000000||!Object.hasOwn(categories,d.category)||!(d.id==="pilot"||/^[a-f0-9]{64}$/.test(d.id)))throw Error("Document");
  const li=document.createElement("li"),name=document.createElement("strong"),meta=document.createElement("span");
  name.textContent=d.name;meta.className="doc-meta";meta.textContent=categories[d.category]+" · "+readableSize(d.size)+(typeof d.createdAt==="string"&&Number.isFinite(Date.parse(d.createdAt))?" · "+new Date(d.createdAt).toLocaleDateString("fr-FR"):"")+(d.complete===true?" · Intégrité vérifiée au dépôt":" · Transfert à reprendre avec le même PDF");
  li.append(name,meta);
  if(d.complete===true){const b=document.createElement("button");b.type="button";b.textContent="Télécharger";b.disabled=busy||!user;b.addEventListener("click",()=>downloadDoc(d));li.append(b);}
  documents.append(li);
 }
}
async function loadDocuments(token,rev){
 const res=await docRequest("list",token);
 if(rev!==revision)return false;
 if(!res.ok){documents.replaceChildren();docQuota.textContent="";showDoc("HTTP "+res.status+" — Liste indisponible.");return false;}
 const data=await res.json();if(rev!==revision)return false;renderDocuments(data);return true;
}
async function refreshDocuments(){
 if(busy||!user||location.origin!==ORIGIN)return;
 const current=user,rev=revision;busy=true;update();showDoc("Chargement de la liste…");
 try{const tok=await current.getIdToken(true);if(rev!==revision)return;if(await loadDocuments(tok,rev)&&rev===revision)showDoc("Liste actualisée.");}
 catch{if(rev===revision)showDoc("Liste indisponible.");}
 finally{busy=false;update();}
}
async function uploadDocument(){
 const f=docFile.files[0],cat=docCategory.value;
 if(busy||!user||location.origin!==ORIGIN||!validFile(f)||!Object.hasOwn(categories,cat)||cat==="pilote")return;
 const current=user,rev=revision;busy=true;update();showDoc("Transfert et vérification en cours…");
 try{
 const tok=await current.getIdToken(true);if(rev!==revision)return;
 const res=await docRequest("upload",tok,{"Content-Type":"application/pdf","X-Document-Name":encodeURIComponent(f.name),"X-Document-Category":cat},f);
 if(rev!==revision)return;
 if(!res.ok){
  const messages={400:"Nom ou catégorie refusé.",403:"Accès propriétaire refusé.",404:"Fonction pas encore déployée.",409:"Vérification refusée ; aucun écrasement.",413:"PDF trop volumineux.",415:"PDF invalide.",429:"Limite documentaire atteinte."};
  showDoc("HTTP "+res.status+" — "+(messages[res.status]??"Résultat non confirmé. Tu peux reprendre le même PDF sans doublon."));
  return;
 }
 const data=await res.json();if(rev!==revision)return;
 if(data.verified!==true||data.document?.complete!==true||data.document.size!==f.size)throw Error("Verification");
 docFile.value="";
 const msg=data.duplicate===true?"HTTP 200 — Document déjà enregistré ou transfert repris, intégrité vérifiée.":"HTTP 200 — Document enregistré et intégrité vérifiée.";
 showDoc(msg);
 try{if(await loadDocuments(tok,rev)&&rev===revision)showDoc(msg);else if(rev===revision)showDoc(msg+" Liste à actualiser.");}catch{if(rev===revision)showDoc(msg+" Liste à actualiser.");}
 }catch{if(rev===revision)showDoc("Résultat non confirmé. Reprends le même PDF sans doublon.");}
 finally{busy=false;update();}
}
async function downloadDoc(d){
 if(busy||!user||location.origin!==ORIGIN)return;
 const current=user,rev=revision;busy=true;update();showDoc("Relecture et vérification en cours…");
 try{
 const tok=await current.getIdToken(true);if(rev!==revision)return;
 const res=await docRequest("download",tok,{"X-Document-Id":d.id});
 if(rev!==revision)return;
 if(!res.ok||res.headers.get("Content-Type")!=="application/pdf"){showDoc("HTTP "+res.status+" — Téléchargement non autorisé ou document indisponible.");return;}
 const blob=await res.blob();if(rev!==revision)return;if(blob.size!==d.size)throw Error("Taille");
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=d.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 showDoc("Document vérifié et téléchargement lancé.");
 }catch{if(rev===revision)showDoc("Téléchargement indisponible.");}
 finally{busy=false;update();}
}
const showPhoto=m=>{photoStatus.textContent=m;};
function clearPreview(){
 if(previewUrl)URL.revokeObjectURL(previewUrl);
 previewUrl=null;photoImage.removeAttribute("src");if(photoPreview.open)photoPreview.close();
}
function clearPhotos(){
 clearPreview();photoData={albums:[],photos:[]};albumName.value="";photoFile.value="";prepared.clear();
 albumSelect.replaceChildren(new Option("Choisir un album",""));albumYears.replaceChildren();syncMove();albumYear.value=String(currentYear);albumYearInfo.textContent="Actualise les albums pour créer un dossier annuel.";photoItems.replaceChildren();photoQuota.textContent="";showPhoto("En attente.");
}
async function photoRequest(action,token,headers={},body){
 return fetch(HOST+"/oauth/photo-"+action,{method:"POST",headers:{Authorization:"Bearer "+token,...headers},body,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(120000)});
}
function renderPhotoItems(){
 photoItems.replaceChildren();
 const selected=albumSelect.value;
 for(const p of photoData.photos.filter(p=>p.album===selected)){
  const li=document.createElement("li"),name=document.createElement("strong"),meta=document.createElement("span");
  name.textContent=p.name;meta.className="doc-meta";meta.textContent=p.width+" × "+p.height+" · "+readableSize(p.size)+(p.complete===true?" · Fichier vérifié":" · Transfert à reprendre");
  li.append(name,meta);
  if(p.complete===true)for(const mode of ["preview","download"]){
   const b=document.createElement("button");b.type="button";b.textContent=mode==="preview"?"Aperçu":"Télécharger";b.disabled=busy||!user;b.addEventListener("click",()=>readPhoto(p,mode));li.append(b);
  }
  photoItems.append(li);
 }
}
function renderAlbumYears(selected){
 const groups=new Map();
 for(const a of photoData.albums){
  const key=a.year??0;if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(a);
 }
 const opened=new Set([...albumYears.querySelectorAll("details[open]")].map(d=>d.dataset.year));
 const fresh=albumYears.children.length===0;
 albumYears.replaceChildren();albumSelect.replaceChildren(new Option("Choisir un album",""));
 for(const [year,albums] of [...groups].sort(([a],[b])=>b-a)){
  const label=year?String(year):"Non daté";
  const details=document.createElement("details"),summary=document.createElement("summary"),optgroup=document.createElement("optgroup");
  details.dataset.year=String(year);details.open=opened.has(String(year))||albums.some(a=>a.id===selected)||(fresh&&albumYears.children.length===0);
  summary.textContent=label+" · "+albums.length+" album(s)";details.append(summary);optgroup.label=label;
  for(const a of albums.slice().sort((x,y)=>String(y.createdAt).localeCompare(String(x.createdAt)))){
   const pending=a.moving?" · reclassement à reprendre":a.folderReady===false?" · dossier à terminer":a.managed===false?" · ancien album":"";
   optgroup.append(new Option(a.name+pending,a.id));
   const b=document.createElement("button");b.type="button";b.textContent=a.name+" · "+photoData.photos.filter(p=>p.album===a.id).length+" photo(s)"+pending;
   b.setAttribute("aria-current",String(a.id===selected));
   b.addEventListener("click",()=>{albumSelect.value=a.id;clearPreview();renderAlbumYears(a.id);syncMove();renderPhotoItems();update();});details.append(b);
  }
  albumYears.append(details);albumSelect.append(optgroup);
 }
 albumSelect.value=selected;
}
async function loadPhotos(token,rev,selected=albumSelect.value){
 const res=await photoRequest("list",token);if(rev!==revision)return false;
 if(!res.ok){showPhoto("HTTP "+res.status+" — Albums indisponibles.");return false;}
 const d=await res.json();if(rev!==revision)return false;
 if(!Array.isArray(d.albums)||d.albums.length>10||!Array.isArray(d.photos)||d.photos.length>30||!d.quota)throw Error("Albums");
 if(!d.albums.every(a=>(d.albumYearVersion!==2||(typeof a.managed==="boolean"&&typeof a.moving==="boolean"&&(!a.moving||a.moveTarget==="undated"||validYear(Number(a.moveTarget)))))&&validKey(a.id)&&typeof a.name==="string"&&a.name.length<=120&&(a.year==null||validYear(a.year))&&(a.folderReady===undefined||typeof a.folderReady==="boolean")))throw Error("Album");
 if(!d.photos.every(p=>validKey(p.id)&&d.albums.some(a=>a.id===p.album)&&typeof p.name==="string"&&p.name.length<=180&&Object.values(photoMimes).includes(p.mime)&&Number.isSafeInteger(p.size)&&p.size>=16&&p.size<=5000000&&Number.isSafeInteger(p.width)&&Number.isSafeInteger(p.height)&&p.width>0&&p.height>0&&p.width*p.height<=40000000))throw Error("Photo");
 const q=d.quota;if(![q.albums,q.maxAlbums,q.count,q.maxCount,q.bytes,q.maxBytes].every(Number.isSafeInteger))throw Error("Quota");
 photoData=d;
 const selection=d.albums.some(a=>a.id===selected)?selected:[...d.albums].sort((a,b)=>(b.year??0)-(a.year??0))[0]?.id??"";
 renderAlbumYears(selection);
 syncMove();
 albumYearInfo.textContent=d.albumYearVersion===2?"Les dossiers sont créés automatiquement sur Drive. Pour reprendre un dossier incomplet, recrée le même nom et la même année.":"Classement annuel en attente du nouveau Worker. Les albums existants restent consultables.";
 photoQuota.textContent=q.albums+" / "+q.maxAlbums+" albums · "+q.count+" / "+q.maxCount+" photos · "+readableSize(q.bytes)+" / "+readableSize(q.maxBytes)+" (réservations incluses)";
 renderPhotoItems();return true;
}
function selectionChanged(){
 prepared.clear();
 photoModeInfo.textContent=photoMode.value==="optimized"?"Copie JPEG de 2 560 px maximum et 2 Mo maximum, orientation appliquée par le navigateur. Les métadonnées et la transparence ne sont pas conservées ; une animation devient une image fixe. L’original reste sur ton appareil.":"Original : fichier inchangé, 40 mégapixels maximum.";
 const files=selectedPhotos(),errors=files.map(f=>[f,photoIssue(f,photoMode.value)]).filter(([,issue])=>issue);
 showPhoto(files.length>BATCH_MAX?"Sélectionne 10 photos maximum.":errors.length?errors.map(([f,issue])=>f.name+" — "+issue).join("\n"):files.length?files.length+" photo(s) prête(s) · "+readableSize(files.reduce((n,f)=>n+f.size,0))+" avant transfert.":"Aucune photo sélectionnée.");
 update();
}
async function uploadPhotos(){
 if(busy||!user||location.origin!==ORIGIN||!validKey(albumSelect.value)||!selectedReady()||!validSelection())return;
 const current=user,rev=revision,album=albumSelect.value,mode=photoMode.value,files=selectedPhotos();
 busy=true;update();clearPreview();
 let added=0,duplicates=0,processed=0,problem="";
 try{
  for(const source of files){
   if(rev!==revision)return;
   showPhoto("Photo "+(processed+1)+" / "+files.length+" : "+source.name+" — "+(mode==="optimized"?"optimisation locale…":"préparation…"));
   let f=source;
   if(mode==="optimized"){
    try{if(!prepared.has(source)){const optimized=await optimizePhoto(source);if(rev!==revision)return;prepared.set(source,optimized);}f=prepared.get(source);}
    catch(e){problem=source.name+" — "+e.message;break;}
   }
   if(rev!==revision)return;
   showPhoto("Photo "+(processed+1)+" / "+files.length+" : "+f.name+" — transfert de "+readableSize(f.size)+" et vérification…");
   const tok=await current.getIdToken(true);if(rev!==revision)return;
   const res=await photoRequest("upload",tok,{"Content-Type":photoMime(f),"X-Album-Id":album,"X-Photo-Name":encodeURIComponent(f.name)},f);
   if(rev!==revision)return;
   if(!res.ok){
    const messages={400:"Nom, album ou format refusé.",403:"Accès propriétaire refusé.",404:"Fonction indisponible.",409:"Vérification refusée.",413:"Photo supérieure à 5 Mo.",415:"Format ou dimensions refusés.",429:"Limite provisoire atteinte."};
    problem=source.name+" — HTTP "+res.status+" — "+(messages[res.status]??"Résultat non confirmé.");break;
   }
   const data=await res.json();if(rev!==revision)return;
   if(data.verified!==true||data.photo?.complete!==true||data.photo.size!==f.size||!validKey(data.photo.album))throw Error("Vérification");
   if(data.duplicate===true)duplicates++;else added++;
   processed++;
  }
 }catch{problem="Résultat non confirmé. Tu peux reprendre la même sélection.";}
 finally{
  if(rev===revision){
   const msg=added+" photo(s) transférée(s) et vérifiée(s), "+duplicates+" déjà présente(s) ou reprise(s)."+(mode==="optimized"?" Copies optimisées.":"")+(problem?"\nArrêt : "+problem+"\nLes photos suivantes n’ont pas été envoyées.":"");
   if(!problem&&processed===files.length){photoFile.value="";prepared.clear();}
   try{const tok=await current.getIdToken(true);if(rev===revision){const ok=await loadPhotos(tok,rev,album);if(rev===revision)showPhoto(msg+(ok?"":" Liste à actualiser."));}}catch{if(rev===revision)showPhoto(msg+" Liste à actualiser.");}
  }
  busy=false;update();
 }
}
async function photoOperation(action){
 if(action==="upload")return uploadPhotos();
 if(busy||!user||location.origin!==ORIGIN)return;
 const name=albumName.value.trim(),album=albumSelect.value;
 if(action==="album"&&(!name||photoData.albumYearVersion!==2||!yearInput(albumYear)))return;
 const current=user,rev=revision;busy=true;update();showPhoto("Chargement…");
 try{
 const tok=await current.getIdToken(true);if(rev!==revision)return;
 if(action==="list"){if(await loadPhotos(tok,rev)&&rev===revision)showPhoto("Albums actualisés.");return;}
 const res=await photoRequest("album",tok,{"X-Album-Name":encodeURIComponent(name),"X-Album-Year":yearInput(albumYear)});
 if(rev!==revision)return;
 if(!res.ok){showPhoto("HTTP "+res.status+" — Création d’album non confirmée.");return;}
 const data=await res.json();if(rev!==revision)return;
 if(!validKey(data.album?.id))throw Error("Album");
 albumName.value="";const msg=data.duplicate===true?"Album déjà existant, dossier vérifié.":"Album et dossier créés et vérifiés.";
 showPhoto(msg);clearPreview();
 try{if(await loadPhotos(tok,rev,data.album.id)&&rev===revision)showPhoto(msg);else if(rev===revision)showPhoto(msg+" Liste à actualiser.");}catch{if(rev===revision)showPhoto(msg+" Liste à actualiser.");}
 }catch{if(rev===revision)showPhoto("Résultat non confirmé. Actualise les albums.");}
 finally{busy=false;update();}
}
async function moveAlbum(){
 const a=selectedAlbum(),target=yearInput(moveYear);
 if(busy||!user||location.origin!==ORIGIN||moveButton.disabled||!a?.managed||!target)return;
 if(!a.moving&&!window.confirm("Reclasser « "+a.name+" » dans "+(target==="undated"?"Non daté":target)+" ? Les photos seront conservées."))return;
 const current=user,rev=revision;busy=true;update();clearPreview();showPhoto("Reclassement et vérification du dossier…");
 let msg="Résultat non confirmé. Actualise les albums et reprends le reclassement.";
 try{
  const tok=await current.getIdToken(true);if(rev!==revision)return;
  const res=await photoRequest("move",tok,{"X-Album-Id":a.id,"X-Album-Year":target});
  if(rev!==revision)return;
  if(res.ok){const d=await res.json();if(d.album?.id!==a.id||d.album.moving!==false||d.album.year!==(target==="undated"?null:Number(target)))throw Error("Album");msg="Album reclassé. Photos conservées.";}
  else if(res.status===409)msg="HTTP 409 — Reclassement refusé (nom déjà utilisé, dossier non conforme ou opération à reprendre).";
  else msg="HTTP "+res.status+" — "+msg;
  if(rev===revision){const ok=await loadPhotos(tok,rev,a.id);if(!ok){photoData={...photoData,albumYearVersion:0};msg+=" Liste à actualiser.";}}
 }catch{if(rev===revision)photoData={...photoData,albumYearVersion:0};}
 finally{if(rev===revision)showPhoto(msg);busy=false;update();}
}
async function readPhoto(p,mode){
 if(busy||!user||location.origin!==ORIGIN)return;
 const current=user,rev=revision;busy=true;update();clearPreview();showPhoto("Relecture et vérification du fichier…");
 try{
 const tok=await current.getIdToken(true);if(rev!==revision)return;
 const res=await photoRequest("read",tok,{"X-Photo-Id":p.id});if(rev!==revision)return;
 if(!res.ok||res.headers.get("Content-Type")!==p.mime){showPhoto("HTTP "+res.status+" — Photo indisponible.");return;}
 const blob=await res.blob();if(rev!==revision)return;if(blob.size!==p.size)throw Error("Taille");
 const url=URL.createObjectURL(blob);
 if(mode==="preview"){
  previewUrl=url;photoImage.alt=p.name;photoImage.src=url;
  showPhoto("Fichier vérifié. Ouverture de l’aperçu…");
  try{await photoImage.decode();}catch{
   if(rev===revision&&previewUrl===url){clearPreview();showPhoto("Fichier vérifié mais image illisible dans le navigateur. Le téléchargement reste disponible.");}
   return;
  }
  if(rev!==revision||previewUrl!==url){if(previewUrl===url)clearPreview();return;}
  photoPreview.showModal();showPhoto("Fichier vérifié. Aperçu privé.");
 }else{
  const a=document.createElement("a");a.href=url;a.download=p.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);showPhoto("Fichier vérifié et téléchargement lancé.");
 }
 }catch{if(rev===revision){clearPreview();showPhoto("Photo ou aperçu indisponible.");}}
 finally{busy=false;update();}
}
if(location.origin!==ORIGIN){identity.textContent="Origine incorrecte : utilise le domaine officiel Ispagnac.";}
else{
 observeIdentity(value=>{user=value;revision++;clearPhotos();fileInput.value="";docFile.value="";documents.replaceChildren();docQuota.textContent="";showDoc("En attente.");showPilot("Aucun document sélectionné.");identity.textContent=user?("Compte Ispagnac connecté : "+(user.email||"adresse non disponible")+". Adresse "+(user.emailVerified?"vérifiée":"non vérifiée")+". Droits propriétaire à vérifier côté serveur."):"Aucune session Ispagnac. Connecte-toi puis reviens ici.";show("En attente.");update();});
 start.addEventListener("click",()=>request("start"));
 probe.addEventListener("click",()=>request("probe"));
 folder.addEventListener("click",()=>request("folder"));
 fileInput.addEventListener("change",()=>{showPilot(validFile(fileInput.files[0])?"PDF sélectionné. Prêt à transférer.":"Choisis un PDF de 5 Mo maximum.");update();});
 pilot.addEventListener("click",transferPilot);
 docFile.addEventListener("change",update);
 docUpload.addEventListener("click",uploadDocument);
 docList.addEventListener("click",refreshDocuments);
 photoList.addEventListener("click",()=>photoOperation("list"));
 albumName.addEventListener("input",update);
 albumYear.addEventListener("input",update);
 albumCreate.addEventListener("click",()=>photoOperation("album"));
 moveYear.addEventListener("input",update);moveButton.addEventListener("click",moveAlbum);
 albumSelect.addEventListener("change",()=>{const id=albumSelect.value;clearPreview();renderAlbumYears(id);syncMove();renderPhotoItems();update();});
 photoFile.addEventListener("change",selectionChanged);
 photoMode.addEventListener("change",selectionChanged);
 photoUpload.addEventListener("click",()=>photoOperation("upload"));
 function closePhotoPreview(){clearPreview();showPhoto("Aperçu fermé. Fichier vérifié.");}
 photoClose.addEventListener("click",closePhotoPreview);
 photoPreview.addEventListener("cancel",e=>{e.preventDefault();closePhotoPreview();});
 window.addEventListener("pagehide",()=>{clearPreview();prepared.clear();revision++;});
}





