import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {createPhotoWindow,albumCover} from "../js/family-photo-window.mjs";
import {FamilyAlbumError,groupFamilyAlbums,periodText,albumHeaders} from "../js/family-albums-api.mjs";
const code=fs.readFileSync(new URL("../js/family-albums.js",import.meta.url),"utf8").replace(/^import .*;\r?\n/gm,"");
let holdDecode=false,rejectDecode=false,decodeResolve=null,decodeReject=null;
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.textContent="";this.dataset={};this.disabled=false;this.value="";this.validity={badInput:false};this.handlers={};this.open=false;this.connected=true;}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const n of this.children)n.connected=false;this.children=[];this.append(...nodes)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 querySelectorAll(){return this.children.flatMap(n=>[...(["button","input","select"].includes(n.tag)?[n]:[]),...n.querySelectorAll()])}
 setAttribute(k,v){this[k]=v} removeAttribute(k){delete this[k]} addEventListener(k,v){this.handlers[k]=v}
 decode(){if(this.tag!=="img")return Promise.resolve();if(rejectDecode)return Promise.reject(Error("decode"));if(holdDecode)return new Promise((resolve,reject)=>{decodeResolve=resolve;decodeReject=reject;});return Promise.resolve();}
 showModal(){this.open=true} close(){this.open=false;this.handlers.close?.()} focus(){} click(){this.clicked=true;this.onclick?.()}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const host=new Node("div"),events={},user={uid:"one"},other={uid:"two"};let authCallback,revoked=[],created=[],uploads=[],reads=[],mode="ok",uploadMode="ok",thumbMode=1,thumbReads=[],thumbWrites=[],batchReads=[];
