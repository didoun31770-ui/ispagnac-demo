// Only the separately authorized family routes. Never store Firebase tokens or image bytes.
const HOST="https://atc-documents.wispy-dust-cc1c.workers.dev";
export const PHOTO_MIMES=new Set(["image/jpeg","image/png","image/webp"]);
const ID=/^[a-f0-9]{64}$/;
export class FamilyAlbumError extends Error{constructor(status,message){super(message);this.status=status;}}
const messages={400:"Renseigne un titre, une année ou des dates valides.",401:"Connexion requise.",403:"Accès aux albums familiaux non autorisé.",404:"Album ou photo indisponible.",409:"Opération non confirmée. Actualise les albums avant de réessayer.",413:"Photo supérieure à 5 Mo ou illisible.",415:"Format ou dimensions non pris en charge.",429:"Capacité de stockage atteinte.",503:"Stockage familial momentanément indisponible."};
function validYear(v){return /^[0-9]{4}$/.test(v)&&Number(v)>=1800&&Number(v)<=new Date().getUTCFullYear()+1;}
function validDate(v){if(!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(v)||!validYear(v.slice(0,4)))return false;const dt=new Date(v+"T00:00:00Z");return !Number.isNaN(dt.getTime())&&dt.toISOString().slice(0,10)===v}
export function albumHeaders({title,year="",start="",end=""}){
 title=title.trim().normalize("NFC");year=year.trim();
 if(!title||title.length>100||/[\/\\\p{Cc}\p{Cf}]/u.test(title))throw Error("Renseigne un titre valide (100 caractères maximum, sans barre oblique).");
 if(year&&!validYear(year))throw Error("Indique une année valide ou laisse ce champ vide.");
 if(start&&!validDate(start)||end&&!validDate(end)||start&&end&&end<start)throw Error("Vérifie les dates ou laisse-les vides.");
 const inferred=(start||end).slice(0,4);
 if(year&&inferred&&year!==inferred)throw Error("L’année doit correspondre à la première date renseignée.");
 return {"X-Album-Name":encodeURIComponent(title),"X-Album-Year":year||inferred||"undated","X-Album-Start":start,"X-Album-End":end};
}
const validAlbum=a=>a&&ID.test(a.id)&&typeof a.name==="string"&&a.name.length<=120&&typeof a.folderReady==="boolean"&&(a.year===null||Number.isInteger(a.year));
const validPhoto=p=>p&&ID.test(p.id)&&ID.test(p.album)&&typeof p.name==="string"&&p.name.length<=180&&PHOTO_MIMES.has(p.mime)&&Number.isSafeInteger(p.size)&&p.size>=16&&p.size<=5_000_000&&typeof p.complete==="boolean";
export function groupFamilyAlbums(albums){const groups=new Map();for(const a of albums){const year=a.year??0;if(!groups.has(year))groups.set(year,[]);groups.get(year).push(a)}return [...groups].sort(([a],[b])=>b-a);}
export function periodText(a){const s=validDate(a.start)?a.start:"",e=validDate(a.end)?a.end:"",fmt=x=>x.split("-").reverse().join("/");return s&&e?(s===e?fmt(s):fmt(s)+" – "+fmt(e)):s?"À partir du "+fmt(s):e?"Jusqu’au "+fmt(e):"";}
export function createFamilyAlbumApi({user,signal,current=()=>true,fetcher=fetch}){
 const check=()=>{if(signal.aborted||!current())throw new DOMException("Session ou vue modifiée","AbortError");};
 async function request(action,headers={},body){
  check();const token=await user.getIdToken();check();
  if(!token)throw new FamilyAlbumError(401,messages[401]);
  const res=await fetcher(HOST+"/family/photo-"+action,{method:"POST",headers:{Authorization:"Bearer "+token,...headers},body,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'?AbortSignal.any([signal,AbortSignal.timeout(120000)]):signal});check();
  if(!res.ok)throw new FamilyAlbumError(res.status,(action==="upload"&&res.status===400?"Nom de fichier ou album refusé par le stockage.":messages[res.status]||"Opération non confirmée par le stockage familial.")+" (HTTP "+res.status+")");
  return res;
 }
 async function json(action,headers,body){const res=await request(action,headers,body),value=await res.json();check();return value}
 return {
  async list(){const x=await json("list");if(!Array.isArray(x.albums)||!Array.isArray(x.photos)||!x.albums.every(validAlbum)||!x.photos.every(validPhoto))throw Error("Liste familiale non conforme.");return x},
  async setCover(a,p){if(!validAlbum(a)||a.canSetCover!==true||!validPhoto(p)||p.album!==a.id||!p.complete||p.deleting)throw Error("Couverture non valide.");const x=await json("cover",{"X-Album-Id":a.id,"X-Photo-Id":p.id});if(x.coverPhotoId!==p.id||x.albumId!==a.id)throw Error("Couverture non confirmée.");return x},
  async deleteAlbum(a,onProgress=()=>{}){if(!validAlbum(a)||a.canDelete!==true)throw Error("Album non supprimable.");let remaining=Infinity;
   for(let i=0;i<501;i++){const x=await json("album-delete",{"X-Album-Id":a.id});if(x.id!==a.id)throw Error("Suppression non confirmée.");if(x.deleted===true)return x;
    if(x.deleted!==false||x.pending!==true||!Number.isSafeInteger(x.remaining)||x.remaining<1||x.remaining>=remaining||x.remaining>1000)throw Error("Suppression non confirmée.");remaining=x.remaining;onProgress(remaining);}
   throw Error("Suppression à reprendre.");
  },
  async deletePhoto(p){if(!validPhoto(p)||p.mine!==true)throw Error("Photo non supprimable.");const x=await json("delete",{"X-Photo-Id":p.id});if(x.deleted!==true||x.id!==p.id)throw Error("Suppression non confirmée.");return x},
  async create(fields){const x=await json("album",albumHeaders(fields));if(!validAlbum(x.album))throw Error("Création non confirmée.");return x},
  async upload(album,file,mime){if(!ID.test(album)||!PHOTO_MIMES.has(mime)||!Number.isSafeInteger(file.size)||file.size<16||file.size>5_000_000)throw Error("Photo non conforme.");const x=await json("upload",{"X-Album-Id":album,"X-Photo-Name":encodeURIComponent(file.name),"Content-Type":mime},file);if(x.verified!==true||!validPhoto(x.photo)||!x.photo.complete||x.photo.album!==album)throw Error("Transfert non confirmé.");return x},
  async uploadThumbnail(p,file){if(!validPhoto(p)||!p.complete||!p.mine||file.type!=="image/jpeg"||file.size<16||file.size>50000)throw Error("Miniature non conforme.");const x=await json("thumb-upload",{"X-Photo-Id":p.id,"Content-Type":"image/jpeg"},file);if(x.verified!==true||x.thumbnailReady!==true)throw Error("Miniature non confirmée.");return x},
  async readThumbnails(photos){
   if(!Array.isArray(photos)||photos.length<1||photos.length>4||!photos.every(p=>validPhoto(p)&&p.complete&&p.thumbnailReady===true)||new Set(photos.map(p=>p.id)).size!==photos.length)throw Error("Lot de miniatures non conforme.");
   const res=await request("thumb-batch",{"X-Photo-Ids":photos.map(p=>p.id).join(",")});
   if(res.headers.get("Content-Type")!=="application/octet-stream")throw Error("Format miniature non conforme.");
   const bytes=await res.arrayBuffer();check();
   if(bytes.byteLength>photos.length*50004)throw Error("Lot trop volumineux.");
   const view=new DataView(bytes),items=[];let offset=0;
   for(const p of photos){
    if(offset+4>bytes.byteLength)throw Error("Lot tronqué.");
    const size=view.getUint32(offset);offset+=4;
    if(size===0){items.push(null);continue;}
    if(size<16||size>50000||offset+size>bytes.byteLength)throw Error("Miniature non conforme.");
    items.push(new Blob([bytes.slice(offset,offset+size)],{type:"image/jpeg"}));offset+=size;
   }
   if(offset!==bytes.byteLength)throw Error("Lot non conforme.");
   return items;
  },
  async readThumbnail(p){if(!validPhoto(p)||!p.complete||p.thumbnailReady!==true)throw Error("Miniature non disponible.");const res=await request("thumb-read",{"X-Photo-Id":p.id});if(res.headers.get("Content-Type")!=="image/jpeg")throw Error("Format miniature non conforme.");const blob=await res.blob();check();if(blob.size<16||blob.size>50000||blob.type!=="image/jpeg")throw Error("Taille ou format miniature non conforme.");return blob},
  async readBatch(photos){
   if(!Array.isArray(photos)||photos.length<2||photos.length>3||!photos.every(p=>validPhoto(p)&&p.complete&&!p.deleting&&p.album===photos[0].album)||new Set(photos.map(p=>p.id)).size!==photos.length||photos.reduce((n,p)=>n+p.size,0)>10_000_000)throw Error("Lot de photos non conforme.");
   const res=await request("read-batch",{"X-Photo-Ids":photos.map(p=>p.id).join(",")});
   if(res.headers.get("Content-Type")!=="application/octet-stream")throw Error("Format de lot non conforme.");
   const bytes=await res.arrayBuffer();check();
   if(bytes.byteLength!==photos.reduce((n,p)=>n+p.size+4,0))throw Error("Taille du lot non conforme.");
   const view=new DataView(bytes),items=[];let offset=0;
   for(const p of photos){
    const size=view.getUint32(offset);offset+=4;
    if(size!==p.size||offset+size>bytes.byteLength)throw Error("Photo non conforme.");
    items.push(new Blob([bytes.slice(offset,offset+size)],{type:p.mime}));offset+=size;
   }
   if(offset!==bytes.byteLength)throw Error("Lot non conforme.");
   return items;
  },
  async read(p){if(!validPhoto(p)||!p.complete)throw Error("Photo non disponible.");const res=await request("read",{"X-Photo-Id":p.id});if(res.headers.get("Content-Type")!==p.mime)throw Error("Format de réponse non conforme.");const blob=await res.blob();check();if(blob.size!==p.size||blob.type!==p.mime)throw Error("Taille ou format non conforme.");return blob}
 }
}