const album={id:"a".repeat(64),name:"Vacances",year:2023,folderReady:true,creatorUid:"one",mine:true},photo={id:"b".repeat(64),album:album.id,name:"Photo.png",mime:"image/png",size:16,complete:true,contributorUid:"two",mine:false,thumbnailReady:true};
const photo2={...photo,id:"c".repeat(64),name:"Second.png"};let coverVersion=0,multiple=false,deletion=false,removed=[],deletedAlbum=false;
const stub={async list(){if(mode==="denied")throw new FamilyAlbumError(403,"refus");if(mode==="pending")return new Promise(r=>stub.resolve=r);return {albums:deletedAlbum?[]:[album],photos:(multiple?[photo,photo2]:[photo]).filter(p=>!removed.includes(p.id)),coverVersion,deletionVersion:deletion?1:undefined,thumbnailVersion:thumbMode||undefined,quota:{albums:1,maxAlbums:10,count:1,maxCount:30,bytes:16,maxBytes:1e8}}},async setCover(a,p){album.coverPhotoId=p.id;return {albumId:a.id,coverPhotoId:p.id}},async deletePhoto(p){removed.push(p.id);return {deleted:true,id:p.id}},async deleteAlbum(a){deletedAlbum=true;return {deleted:true,id:a.id}},async create(f){created.push(f);return {album,duplicate:false}},async upload(id,f,m){uploads.push([id,f,m]);if(uploadMode==="denied")throw new FamilyAlbumError(403,"refus");if(uploadMode==="error")throw new FamilyAlbumError(415,"Format ou dimensions non pris en charge (HTTP 415)");if(uploadMode==="pending")return new Promise(r=>stub.resolveUpload=r);return {duplicate:false,verified:true,photo:{...photo,mine:true,thumbnailReady:false}}},async readThumbnails(ps){batchReads.push(ps.map(p=>p.id));return ps.map(()=>new Blob([new Uint8Array(16)],{type:"image/jpeg"}))},async readThumbnail(p){thumbReads.push(p.id);return new Blob([new Uint8Array(16)],{type:"image/jpeg"})},async uploadThumbnail(p,b){thumbWrites.push(p.id);return {verified:true,thumbnailReady:true}},async read(p){reads.push(p.id);return new Blob([new Uint8Array(16)],{type:p.mime})}};
vm.runInNewContext(code,{createPhotoWindow,albumCover,document:{getElementById:()=>host,createElement:t=>new Node(t)},window:{addEventListener:(k,fn)=>events[k]=fn},observeIdentity:cb=>authCallback=cb,readFamilyNames:async()=>({two:"Test"}),photoIssue:f=>f.name.endsWith(".heic")?"Format non pris en charge":"",photoMime:()=>"image/png",optimizePhoto:async f=>{if(f.name==="broken.png")throw Error("Image illisible");return f;},File,makePhotoThumbnail:async()=>new Blob([new Uint8Array(16)],{type:"image/jpeg"}),BATCH_MAX:10,createFamilyAlbumApi:()=>stub,groupFamilyAlbums,periodText,albumHeaders,FamilyAlbumError,AbortController,URL:{createObjectURL:()=>"blob:fictional",revokeObjectURL:v=>revoked.push(v)},setTimeout:()=>0,clearTimeout:()=>{}});
const tick=()=>new Promise(r=>setImmediate(r));const all=n=>[n,...n.children.flatMap(all)],find=(tag,str)=>all(host).find(n=>n.tag===tag&&n.textContent===str),text=()=>all(host).map(n=>n.textContent).join(" ");
authCallback(null);assert.match(text(),/Connecte-toi/);
authCallback(user);await tick();assert.match(text(),/Vacances/);assert.equal(thumbReads.length,1);assert.equal(reads.length,0);assert.match(text(),/Créer un album/);
const modal=()=>all(host).find(n=>n.tag==="dialog"&&n.open&&n.className?.includes("family-album-message"));const modalText=()=>all(modal()).map(n=>n.textContent).join(" ");const acknowledge=()=>{const b=all(modal()).find(n=>n.tag==="button"&&n.textContent==="J’ai compris");assert.equal(b.hidden,false);b.click();assert.equal(modal(),undefined)};
find("button","+ Créer un album").click();assert.ok(modal());
find("button","Créer mon album").click();await tick();assert.match(modalText(),/renseigner le titre/);
const inputs=all(modal()).filter(n=>n.tag==="input");inputs[0].value="Titre seul";find("button","Créer mon album").click();await tick();assert.equal(created[0].title,"Titre seul");assert.equal(created[0].year,"");assert.match(modalText(),/Album créé/);
const nativePicker=()=>all(host).find(n=>n.tag==="input"&&n.type==="file"&&n.isConnected);
find("button","Ajouter mes photos").click();
assert.equal(modal(),undefined,"Pas de fenêtre intermédiaire après création");
assert.ok(nativePicker()?.clicked,"Le sélecteur natif est lancé par le clic utilisateur");
nativePicker().handlers.cancel();assert.equal(nativePicker(),undefined);assert.equal(modal(),undefined);
find("button","‹ Tous les albums").click();
find("button","+ Créer un album").click();all(modal()).find(n=>n.tag==="input").value="Deuxième essai";find("button","Créer mon album").click();await tick();
assert.match(modalText(),/Album créé/);
find("button","Ajouter mes photos").click();assert.equal(modal(),undefined);
const fromCreation=nativePicker();assert.ok(fromCreation?.clicked);fromCreation.files=[{name:"souvenir.png",size:2000}];fromCreation.onchange();await tick();
assert.match(modalText(),/1 photo\(s\) sélectionnée/);assert.equal(find("button","Envoyer les photos").hidden,false);
find("button","Annuler").click();assert.equal(modal(),undefined);
find("button","‹ Tous les albums").click();find("button","+ Créer un album").click();all(modal()).find(n=>n.tag==="input").value="Troisième essai";find("button","Créer mon album").click();await tick();
find("button","Voir mon album").click();assert.equal(modal(),undefined);assert.ok(all(host).some(n=>n.className==="family-photo-tile"));assert.doesNotMatch(text(),/Photo.png/);
assert.doesNotMatch(text(),/Qualité de stockage/);
const fileInput=nativePicker;
function chooseFiles(files){const file=fileInput();assert.ok(file?.clicked);file.files=files;file.onchange();return file;}
function selectFiles(files){find("button","+ Ajouter des photos").click();assert.equal(modal(),undefined,"Le sélecteur s’ouvre avant toute confirmation");assert.ok(fileInput()?.clicked);return chooseFiles(files);}
assert.match(text(),/Privilégions nos plus belles photos/);
find("button","Prendre une photo").click();assert.equal(modal(),undefined);assert.equal(fileInput().capture,"environment");assert.equal(fileInput().multiple,false);fileInput().handlers.cancel();assert.equal(fileInput(),undefined);

selectFiles([]);assert.equal(modal(),undefined);assert.equal(fileInput(),undefined);
selectFiles([{name:"initial.png",size:2000}]);assert.match(modalText(),/1 photo\(s\) sélectionnée/);assert.match(modalText(),/25 Mo/);
assert.equal(find("details","").open,false);
find("button","Modifier la sélection").click();assert.ok(fileInput()?.clicked);fileInput().handlers.cancel();assert.match(modalText(),/1 photo\(s\) sélectionnée/);
find("button","Modifier la sélection").click();chooseFiles([{name:"a.png",size:1},{name:"b.png",size:1}]);assert.match(modalText(),/2 photo\(s\) sélectionnée/);
find("button","Annuler").click();assert.equal(modal(),undefined);
find("button","+ Ajouter des photos").click();const stale=fileInput();authCallback(null);assert.equal(stale.onchange,null);assert.equal(modal(),undefined);authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();
selectFiles(Array.from({length:11},(_,i)=>({name:i+".png",size:2000})));assert.equal(find("button","Envoyer les photos").hidden,true);find("button","Annuler").click();
selectFiles([{name:"x.heic",size:2000}]);find("button","Envoyer les photos").click();await tick();assert.match(modalText(),/Format non pris en charge/);acknowledge();assert.equal(uploads.length,0);
selectFiles([{name:"x.png",size:2100}]);uploadMode="pending";find("button","Envoyer les photos").click();await tick();assert.match(modalText(),/Envoi de la photo/);assert.equal(all(modal()).find(n=>n.tag==="button").hidden,true);let prevented=false;modal().handlers.cancel({preventDefault(){prevented=true}});assert.equal(prevented,true);assert.ok(find("button","+ Ajouter des photos").disabled);stub.resolveUpload({duplicate:false,verified:true,photo:{...photo,mine:true,thumbnailReady:false}});await tick();assert.equal(uploads.length,1);assert.equal(uploads[0][0],album.id);assert.equal(thumbWrites.length,1);assert.match(modalText(),/1 photo\(s\) transférée/);acknowledge();
selectFiles([{name:"first.png",size:2000},{name:"broken.png",size:2000},{name:"last.png",size:2000}]);uploadMode="ok";find("button","Envoyer les photos").click();await tick();assert.match(modalText(),/2 photo\(s\) transférée/);assert.match(modalText(),/broken.png : Image illisible/);assert.deepEqual(uploads.slice(-2).map(x=>x[1].name),["first.png","last.png"]);acknowledge();
selectFiles([{name:"y.png",size:2000},{name:"never.png",size:2000}]);uploadMode="error";find("button","Envoyer les photos").click();await tick();assert.match(modalText(),/HTTP 415/);assert.match(modalText(),/Arrêt/);assert.match(modalText(),/1 fichier\(s\) suivant\(s\) non envoyé/);assert.equal(uploads.at(-1)[1].name,"y.png");acknowledge();uploadMode="ok";
all(host).find(n=>n.className==="family-photo-tile").click();await tick();const viewer=()=>all(host).find(n=>n.className==="family-gallery-viewer"&&n.open);assert.ok(viewer());assert.equal(all(viewer()).find(n=>n.className==="family-viewer-feedback").hidden,true);assert.match(text(),/Ajoutée par Test/);assert.match(text(),/Attente .*Décodage/);assert.equal(find("button","Diaporama").disabled,true);assert.equal(find("button","Télécharger").disabled,false);find("button","Zoom").click();assert.ok(find("button","Réduire"));find("button","Réduire").click();find("button","Fermer").click();
holdDecode=true;all(host).find(n=>n.className==="family-photo-tile").click();await tick();assert.ok(decodeResolve);assert.equal(find("button","Télécharger").disabled,true);assert.ok(all(viewer()).filter(n=>n.tag==="img").some(n=>!n.hidden),"Miniature maintenue pendant le décodage");holdDecode=false;decodeResolve();await tick();assert.equal(all(viewer()).find(n=>n.className==="family-viewer-feedback").hidden,true);assert.equal(find("button","Télécharger").disabled,false);find("button","Fermer").click();
rejectDecode=true;all(host).find(n=>n.className==="family-photo-tile").click();await tick();assert.match(text(),/miniature affichée/);assert.equal(find("button","Réessayer").hidden,false);rejectDecode=false;find("button","Réessayer").click();await tick();assert.equal(all(viewer()).find(n=>n.className==="family-viewer-feedback").hidden,true);find("button","Fermer").click();
multiple=true;assert.equal(find("button","Actualiser"),undefined);events["family-albums-open"]();await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();all(host).find(n=>n.className==="family-photo-tile").click();await tick();assert.ok(viewer());assert.equal(find("button","Diaporama").disabled,false);find("button","›").click();await tick();assert.match(text(),/2 \/ 2/);assert.match(text(),/Second.png/);find("button","‹").click();await tick();assert.match(text(),/1 \/ 2/);
find("button","Fermer").click();
coverVersion=1;album.canSetCover=true;authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();
find("button","Choisir la couverture").click();assert.ok(modal());
const coverTiles=all(modal()).filter(n=>n.className==="family-photo-tile");const coverMarks=()=>all(modal()).filter(n=>n.className==="family-cover-check");assert.equal(coverMarks().filter(n=>!n.hidden).length,1);coverTiles[1].click();assert.equal(coverTiles[1]["aria-pressed"],"true");assert.equal(coverTiles[0]["aria-pressed"],"false");assert.equal(coverMarks()[1].hidden,false);assert.equal(coverMarks()[0].hidden,true);assert.match(modalText(),/Photo 2 sur 2 sélectionnée/);find("button","Valider").click();await tick();assert.equal(album.coverPhotoId,photo2.id);assert.match(modalText(),/Couverture enregistrée/);acknowledge();
all(host).find(n=>n.className==="family-photo-tile").click();await tick();find("button","Définir comme couverture").click();await tick();assert.equal(album.coverPhotoId,photo.id);acknowledge();
album.canSetCover=false;authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();assert.equal(find("button","Choisir la couverture"),undefined);coverVersion=0;
events.pagehide();assert.ok(revoked.includes("blob:fictional"));assert.doesNotMatch(text(),/Vacances/);assert.equal(viewer(),undefined);
events.pageshow({persisted:true});await tick();assert.match(text(),/Vacances/);
// Une boîte de progression ne doit pas survivre au changement d’identité.
authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();selectFiles([{name:"z.png",size:2000}]);uploadMode="pending";find("button","Envoyer les photos").click();await tick();assert.ok(modal());authCallback(null);assert.equal(modal(),undefined);stub.resolveUpload({verified:true,duplicate:false});await tick();assert.equal(modal(),undefined);uploadMode="ok";
authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();selectFiles([{name:"denied.png",size:2000}]);uploadMode="denied";find("button","Envoyer les photos").click();await tick();assert.match(modalText(),/Accès non autorisé/);assert.doesNotMatch(text(),/Vacances/);acknowledge();assert.match(text(),/réservé aux membres autorisés/);uploadMode="ok";
mode="denied";authCallback(other);await tick();assert.match(text(),/réservé aux membres autorisés/);assert.doesNotMatch(text(),/Vacances/);assert.equal(find("button","Créer l’album"),undefined);
mode="pending";authCallback(user);await tick();const resolve=stub.resolve;authCallback(null);resolve({albums:[album],photos:[photo]});await tick();assert.match(text(),/Connecte-toi/);assert.doesNotMatch(text(),/Vacances/);
mode="ok";thumbMode=2;multiple=true;authCallback(user);await tick();
all(host).find(n=>n.className==="family-album-card").click();await tick();
const beforeBatch=batchReads.length,priorFull=reads.length;
assert.equal(find("button","Actualiser"),undefined);events["family-albums-open"]();await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();
assert.ok(batchReads.slice(beforeBatch).some(ids=>Array.from(ids).includes(photo2.id)));assert.equal(reads.length,priorFull);
console.log("Interface : connexion, création titre seul, ajout, contributeur, aperçu/révocation URL, refus, isolation de session OK.");

deletion=true;multiple=false;album.canDelete=false;photo.mine=false;authCallback(user);await tick();
all(host).find(n=>n.className==="family-album-card").click();await tick();assert.equal(find("button","Supprimer l’album"),undefined);assert.match(text(),/contributions d’autres membres/);
all(host).find(n=>n.className==="family-photo-tile").click();await tick();assert.equal(find("button","Supprimer").hidden,true);find("button","Fermer").click();
photo.mine=true;album.canDelete=true;authCallback(user);await tick();all(host).find(n=>n.className==="family-album-card").click();await tick();
all(host).find(n=>n.className==="family-photo-tile").click();await tick();assert.equal(find("button","Supprimer").hidden,false);find("button","Supprimer").click();assert.match(modalText(),/Supprimer cette photo/);find("button","Annuler").click();assert.equal(removed.length,0);
all(host).find(n=>n.className==="family-photo-tile").click();await tick();find("button","Supprimer").click();find("button","Supprimer la photo").click();await tick();assert.deepEqual(removed,[photo.id]);assert.match(modalText(),/Suppression confirmée/);acknowledge();
find("button","Supprimer l’album").click();assert.match(modalText(),/Supprimer cet album/);all(modal()).find(n=>n.tag==="button"&&n.textContent==="Supprimer l’album").click();await tick();assert.equal(deletedAlbum,true);assert.match(modalText(),/Suppression confirmée/);acknowledge();
console.log("Suppression : album collectif protégé, photo d’autrui non supprimable, annulation et confirmation OK.");

