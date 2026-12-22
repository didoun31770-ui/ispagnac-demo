import legacy from "./worker.js";

const ORIGIN = "https://ispagnac.latelierdescuriosites.fr";
const HOST = "https://atc-documents.wispy-dust-cc1c.workers.dev";
const CALLBACK = HOST + "/oauth/callback";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const TTL = 300000;
const FOLDER_NAME = "ATC Documents – Ispagnac";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const PILOT_NAME = "Document-pilote-Ispagnac.pdf";
const PILOT_MAX = 5000000;
const DOC_MAX_COUNT=20, DOC_MAX_BYTES=50000000;
const DOC_CATEGORIES=new Set(["notices","factures","maison","autres"]);
const DOC_ROUTES=new Set(["doc-upload","doc-list","doc-download"]);
const DOC_INDEX="documentIndexV1";
const ISSUE_PHOTO_ROUTES=new Set(["issue-photo-list","issue-photo-upload","issue-photo-read","issue-photo-thumb","issue-photo-thumb-batch","issue-photo-delete"]);
const ISSUE_PHOTO_INDEX="familyIssuePhotoIndexV1",ISSUE_PHOTO_COUNT=150,ISSUE_PHOTO_BYTES=200_000_000;
const GUESTBOOK_PHOTO_ROUTES=new Set(["guestbook-photo-list","guestbook-photo-upload","guestbook-photo-read","guestbook-photo-thumb","guestbook-photo-thumb-batch","guestbook-photo-delete"]);
const GUESTBOOK_KEY=/^[A-Za-z0-9]{20}$/;
const GUESTBOOK_PHOTO_INDEX="familyGuestbookPhotoIndexV1",GUESTBOOK_PHOTO_COUNT=100,GUESTBOOK_PHOTO_BYTES=150_000_000;
const RECIPE_PHOTO_ROUTES=new Set(["recipe-photo-list","recipe-photo-upload","recipe-photo-read","recipe-photo-thumb","recipe-photo-thumb-batch","recipe-photo-delete"]);
const RECIPE_PHOTO_INDEX="familyRecipePhotoIndexV1", RECIPE_PHOTO_MAX=2_000_000, RECIPE_PHOTO_COUNT=150, RECIPE_PHOTO_PER_RECIPE=10, RECIPE_PHOTO_BYTES=200_000_000;
const RECIPE_KEY=/^(?:family-[A-Za-z0-9]{20}|discovery-decouverte-(?:[1-9]|[1-9][0-9]|1[0-4][0-9]|150))$/;
const FAMILY_DOC_ROUTES=new Set(["document-list","document-upload","document-read","document-delete"]);
const FAMILY_DOC_INDEX="familyStandaloneDocumentIndexV1",FAMILY_DOC_COUNT=200,FAMILY_DOC_BYTES=500_000_000;
const FAMILY_DOC_CATEGORIES=new Map([["notices","Notices et modes d’emploi"],["factures","Factures hors registre"],["garanties","Garanties"],["maison","Entretien et maison"],["autres","Autres documents"]]);
const RECEIPT_ROUTES=new Set(["receipt-list","receipt-upload","receipt-read","receipt-delete"]);
const RECEIPT_INDEX="familyReceiptIndexV1", RECEIPT_MAX_COUNT=100, RECEIPT_MAX_BYTES=250_000_000, RECEIPT_PER_EXPENSE=10;
const EXPENSE_ID=/^[A-Za-z0-9_-]{1,128}$/;
const PHOTO_ROUTES=new Set(["photo-album","photo-move","photo-list","photo-upload","photo-read"]);
const FAMILY_PHOTO_ROUTES=new Set(["photo-album","photo-list","photo-upload","photo-read","photo-thumb-read","photo-thumb-upload","photo-thumb-batch","photo-read-batch","photo-delete","photo-album-delete","photo-cover"]);
const THUMB_MAX=50000,THUMB_BATCH=4,THUMB_BATCH_MAX=THUMB_BATCH*(THUMB_MAX+4);
const THUMB_CACHE_PREFIX="familyThumbCacheV1:",THUMB_CACHE_TTL=86400000;
const cacheKey=source=>THUMB_CACHE_PREFIX+source.key;
const sourceStamp=p=>{
  const t=p?.thumbnail;
  return p?.deleting!==true&&p?.complete===true&&t?.complete===true&&PUBLIC_ID.test(p.key||"")&&PUBLIC_ID.test(p.hash||"")&&PUBLIC_ID.test(t.hash||"")&&t.sourceHash===p.hash&&
    FILE_ID.test(p.id||"")&&FILE_ID.test(p.parent||"")&&FILE_ID.test(t.id||"")&&FILE_ID.test(t.folder||"")&&t.name===p.key+".jpg"&&t.mime==="image/jpeg"&&Number.isSafeInteger(t.size)&&t.size>=16&&t.size<=THUMB_MAX?
    JSON.stringify([p.folder,p.album,p.id,p.parent,p.hash,t.id,t.folder,t.hash,t.size]):null;
};
async function scheduleEarlier(storage,when){
  const current=await storage.getAlarm();if(current===null||current>when)await storage.setAlarm(when);
}
async function cachedThumb(storage,source,ownerEmail){
  return readPrivateThumbCache(storage,cacheKey(source),sourceStamp(source),source?.thumbnail,ownerEmail);
}
async function readPrivateThumbCache(storage,key,stamp,thumbnail,ownerEmail){
  if(!stamp)return null;
  try{
    const hit=await storage.get(key);
    if(!hit)return null;
    if(hit.stamp!==stamp||hit.ownerEmail!==ownerEmail||!Number.isSafeInteger(hit.expires)||hit.expires<=Date.now()||hit.expires>Date.now()+THUMB_CACHE_TTL||!(hit.bytes instanceof ArrayBuffer)){
      return null;
    }
    const bytes=new Uint8Array(hit.bytes);
    return bytes.length===thumbnail.size&&thumbDimensions(bytes)&&await fileHash(bytes)===thumbnail.hash?bytes:null;
  }catch{return null;}
}
async function storeThumbCache(storage,source,bytes,ownerEmail){
  const stamp=sourceStamp(source);if(!stamp||!bytes||bytes.length!==source.thumbnail.size||!thumbDimensions(bytes))return;
  try{
    const expires=Date.now()+THUMB_CACHE_TTL;
    await scheduleEarlier(storage,expires);
    // Verified data only, associated with currently indexed source and derivative.
    await storage.transaction(async tx=>{
      const idx=await tx.get(FAMILY_PHOTO_INDEX),p=idx?.photos?.find(p=>p.key===source.key);
      if(sourceStamp(p)!==stamp)return;
      await tx.put(cacheKey(source),{stamp,ownerEmail,expires,bytes:bytes.slice().buffer});
    });
  }catch{/* cache failure cannot undo verified Drive transfer */}
}

const pairedCacheKey=(index,r)=>THUMB_CACHE_PREFIX+"paired:"+index+":"+r.key;
const pairedStamp=(index,r)=>{
  if(!r||r.complete!==true||r.deleting===true||!PUBLIC_ID.test(r.key||"")||!FILE_ID.test(r.root||"")||
     !(index===RECIPE_PHOTO_INDEX?RECIPE_KEY:GUESTBOOK_KEY).test(r.recipe||"")||typeof r.uid!=="string"||!r.uid)return null;
  const valid=(f,max)=>f&&FILE_ID.test(f.id||"")&&FILE_ID.test(f.folder||"")&&PUBLIC_ID.test(f.hash||"")&&f.name===r.key+".jpg"&&f.mime==="image/jpeg"&&Number.isSafeInteger(f.size)&&f.size>=16&&f.size<=max;
  if(!valid(r.photo,RECIPE_PHOTO_MAX)||!valid(r.thumbnail,THUMB_MAX)||r.photo.id===r.thumbnail.id)return null;
  return JSON.stringify([index,r.root,r.key,r.recipe,r.uid,r.photo.id,r.photo.folder,r.photo.hash,r.photo.size,r.thumbnail.id,r.thumbnail.folder,r.thumbnail.hash,r.thumbnail.size]);
};
async function storePairedThumbCache(storage,index,source,bytes,ownerEmail){
  const stamp=pairedStamp(index,source);if(!stamp||!bytes||bytes.length!==source.thumbnail.size||!thumbDimensions(bytes))return;
  try{
    if(await fileHash(bytes)!==source.thumbnail.hash)return;
    const expires=Date.now()+THUMB_CACHE_TTL;
    await scheduleEarlier(storage,expires);
    await storage.transaction(async tx=>{
      const current=(await tx.get(index))?.find(r=>r.key===source.key);
      if(pairedStamp(index,current)!==stamp||await tx.get("managedFolderId")!==source.root)return;
      await tx.put(pairedCacheKey(index,source),{stamp,ownerEmail,expires,bytes:bytes.slice().buffer});
    });
  }catch{/* cache failure does not invalidate Drive */}
}
const HD_BATCH_MAX=10_000_000,hdIds=raw=>{const ids=(raw||"").split(",");return ids.length>=2&&ids.length<=3&&ids.every(id=>PUBLIC_ID.test(id))&&new Set(ids).size===ids.length?ids:null;};
const thumbIds=raw=>{const ids=(raw||"").split(",");return ids.length<=THUMB_BATCH&&ids.every(id=>PUBLIC_ID.test(id))&&new Set(ids).size===ids.length?ids:null;};
function thumbBatchResponse(bytes,cors=false){const headers=new Headers(pdfResponse(null,cors).headers);headers.set("Content-Type","application/octet-stream");return new Response(bytes,{headers});}
function packThumbnails(items){const bytes=new Uint8Array(items.reduce((n,b)=>n+4+(b?.length||0),0)),view=new DataView(bytes.buffer);let offset=0;for(const b of items){view.setUint32(offset,b?.length||0);offset+=4;if(b){bytes.set(b,offset);offset+=b.length;}}return bytes;}
const photoBytes=r=>r.size+(r.thumbnail?.size??0);
const thumbDimensions=b=>{const d=photoDimensions(b,"image/jpeg");return d&&d.width<=360&&d.height<=360?d:null;};
const FAMILY_PHOTO_INDEX="familyPhotoIndexV1";
const PHOTO_INDEX="photoIndexV1", PHOTO_ALBUMS=10, PHOTO_COUNT=30, PHOTO_BYTES=100000000;
// Separate operational limits: original owner laboratory is unchanged.
const FAMILY_ALBUMS=100,FAMILY_PHOTOS=1000,FAMILY_PHOTO_BYTES=2_500_000_000;
const PHOTO_MIMES=new Set(["image/jpeg","image/png","image/webp"]);
const PUBLIC_ID=/^[a-f0-9]{64}$/;
const FILE_ID = /^[A-Za-z0-9_-]{1,256}$/;
const enc = new TextEncoder();
const dec = new TextDecoder();
const hex = b => Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const b64url = b => btoa(String.fromCharCode(...b)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const fromHex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
const equal = (a,b) => { if(typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let x=0; for(let i=0;i<a.length;i++) x |= a.charCodeAt(i)^b.charCodeAt(i); return x===0; };
function response(status, data, cors=false) {
  const headers = {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'","Vary":"Origin"};
  if(cors) Object.assign(headers,{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type, X-Document-Name, X-Document-Category, X-Document-Id, X-Album-Name, X-Album-Year, X-Album-Start, X-Album-End, X-Album-Id, X-Photo-Name, X-Photo-Id, X-Photo-Ids, X-Expense-Id, X-Receipt-Name, X-Receipt-Id, X-Recipe-Key, X-Recipe-Photo-Id, X-Guestbook-Key, X-Guestbook-Photo-Id, X-Issue-Key, X-Issue-Photo-Id, X-Document-Year, X-Document-Title"});
  return new Response(data===null?null:JSON.stringify(data),{status,headers});
}
function pdfResponse(bytes,cors=false){
  const headers={"Content-Type":"application/pdf","Content-Disposition":"attachment","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'","Vary":"Origin"};
  if(cors)headers["Access-Control-Allow-Origin"]=ORIGIN;
  return new Response(bytes,{status:200,headers});
}
function photoResponse(bytes,mime,cors=false){
  if(!PHOTO_MIMES.has(mime))throw new Error("mime");
  const headers=new Headers(pdfResponse(null,cors).headers);headers.set("Content-Type",mime);
  return new Response(bytes,{status:200,headers});
}
function labelName(raw,max=120){
  if(typeof raw!=="string"||raw.length>1800)return null;
  let name;try{name=decodeURIComponent(raw).normalize("NFC");}catch{return null;}
  if(!name||name.length>max||name.trim()!==name||/[\/\\\p{Cc}\p{Cf}]/u.test(name))return null;
  return name;
}
function photoName(raw,mime){
  const n=labelName(raw,180);
  return n&&((mime==="image/jpeg"&&/\.jpe?g$/i.test(n))||(mime==="image/png"&&/\.png$/i.test(n))||(mime==="image/webp"&&/\.webp$/i.test(n)))?n:null;
}
function photoDimensions(b,mime){
  // Header and dimension checks only; no server-side full image decoder.
  const view=new DataView(b.buffer,b.byteOffset,b.byteLength),n=b.length;
  const ascii=(i,t)=>i+t.length<=n&&[...t].every((c,j)=>b[i+j]===c.charCodeAt(0));
  let w=0,h=0;
  if(mime==="image/png"&&n>=33&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)&&view.getUint32(8)===13&&ascii(12,"IHDR")){
    w=view.getUint32(16);h=view.getUint32(20);
  }else if(mime==="image/jpeg"&&n>=16&&b[0]===255&&b[1]===216&&b[n-2]===255&&b[n-1]===217){
    for(let i=2;i+3<n;){
      if(b[i++]!==255)return null;
      while(i<n&&b[i]===255)i++;
      const m=b[i++];if(m===0xda||m===0xd9||i+2>n)break;
      const len=view.getUint16(i);if(len<2||i+len>n)return null;
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)){
        if(len<8)return null;h=view.getUint16(i+3);w=view.getUint16(i+5);break;
      }
      i+=len;
    }
  }else if(mime==="image/webp"&&n>=30&&ascii(0,"RIFF")&&ascii(8,"WEBP")&&view.getUint32(4,true)===n-8){
    const len=view.getUint32(16,true);if(len+20>n)return null;
    if(ascii(12,"VP8X")&&len===10&&!(b[20]&2)){
      w=1+b[24]+(b[25]<<8)+(b[26]<<16);h=1+b[27]+(b[28]<<8)+(b[29]<<16);
    }else if(ascii(12,"VP8 ")&&len>=10&&b[23]===157&&b[24]===1&&b[25]===42){
      w=view.getUint16(26,true)&0x3fff;h=view.getUint16(28,true)&0x3fff;
    }else if(ascii(12,"VP8L")&&len>=5&&b[20]===47){
      const x=view.getUint32(21,true);w=1+(x&0x3fff);h=1+((x>>>14)&0x3fff);
    }
  }
  return w>0&&h>0&&w<=12000&&h<=12000&&w*h<=40000000?{width:w,height:h}:null;
}
function albumYear(raw){
  if(raw==="undated")return 0;
  if(raw===null)return null; // Existing V0.6.7 clients create legacy logical albums.
  if(!/^\d{4}$/.test(raw)||Number(raw)<1800||Number(raw)>new Date().getUTCFullYear()+1)return undefined;
  return Number(raw);
}
const yearCode=y=>y===0?"undated":String(y);
const yearLabel=y=>y===0?"Non daté":String(y);
function publicAlbum(a){return {id:a.key,name:a.name,year:a.year||null,createdAt:a.createdAt,folderReady:a.year==null||a.folderReady===true,managed:a.year!=null,moving:a.moveTo!==undefined,...(a.moveTo!==undefined?{moveTarget:yearCode(a.moveTo)}:{})};}
function publicPhoto(r){return {id:r.key,album:r.album,name:r.name,mime:r.mime,size:r.size,width:r.width,height:r.height,createdAt:r.createdAt,complete:r.complete===true};}
function documentName(raw){
  if(typeof raw!=="string"||raw.length>1800)return null;
  let name;
  try{name=decodeURIComponent(raw).normalize("NFC");}catch{return null;}
  if(name.length>180||name.length<5||name!==name.trim()||/[\/\\\p{Cc}\p{Cf}]/u.test(name)||! /\.pdf$/i.test(name))return null;
  return name;
}
function publicDoc(r){
  return {id:r.key,name:r.name,category:r.category,size:r.size,complete:r.complete===true,createdAt:r.createdAt??null};
}
function pilotDoc(r){
  return {...r,key:"pilot",name:PILOT_NAME,category:"pilote"};
}
function configured(e) {
  return !!(e.OAUTH_STORE && e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET && e.ATC_OWNER_FIREBASE_UID && e.ATC_OWNER_GOOGLE_EMAIL && /^[0-9a-f]{64}$/.test(e.ATC_TOKEN_KEY || "") && /^[A-Za-z0-9_-]+$/.test(e.ATC_LAB_FOLDER_ID || ""));
}
async function verifiedMember(request, env, acceptsUid) {
  const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(request.headers.get("Authorization") || "");
  if (!match || match[0].length > 12000 || !env.FIREBASE_WEB_API_KEY) return false;
  const token = match[1];
  // Firebase verifies the token before any JWT claims are trusted.
  const lookup = await upstream("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
    encodeURIComponent(env.FIREBASE_WEB_API_KEY), {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({idToken:token})
  });
  const user = lookup.users?.[0];
  const part = token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
  const claims = JSON.parse(dec.decode(Uint8Array.from(atob(part),c=>c.charCodeAt(0))));
  const now = Math.floor(Date.now()/1000);
  // Missing revocation metadata fails closed for this privileged route.
  if (!user || typeof user.localId !== "string" || !acceptsUid(user.localId) || user.localId !== claims.sub ||
      user.emailVerified !== true || user.disabled === true ||
      claims.aud !== "ispagnac-famille" || claims.iss !== "https://securetoken.google.com/ispagnac-famille" ||
      !Number.isSafeInteger(claims.auth_time) || claims.auth_time <= 0 || claims.auth_time > now ||
      !Number.isSafeInteger(claims.iat) || claims.iat < claims.auth_time || claims.iat > now ||
      !Number.isSafeInteger(claims.exp) || claims.exp <= now ||
      typeof user.validSince !== "string" || !/^\d+$/.test(user.validSince) ||
      !Number.isSafeInteger(Number(user.validSince)) || claims.auth_time < Number(user.validSince)) return false;
  const member = await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/members/" +
    encodeURIComponent(user.localId), {headers:{Authorization:"Bearer "+token}});
  return member.fields?.active?.booleanValue === true ? user.localId : false;
}
async function owner(request,env){return !!await verifiedMember(request,env,uid=>uid===env.ATC_OWNER_FIREBASE_UID);}
async function familyMember(request,env){
  // Every active, verified portal member may participate. Owner routes remain separate.
  return receiptMember(request,env);
}
async function receiptMember(request,env){
  // Separate access policy: all active, verified portal members; album pilot remains unchanged.
  return verifiedMember(request,env,uid=>typeof uid==="string"&&uid.length>0&&uid.length<=128);
}
async function receiptExpense(request,id,uid){
  if(!EXPENSE_ID.test(id||""))return null;
  let row;try{row=await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/familyExpenses/"+encodeURIComponent(id),{headers:{Authorization:request.headers.get("Authorization")}});}
  catch(err){if(err instanceof UpstreamError&&(err.status===404||err.status===403))return null;throw err;}
  const fields=row?.fields||{},date=fields.date?.stringValue,ownerUid=fields.ownerUid?.stringValue,label=fields.label?.stringValue;
  if(ownerUid!==uid||typeof label!=="string"||!label||label.length>200||typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const dt=new Date(date+"T00:00:00Z");
  if(!Number.isFinite(dt.getTime())||dt.toISOString().slice(0,10)!==date||albumYear(date.slice(0,4))===undefined)return null;
  return {year:date.slice(0,4),label};
}
const receiptMime=m=>m==="application/pdf"||PHOTO_MIMES.has(m);
const receiptName=(n,m)=>m==="application/pdf"?documentName(n):photoName(n,m);
const receiptContent=(b,m)=>m==="application/pdf"?isPdf(b):!!photoDimensions(b,m);
function publicReceipt(r,uid){return {id:r.key,expense:r.expense,expenseLabel:r.expenseLabel,year:r.year,name:r.name,mime:r.mime,size:r.size,createdAt:r.createdAt,complete:r.complete===true,deleting:r.deleting===true,mine:r.uid===uid};}
async function receiptParent(s,root,year,access,recheck,create){
  if(!/^\d{4}$/.test(year)||albumYear(year)===undefined)throw Error("receipt-year");
  const prefix="familyReceiptFoldersV1:"+root+":";
  const docs=await photoFolder(s,prefix+"documents",root,"Documents familiaux",access,recheck,create);
  const y=await photoFolder(s,prefix+"year:"+year,docs,year,access,recheck,create);
  return photoFolder(s,prefix+"receipts:"+year,y,"Factures et justificatifs",access,recheck,create);
}
async function standaloneParent(s,root,year,category,access,recheck,create){
  if(!/^\d{4}$/.test(year)||albumYear(year)===undefined||!FAMILY_DOC_CATEGORIES.has(category))throw Error("document-category-year");
  const prefix="familyReceiptFoldersV1:"+root+":";
  const docs=await photoFolder(s,prefix+"documents",root,"Documents familiaux",access,recheck,create);
  const y=await photoFolder(s,prefix+"year:"+year,docs,year,access,recheck,create);
  return photoFolder(s,prefix+"standalone:"+year+":"+category,y,FAMILY_DOC_CATEGORIES.get(category),access,recheck,create);
}
function publicStandalone(r,uid){return {id:r.key,title:r.title,category:r.category,year:r.year,name:r.name,mime:r.mime,size:r.size,createdAt:r.createdAt,complete:r.complete===true,deleting:r.deleting===true,mine:r.uid===uid};}
// The catalogue currently contains discovery IDs 1–150; extend this allowlist when adding recipes.
async function recipeInfo(request,key){
  if(!RECIPE_KEY.test(key||""))return null;
  if(key.startsWith("discovery-"))return {title:key};
  let row;try{row=await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/familyRecipes/"+key.slice(7),{headers:{Authorization:request.headers.get("Authorization")}});}
  catch(err){if(err instanceof UpstreamError&&(err.status===404||err.status===403))return null;throw err;}
  const title=row?.fields?.title?.stringValue;return typeof title==="string"&&title.trim()&&title.length<=120?{title}:null;
}
async function guestbookInfo(request,key,uid){
  if(!GUESTBOOK_KEY.test(key||""))return null;
  let row;try{row=await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/familyGuestbook/"+key,{headers:{Authorization:request.headers.get("Authorization")}});}
  catch(err){if(err instanceof UpstreamError&&(err.status===404||err.status===403))return null;throw err;}
  if(row?.fields?.ownerUid?.stringValue!==uid)return null;
  return {title:"Souvenir du livre d’or"};
}
async function guestbookPhotoFolders(s,root,key,access,recheck,create){
  if(!GUESTBOOK_KEY.test(key))throw Error("guestbook-key");
  const prefix="familyGuestbookPhotoFoldersV1:"+root+":";
  const base=await photoFolder(s,prefix+"base",root,"Photographies du livre d’or",access,recheck,create);
  const parent=await photoFolder(s,prefix+key,base,key,access,recheck,create);
  const thumb=await photoFolder(s,prefix+key+":thumb",parent,"Miniatures",access,recheck,create);
  return {parent,thumb};
}
async function issueInfo(request,key,uid){
  if(!GUESTBOOK_KEY.test(key||""))return null;
  let row;try{row=await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/familyIssues/"+key,{headers:{Authorization:request.headers.get("Authorization")}});}
  catch(err){if(err instanceof UpstreamError&&(err.status===404||err.status===403))return null;throw err;}
  if(row?.fields?.ownerUid?.stringValue!==uid)return null;
  return {title:"Photo de signalement"};
}
async function issuePhotoFolders(s,root,key,access,recheck,create){
  if(!GUESTBOOK_KEY.test(key))throw Error("issue-key");
  const prefix="familyIssuePhotoFoldersV1:"+root+":";
  const base=await photoFolder(s,prefix+"base",root,"Photographies des anomalies",access,recheck,create);
  const parent=await photoFolder(s,prefix+key,base,key,access,recheck,create);
  const thumb=await photoFolder(s,prefix+key+":thumb",parent,"Miniatures",access,recheck,create);
  return {parent,thumb};
}
function recipePair(b){
  if(b.length<36||b.length>RECIPE_PHOTO_MAX+THUMB_MAX+4)return null;
  const n=new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(0);
  if(n<16||n>RECIPE_PHOTO_MAX||b.length-4-n<16||b.length-4-n>THUMB_MAX)return null;
  const photo=b.subarray(4,4+n),thumb=b.subarray(4+n),d=photoDimensions(photo,"image/jpeg");
  return d&&Math.max(d.width,d.height)<=2560&&thumbDimensions(thumb)?{photo,thumb}:null;
}
function recipePhotoView(r,uid){return {id:r.key,recipe:r.recipe,title:r.title,size:r.photo.size,createdAt:r.createdAt,complete:r.complete===true,deleting:r.deleting===true,mine:r.uid===uid};}
async function recipePhotoFolders(s,root,recipe,access,recheck,create){
  if(!RECIPE_KEY.test(recipe))throw Error("recipe-key");
  const prefix="familyRecipePhotoFoldersV1:"+root+":";
  const base=await photoFolder(s,prefix+"base",root,"Photographies des recettes",access,recheck,create);
  const parent=await photoFolder(s,prefix+recipe,base,recipe,access,recheck,create);
  const thumb=await photoFolder(s,prefix+recipe+":thumb",parent,"Miniatures",access,recheck,create);
  return {parent,thumb};
}
function familyDates(request,year){
  const start=request.headers.get("X-Album-Start")||"",end=request.headers.get("X-Album-End")||"";
  const valid=v=>{if(!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(v))return false;const dt=new Date(v+"T00:00:00Z");return !Number.isNaN(dt.getTime())&&dt.toISOString().slice(0,10)===v;};
  if((start&&(!valid(start)||albumYear(start.slice(0,4))===undefined))||(end&&(!valid(end)||albumYear(end.slice(0,4))===undefined))||(start&&end&&end<start))return null;
  const inferred=(start||end).slice(0,4);
  if(inferred&&(albumYear(inferred)===undefined||(year!==0&&year!==Number(inferred))))return null;
  return {start,end,year:year||Number(inferred)||0};
}
function familyAlbum(a,uid){return {...publicAlbum(a),start:a.start||"",end:a.end||"",creatorUid:a.creatorUid,mine:a.creatorUid===uid};}
function familyPhoto(p,uid){return {...publicPhoto(p),contributorUid:p.contributorUid,mine:p.contributorUid===uid,thumbnailReady:p.deleting!==true&&p.thumbnail?.complete===true,deleting:p.deleting===true};}

class UpstreamError extends Error {
  constructor(status){super("upstream");this.status=status;}
}
async function upstream(url, options={}) {
  const res=await fetch(url,{...options,redirect:"manual",signal:AbortSignal.timeout(12000)});
  if(!res.ok) throw new UpstreamError(res.status);
  return res.json();
}
async function token(env, params) {
  return upstream("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({...params,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET})});
}
async function account(env, access) {
  const info=await upstream("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)",{headers:{Authorization:"Bearer "+access}});
  if(info.user?.emailAddress?.toLowerCase()!==env.ATC_OWNER_GOOGLE_EMAIL.toLowerCase()) throw new Error("owner");
}
async function driveFolder(id, access) {
  if(typeof id!=="string" || !FILE_ID.test(id)) throw new Error("folder-id");
  return upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(id)+"?fields=mimeType,trashed,ownedByMe,shared",{headers:{Authorization:"Bearer "+access}});
}
function isPrivateFolder(f) {
  return f?.mimeType===FOLDER_MIME && f.trashed===false && f.ownedByMe===true && f.shared===false;
}
// Separate stable reservations for new photo folders. No search/adoption of arbitrary Drive folders.
async function photoFolder(storage,key,parent,name,access,recheck,create){
  if(!FILE_ID.test(parent))throw Error("photo-folder-parent");
  let ref=await storage.get(key);
  if(!ref&&create){
    const generated=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
    const id=generated.ids?.[0];if(typeof id!=="string"||!FILE_ID.test(id))throw Error("photo-folder-id");
    if(!await recheck())throw Error("owner");
    ref=await storage.transaction(async tx=>{
      const existing=await tx.get(key);if(existing)return existing;
      const candidate={id,parent,name,ready:false};await tx.put(key,candidate);return candidate;
    });
  }
  if(!ref||!FILE_ID.test(ref.id)||ref.parent!==parent||ref.name!==name||(!create&&ref.ready!==true))throw Error("photo-folder-state");
  const metadata=()=>upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(ref.id)+"?fields=id,name,mimeType,trashed,ownedByMe,shared,parents",{headers:{Authorization:"Bearer "+access}});
  let info;
  try{info=await metadata();}
  catch(err){
    if(!(err instanceof UpstreamError)||err.status!==404||!create||ref.ready===true)throw err;
    if(!await recheck())throw Error("owner");
    try{await upstream("https://www.googleapis.com/drive/v3/files?fields=id",{method:"POST",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({id:ref.id,name,mimeType:FOLDER_MIME,parents:[parent]})});}
    catch(e){if(!(e instanceof UpstreamError)||e.status!==409)throw e;}
    info=await metadata();
  }
  if(!isPrivateFolder(info)||info.id!==ref.id||info.name!==name||!Array.isArray(info.parents)||info.parents.length!==1||info.parents[0]!==parent)throw Error("photo-folder-private");
  if(ref.ready!==true){
    if(!await recheck())throw Error("owner");
    await storage.transaction(async tx=>{
      const current=await tx.get(key);
      if(current?.id!==ref.id||current.parent!==parent||current.name!==name)throw Error("photo-folder-state");
      await tx.put(key,{...current,ready:true});
    });
  }
  return ref.id;
}
async function albumParent(storage,root,album,access,recheck,create=false,family=false){
  if(album.year==null)return root;
  if(album.folder!==root||!PUBLIC_ID.test(album.key)||albumYear(yearCode(album.year))!==album.year)throw Error("album-folder-state");
  const prefix=(family?"familyPhotoFoldersV1:":"photoFoldersV1:")+root+":";
  const photos=await photoFolder(storage,prefix+"photos",root,family?"Photographies familiales":"Photographies",access,recheck,create);
  const year=await photoFolder(storage,prefix+"year:"+album.year,photos,yearLabel(album.year),access,recheck,create);
  return photoFolder(storage,prefix+"album:"+album.key,year,album.name,access,recheck,create);
}
// Limit the actual bytes read, regardless of the advertised Content-Length.
async function boundedBytes(message, max=PILOT_MAX) {
  const claimed=message.headers.get("Content-Length");
  if(claimed!==null && (!/^\d+$/.test(claimed) || Number(claimed)>max)) throw new Error("size");
  if(!message.body) throw new Error("size");
  const reader=message.body.getReader(), chunks=[];
  let size=0;
  try {
    while(true){
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>max){await reader.cancel();throw new Error("size");}
      chunks.push(value);
    }
  } finally {reader.releaseLock();}
  const bytes=new Uint8Array(size);
  let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return bytes;
}
const fileHash=async bytes=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
const isPdf=bytes=>bytes.length>=5 && dec.decode(bytes.subarray(0,5))==="%PDF-";
async function pilotMetadata(id, access){
  return upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(id)+"?fields=id,name,mimeType,trashed,ownedByMe,shared,parents,size,capabilities(canDownload)",{headers:{Authorization:"Bearer "+access}});
}
function validPilot(f, record){
  return f?.id===record.id && f.name===(record.name??PILOT_NAME) && f.mimeType===(record.mime??"application/pdf") &&
    f.trashed===false && f.ownedByMe===true && f.shared===false &&
    Array.isArray(f.parents) && f.parents.length===1 && f.parents[0]===record.folder &&
    f.size===String(record.size) && f.capabilities?.canDownload===true;
}
async function createPilot(record, bytes, access){
  const boundary="atc_"+random();
  const metadata={id:record.id,name:record.name??PILOT_NAME,mimeType:record.mime??"application/pdf",parents:[record.folder]};
  const body=new Blob([
    "--"+boundary+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify(metadata)+"\r\n",
    "--"+boundary+"\r\nContent-Type: "+(record.mime??"application/pdf")+"\r\n\r\n",bytes,"\r\n--"+boundary+"--\r\n"
  ]);
  return upstream("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",{
    method:"POST",headers:{Authorization:"Bearer "+access,"Content-Type":"multipart/related; boundary="+boundary},body
  });
}
async function verifiedBytes(record,access){
  const res=await fetch("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(record.id)+"?alt=media",{
    headers:{Authorization:"Bearer "+access},redirect:"manual",signal:AbortSignal.timeout(12000)
  });
  if(!res.ok) throw new UpstreamError(res.status);
  const bytes=await boundedBytes(res,record.size);
  return bytes.length===record.size && await fileHash(bytes)===record.hash ? bytes : null;
}
async function verifyPilot(record,access){return !!await verifiedBytes(record,access);
}
async function encrypt(env, value, context="atc-drive-v1") {
  const key=await crypto.subtle.importKey("raw",fromHex(env.ATC_TOKEN_KEY),"AES-GCM",false,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(context)},key,enc.encode(value));
  return {iv:hex(iv),cipher:hex(new Uint8Array(cipher))};
}
async function decrypt(env, value, context="atc-drive-v1") {
  const key=await crypto.subtle.importKey("raw",fromHex(env.ATC_TOKEN_KEY),"AES-GCM",false,["decrypt"]);
  return dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:fromHex(value.iv),additionalData:enc.encode(context)},key,fromHex(value.cipher)));
}
const SUPPORT_ROUTES=new Set(["list","create","update","delete"]);
const SUPPORT_PREFIX="appSupportV1:",SUPPORT_MAX=200;
const SUPPORT_AREAS=new Set(["connexion","sejours","souvenirs","explorer","recettes","gestion","mobilite","autre"]);
function supportText(v,max,required=true){
  return typeof v==="string"&&v===v.trim()&&v.length<=max&&(!required||v.length>0)&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v);
}
async function supportBody(request){
  if(request.headers.get("Content-Type")!=="application/json")return null;
  try {const v=JSON.parse(dec.decode(await boundedBytes(request,16000)));return v&&typeof v==="object"&&!Array.isArray(v)?v:null;}catch{return null;}
}
function supportKeys(v,keys){return Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));}
function supportPublic(r,uid,admin){const {ownerUid,...data}=r;return {...data,mine:ownerUid===uid,...(admin?{ownerUid}:{})};}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    const family=url.pathname.startsWith("/family/"),route=url.pathname.split("/").pop();
    if(url.pathname.startsWith("/support/")){
      const cors=request.headers.get("Origin")===ORIGIN;
      if(url.origin!==HOST||!cors)return response(403,{error:"Origine refusee"},cors);
      if(!SUPPORT_ROUTES.has(route)||url.pathname!=="/support/"+route)return response(404,{error:"Introuvable"},cors);
      if(request.method==="OPTIONS")return response(204,null,true);
      if(request.method!=="POST")return response(405,{error:"Methode refusee"},cors);
      if(!env.OAUTH_STORE||!env.ATC_OWNER_FIREBASE_UID)return response(503,{error:"Configuration incomplete"},cors);
      try{
        if(!await receiptMember(request,env))return response(403,{error:"Acces refuse"},cors);
        const headers={Authorization:request.headers.get("Authorization")};let body;
        if(route!=="list"){
          const v=await supportBody(request);if(!v)return response(400,{error:"Signalement non conforme"},cors);
          headers["Content-Type"]="application/json";body=JSON.stringify(v);
        }
        const store=env.OAUTH_STORE.get(env.OAUTH_STORE.idFromName("atc-owner-v1"));
        const result=await store.fetch("https://internal/support/"+route,{method:"POST",headers,body});
        return response(result.status,await result.json(),cors);
      }catch{return response(503,{error:"Support indisponible"},cors);}
    }
    const recipePhotoRoute=family&&url.pathname==="/family/"+route&&RECIPE_PHOTO_ROUTES.has(route);
    const issuePhotoRoute=family&&url.pathname==="/family/"+route&&ISSUE_PHOTO_ROUTES.has(route);
    const guestbookPhotoRoute=family&&url.pathname==="/family/"+route&&GUESTBOOK_PHOTO_ROUTES.has(route);
    const standaloneRoute=family&&url.pathname==="/family/"+route&&FAMILY_DOC_ROUTES.has(route);
    const receiptRoute=family&&url.pathname==="/family/"+route&&RECEIPT_ROUTES.has(route);
     const familyRoute=family&&url.pathname==="/family/"+route&&(FAMILY_PHOTO_ROUTES.has(route)||receiptRoute||standaloneRoute||recipePhotoRoute||guestbookPhotoRoute||issuePhotoRoute);
    if(family&&!familyRoute)return response(404,{error:"Introuvable"});
    if(!familyRoute&& !["/oauth/start","/oauth/callback","/oauth/probe","/oauth/folder","/oauth/pilot","/oauth/doc-upload","/oauth/doc-list","/oauth/doc-download","/oauth/photo-album","/oauth/photo-move","/oauth/photo-list","/oauth/photo-upload","/oauth/photo-read"].includes(url.pathname)) {
      if(url.pathname==="/" && request.method==="GET") return response(200,{service:"ATC Documents",version:"0.6.27",mode:"oauth-lab",drive:false});
      return legacy.fetch(request,env);
    }
    const callback=url.pathname==="/oauth/callback";
    const cors=request.headers.get("Origin")===ORIGIN;
    try {
      if(url.origin!==HOST) return response(403,{error:"Hote refuse"},cors);
      if(!callback && !cors) return response(403,{error:"Origine refusee"});
      if(!callback && request.method==="OPTIONS") return response(204,null,true);
      if(request.method!==(callback?"GET":"POST")) return response(405,{error:"Methode refusee"},cors);
      if(!configured(env)) return response(503,{error:"Configuration OAuth incomplete"},cors);
      // Family HD reads, like batches, authenticate in the Durable Object before any Drive access.
      if(!callback&&!(familyRoute&&(route==="photo-read"||route==="photo-read-batch"||route.endsWith("photo-thumb-batch")))) {
        let authorized=false;
        try { authorized=(receiptRoute||standaloneRoute||recipePhotoRoute||guestbookPhotoRoute||issuePhotoRoute)?!!await receiptMember(request,env):familyRoute?!!await familyMember(request,env):await owner(request,env); } catch { /* fail closed */ }
        if(!authorized) return response(403,{error:familyRoute?"Acces familial requis":"Proprietaire requis"},cors);
      }
      const store=env.OAUTH_STORE.get(env.OAUTH_STORE.idFromName("atc-owner-v1"));
      const path=url.pathname.split("/").pop();
      if(recipePhotoRoute||guestbookPhotoRoute||issuePhotoRoute){
        const prefix=issuePhotoRoute?"issue-photo-":guestbookPhotoRoute?"guestbook-photo-":"recipe-photo-",keyHeader=issuePhotoRoute?"X-Issue-Key":guestbookPhotoRoute?"X-Guestbook-Key":"X-Recipe-Key",idHeader=issuePhotoRoute?"X-Issue-Photo-Id":guestbookPhotoRoute?"X-Guestbook-Photo-Id":"X-Recipe-Photo-Id";
        const keyPattern=(guestbookPhotoRoute||issuePhotoRoute)?GUESTBOOK_KEY:RECIPE_KEY;
        const headers={Authorization:request.headers.get("Authorization")};let body;
        if(path===prefix+"upload"){
          const key=request.headers.get(keyHeader);
          if(!keyPattern.test(key||"")||request.headers.get("Content-Type")!=="application/octet-stream")return response(400,{error:"Photo de recette non conforme"},cors);
          headers[keyHeader]=key;headers["Content-Type"]="application/octet-stream";
          try{body=await boundedBytes(request,RECIPE_PHOTO_MAX+THUMB_MAX+4);}catch{return response(413,{error:"Photo trop volumineuse"},cors);}
          if(!recipePair(body))return response(415,{error:"Photo ou miniature non conforme"},cors);
        }else if(path===prefix+"thumb-batch"){
          const ids=thumbIds(request.headers.get("X-Photo-Ids"));if(!ids)return response(400,{error:"Identifiants invalides"},cors);headers["X-Photo-Ids"]=ids.join(",");
        }else if(path!==prefix+"list"){
          const id=request.headers.get(idHeader);if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"},cors);
          headers[idHeader]=id;
        }
        const staged=path===prefix+"upload"&&url.searchParams.get("staged")==="1";
        const result=await store.fetch("https://internal/family/"+path+(staged?"?staged=1":""),{method:"POST",headers,body});
        if(path===prefix+"thumb-batch"&&result.ok)return thumbBatchResponse(await boundedBytes(result,THUMB_BATCH_MAX),cors);
        if((path===prefix+"read"||path===prefix+"thumb")&&result.ok)return photoResponse(await boundedBytes(result,path===prefix+"thumb"?THUMB_MAX:RECIPE_PHOTO_MAX),"image/jpeg",cors);
        return response(result.status,await result.json(),cors);
      }
      if(receiptRoute||standaloneRoute){
         const prefix=standaloneRoute?"document-":"receipt-", idHeader=standaloneRoute?"X-Document-Id":"X-Receipt-Id";
         const headers={Authorization:request.headers.get("Authorization")};let body;
         if(path===prefix+"upload"){
           const id=request.headers.get("X-Expense-Id"),name=request.headers.get(standaloneRoute?"X-Document-Name":"X-Receipt-Name"),mime=request.headers.get("Content-Type");
           if(!receiptMime(mime)||!receiptName(name,mime)||!standaloneRoute&&!EXPENSE_ID.test(id||""))return response(400,{error:"Justificatif non conforme"},cors);
           try{body=await boundedBytes(request);}catch{return response(413,{error:"Fichier trop volumineux"},cors);}
           if(!receiptContent(body,mime))return response(415,{error:"Format non conforme"},cors);
           if(standaloneRoute){
             const year=request.headers.get("X-Document-Year"),category=request.headers.get("X-Document-Category"),title=request.headers.get("X-Document-Title");
             if(!/^\d{4}$/.test(year||"")||albumYear(year)===undefined||!FAMILY_DOC_CATEGORIES.has(category)||!labelName(title))return response(400,{error:"Classement invalide"},cors);
             Object.assign(headers,{"X-Document-Year":year,"X-Document-Category":category,"X-Document-Title":title,"X-Document-Name":name,"Content-Type":mime});
           }else Object.assign(headers,{"X-Expense-Id":id,"X-Receipt-Name":name,"Content-Type":mime});
         }else if(path!==prefix+"list"){
           const id=request.headers.get(idHeader);if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"},cors);
           headers[idHeader]=id;
         }
         const result=await store.fetch("https://internal/family/"+path,{method:"POST",headers,body});
         if(path===prefix+"read"&&result.ok){
           const mime=result.headers.get("Content-Type");
           if(!receiptMime(mime))return response(503,{error:"Justificatif indisponible"},cors);
           const b=await boundedBytes(result);return mime==="application/pdf"?pdfResponse(b,cors):photoResponse(b,mime,cors);
         }
         return response(result.status,await result.json(),cors);
       }
       if(PHOTO_ROUTES.has(path)||familyRoute){
        const headers={Authorization:request.headers.get("Authorization")};let body;
        if(path==="photo-album"){
          const name=request.headers.get("X-Album-Name");if(!labelName(name))return response(400,{error:"Nom album invalide"},cors);
          headers["X-Album-Name"]=name;
          const rawYear=request.headers.get("X-Album-Year");
          if(albumYear(rawYear)===undefined)return response(400,{error:"Annee invalide"},cors);
          if(familyRoute){
            const dates=familyDates(request,albumYear(rawYear)??0);if(!dates)return response(400,{error:"Dates album invalides"});
            Object.assign(headers,{"X-Album-Year":yearCode(dates.year),"X-Album-Start":dates.start,"X-Album-End":dates.end});
          }else if(rawYear!==null)headers["X-Album-Year"]=rawYear;
        }else if(path==="photo-cover"){
           const album=request.headers.get("X-Album-Id"),photo=request.headers.get("X-Photo-Id");if(!PUBLIC_ID.test(album||"")||!PUBLIC_ID.test(photo||""))return response(400,{error:"Identifiant invalide"},cors);
           Object.assign(headers,{"X-Album-Id":album,"X-Photo-Id":photo});
         }else if(path==="photo-album-delete"){
          const id=request.headers.get("X-Album-Id");if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"},cors);headers["X-Album-Id"]=id;
        }else if(path==="photo-move"){
          const id=request.headers.get("X-Album-Id"),rawYear=request.headers.get("X-Album-Year");
          if(!PUBLIC_ID.test(id||"")||rawYear===null||albumYear(rawYear)===undefined)return response(400,{error:"Album ou annee invalide"},cors);
          Object.assign(headers,{"X-Album-Id":id,"X-Album-Year":rawYear});
        }else if(path==="photo-upload"){
          const name=request.headers.get("X-Photo-Name"),album=request.headers.get("X-Album-Id"),mime=request.headers.get("Content-Type");
          if(!PUBLIC_ID.test(album||"")||!photoName(name,mime))return response(400,{error:"Nom ou album invalide"},cors);
          if(!PHOTO_MIMES.has(mime))return response(415,{error:"Format photo refuse"},cors);
          try{body=await boundedBytes(request);}catch{return response(413,{error:"Photo trop volumineuse ou illisible"},cors);}
          if(!photoDimensions(body,mime))return response(415,{error:"Format ou dimensions refuses"},cors);
          Object.assign(headers,{"Content-Type":mime,"X-Photo-Name":name,"X-Album-Id":album});
        }else if(path==="photo-thumb-batch"||path==="photo-read-batch"){
          const ids=(path==="photo-read-batch"?hdIds:thumbIds)(request.headers.get("X-Photo-Ids"));if(!ids)return response(400,{error:"Identifiants invalides"},cors);
          headers["X-Photo-Ids"]=ids.join(",");
        }else if(path==="photo-read"||path==="photo-thumb-read"||path==="photo-thumb-upload"||path==="photo-delete"){
          const id=request.headers.get("X-Photo-Id");if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"},cors);
          headers["X-Photo-Id"]=id;
          if(path==="photo-thumb-upload"){
            if(request.headers.get("Content-Type")!=="image/jpeg")return response(415,{error:"Miniature JPEG requise"},cors);
            try{body=await boundedBytes(request,THUMB_MAX);}catch{return response(413,{error:"Miniature trop volumineuse"},cors);}
            if(!thumbDimensions(body))return response(415,{error:"Miniature non conforme"},cors);
            headers["Content-Type"]="image/jpeg";
          }
        }
        const result=await store.fetch("https://internal/"+(familyRoute?"family/":"")+path,{method:"POST",headers,body});
        if(path==="photo-read-batch"&&result.ok){
          if(result.headers.get("Content-Type")!=="application/octet-stream")return response(503,{error:"Photos indisponibles"},cors);
          const final=thumbBatchResponse(await boundedBytes(result,HD_BATCH_MAX+12),cors);
          const timing=result.headers.get("Server-Timing");
          if(timing)final.headers.set("Server-Timing",timing);
          final.headers.set("Timing-Allow-Origin",ORIGIN);final.headers.set("Access-Control-Expose-Headers","Server-Timing");
          return final;
        }
        if(path==="photo-thumb-batch"&&result.ok){
          if(result.headers.get("Content-Type")!=="application/octet-stream")return response(503,{error:"Miniatures indisponibles"},cors);
          return thumbBatchResponse(await boundedBytes(result,THUMB_BATCH_MAX),cors);
        }
        if((path==="photo-read"||path==="photo-thumb-read")&&result.ok){
          const mime=result.headers.get("Content-Type");
          if(!PHOTO_MIMES.has(mime))return response(503,{error:"Photo indisponible"},cors);
          const final=photoResponse(await boundedBytes(result,path==="photo-thumb-read"?THUMB_MAX:PILOT_MAX),mime,cors);
          if(familyRoute&&path==="photo-read"){
            const timing=result.headers.get("Server-Timing");
            if(timing)final.headers.set("Server-Timing",timing);
            final.headers.set("Timing-Allow-Origin",ORIGIN);
            final.headers.set("Access-Control-Expose-Headers","Server-Timing");
          }
          return final;
        }
        return response(result.status,await result.json(),cors);
      }
      if(DOC_ROUTES.has(path)){
        const headers={Authorization:request.headers.get("Authorization")};
        let body;
        if(path==="doc-upload"){
          const name=request.headers.get("X-Document-Name"),category=request.headers.get("X-Document-Category");
          if(!documentName(name)||!DOC_CATEGORIES.has(category))return response(400,{error:"Nom ou categorie invalide"},cors);
          if(request.headers.get("Content-Type")!=="application/pdf")return response(415,{error:"PDF requis"},cors);
          try{body=await boundedBytes(request);}catch{return response(413,{error:"Fichier trop volumineux ou illisible"},cors);}
          if(!isPdf(body))return response(415,{error:"PDF requis"},cors);
          Object.assign(headers,{"Content-Type":"application/pdf","X-Document-Name":name,"X-Document-Category":category});
        }else if(path==="doc-download"){
          const id=request.headers.get("X-Document-Id");
          if(id!=="pilot"&&!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"},cors);
          headers["X-Document-Id"]=id;
        }
        const result=await store.fetch("https://internal/"+path,{method:"POST",headers,body});
        if(path==="doc-download"&&result.ok){
          if(result.headers.get("Content-Type")!=="application/pdf")return response(503,{error:"Document indisponible"},cors);
          return pdfResponse(await boundedBytes(result),cors);
        }
        return response(result.status,await result.json(),cors);
      }
      if(path==="pilot"){
        if(request.headers.get("Content-Type")!=="application/pdf") return response(415,{error:"PDF requis"},cors);
        let bytes;
        try { bytes=await boundedBytes(request); } catch {return response(413,{error:"Fichier trop volumineux ou illisible"},cors);}
        if(!isPdf(bytes)) return response(415,{error:"PDF requis"},cors);
        const result=await store.fetch("https://internal/pilot",{method:"POST",
          headers:{Authorization:request.headers.get("Authorization"),"Content-Type":"application/pdf"},body:bytes});
        return response(result.status,await result.json(),cors);
      }
      let payload=(path==="start"||path==="folder")?{authorization:request.headers.get("Authorization")}:{ };
      if(callback) {
        const state=url.searchParams.get("state"), code=url.searchParams.get("code");
        if(!/^[a-f0-9]{64}$/.test(state||"") || !code || code.length>4096 || url.searchParams.has("error")) return response(400,{error:"Autorisation refusee"});
        payload={state,code};
      }
      const result=await store.fetch("https://internal/"+path,{method:"POST",body:JSON.stringify(payload)});
      return response(result.status,await result.json(),cors);
    } catch { return response(503,{error:"Operation OAuth indisponible"},cors); }
  }
};
export class OAuthStore {
  constructor(ctx,env){this.storage=ctx.storage;this.env=env;this.photoQueue=Promise.resolve();this.photoReadQueues=[Promise.resolve(),Promise.resolve()];this.photoReadSlot=0;this.receiptQueue=Promise.resolve();this.recipePhotoQueue=Promise.resolve();}
  // Two HD readers may overlap. Every queued mutation waits for both readers;
  // readers admitted after a mutation wait for that mutation. No persistent HD cache.
  async queuedPhotos(request,path){
    const hd=path==="/family/photo-read"||path==="/family/photo-read-batch";
    const started=performance.now(),timings={};
    const slot=hd?this.photoReadSlot++%2:0;
    const previous=hd?Promise.all([this.photoQueue,this.photoReadQueues[slot]]):
      Promise.all([this.photoQueue,...this.photoReadQueues]);
    let release;const done=new Promise(resolve=>{release=resolve;});
    if(hd)this.photoReadQueues[slot]=done;else this.photoQueue=done;
    await previous;
    timings.queue=performance.now()-started;
    try{
      const result=await this.photos(request,path,hd?timings:null);
      if(hd&&result.ok){
        timings.total=performance.now()-started;
        result.headers.set("Server-Timing",Object.entries(timings).map(([k,v])=>k+";dur="+v.toFixed(1)).join(", "));
      }
      return result;
    }finally{release();}
  }
  async alarm() {
    await this.storage.transaction(async tx=>{
      const p=await tx.get("pending");
      if(p && p.expires<=Date.now()) await tx.delete("pending");
    });
    const p=await this.storage.get("pending");
    let next=p?.expires??Infinity;
    // Bounded pages so expanding the family gallery does not load every thumbnail at once.
    let cursor;
    for(;;){
      const page=await this.storage.transaction(async tx=>{
        const entries=await tx.list({prefix:THUMB_CACHE_PREFIX,limit:40,...(cursor?{startAfter:cursor}:{})});
        const idx=await tx.get(FAMILY_PHOTO_INDEX),stamps=new Map((idx?.photos||[]).map(p=>[cacheKey(p),sourceStamp(p)]));
        for(const key of [RECIPE_PHOTO_INDEX,GUESTBOOK_PHOTO_INDEX,ISSUE_PHOTO_INDEX])for(const r of (await tx.get(key))??[])stamps.set(pairedCacheKey(key,r),pairedStamp(key,r));
        let expiry=Infinity,last;
        for(const [key,item] of entries){
          last=key;const stamp=stamps.get(key);
          if(!item||!Number.isSafeInteger(item.expires)||item.expires<=Date.now()||item.expires>Date.now()+THUMB_CACHE_TTL||!stamp||stamp!==item.stamp){
            if(item)await tx.delete(key);
          }else expiry=Math.min(expiry,item.expires);
        }
        return {size:entries.size,last,expiry};
      });
      next=Math.min(next,page.expiry);
      if(page.size<40)break;
      cursor=page.last;
    }
    if(Number.isFinite(next))await scheduleEarlier(this.storage,Math.max(Date.now()+1000,next));
  }
  async photos(request,path,timings=null){
    const e=this.env,s=this.storage,family=path.startsWith("/family/");
    if(family){path=path.slice("/family".length);if(!FAMILY_PHOTO_ROUTES.has(path.slice(1)))return response(404,{error:"Introuvable"});}
    const indexKey=family?FAMILY_PHOTO_INDEX:PHOTO_INDEX;
    const maxAlbums=family?FAMILY_ALBUMS:PHOTO_ALBUMS,maxPhotos=family?FAMILY_PHOTOS:PHOTO_COUNT,maxBytes=family?FAMILY_PHOTO_BYTES:PHOTO_BYTES;
    let uid=null;
    const identity=async()=>{try{return family?await familyMember(request,e):await owner(request,e);}catch{return false;}};
    const authStart=performance.now();
    const initial=await identity();if(timings)timings.auth=performance.now()-authStart;if(!initial)return response(403,{error:family?"Acces familial requis":"Proprietaire requis"});
    if(family)uid=initial;
    const recheck=async()=>{const current=await identity();return family?current===uid:current===true;};
    const albumView=a=>family?familyAlbum(a,uid):publicAlbum(a),photoView=p=>family?familyPhoto(p,uid):publicPhoto(p);
    const folder=await s.get("managedFolderId");
    if(typeof folder!=="string"||!FILE_ID.test(folder))return response(409,{error:"Dossier prive non configure"});
    const empty=()=>({albums:[],photos:[]});
    const read=async()=>(await s.get(indexKey))??empty();
    if(path==="/photo-list"){
      const idx=await read(),visibleAlbums=new Set(idx.albums.filter(a=>a.folder===folder&&(!family||!a.deleting||a.creatorUid===uid)).map(a=>a.key));
      return response(200,{albums:idx.albums.filter(a=>a.folder===folder&&(!family||!a.deleting||a.creatorUid===uid)).map(a=>family?{...albumView(a),deleting:a.deleting===true,coverPhotoId:idx.photos.some(p=>p.key===a.coverPhotoId&&p.album===a.key&&p.folder===folder&&p.complete===true&&!p.deleting)?a.coverPhotoId:null,canSetCover:a.creatorUid===uid&&a.folderReady===true&&!a.deleting,canDelete:a.creatorUid===uid&&idx.photos.filter(p=>p.album===a.key&&p.folder===folder).every(p=>p.contributorUid===uid)}:albumView(a)),albumYearVersion:2,...(family?{thumbnailVersion:2,deletionVersion:1,coverVersion:1,photoBatchVersion:1}:{}),photos:idx.photos.filter(p=>p.folder===folder&&visibleAlbums.has(p.album)&&(!family||(!p.deleting&&p.complete===true)||p.contributorUid===uid)).map(photoView),quota:{albums:idx.albums.length,maxAlbums,count:idx.photos.length,maxCount:maxPhotos,bytes:idx.photos.reduce((n,r)=>n+photoBytes(r),0),maxBytes}});
    }
    if(path==="/photo-cover"){
      if(!family)return response(404,{error:"Introuvable"});
      const albumId=request.headers.get("X-Album-Id"),photoId=request.headers.get("X-Photo-Id");
      if(!PUBLIC_ID.test(albumId||"")||!PUBLIC_ID.test(photoId||""))return response(400,{error:"Identifiant invalide"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      const state=await s.transaction(async tx=>{
        const i=(await tx.get(indexKey))??empty(),a=i.albums.find(a=>a.key===albumId&&a.folder===folder);
        if(!a||a.deleting||!a.folderReady)return 404;
        if(a.creatorUid!==uid)return 403;
        if(!i.photos.some(p=>p.key===photoId&&p.album===albumId&&p.folder===folder&&p.complete===true&&!p.deleting))return 404;
        await tx.put(indexKey,{...i,albums:i.albums.map(x=>x===a?{...x,coverPhotoId:photoId}:x)});
        return 200;
      });
      return state===200?response(200,{albumId,coverPhotoId:photoId}):response(state,{error:"Couverture non autorisee ou indisponible"});
    }
    if(path==="/photo-delete"||path==="/photo-album-delete"){
      if(!family)return response(404,{error:"Introuvable"});
      const albumDelete=path==="/photo-album-delete",id=request.headers.get(albumDelete?"X-Album-Id":"X-Photo-Id");
      if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"});
      const index=await read(),source=albumDelete?null:index.photos.find(p=>p.key===id&&p.folder===folder);
      const album=index.albums.find(a=>a.key===(albumDelete?id:source?.album)&&a.folder===folder);
      if(!album||(!albumDelete&&!source))return response(404,{error:"Album ou photo indisponible"});
      const allPhotos=albumDelete?index.photos.filter(p=>p.album===album.key&&p.folder===folder):[source];
      if(albumDelete?(album.creatorUid!==uid||allPhotos.some(p=>p.contributorUid!==uid)):source.contributorUid!==uid)return response(403,{error:"Auteur requis"});
      if(!albumDelete&&album.deleting)return response(409,{error:"Suppression de l album en cours"});
      const photos=albumDelete?allPhotos.slice(0,2):allPhotos;
      // Keep the managed folders intact: drive.file cannot prove absence of independently created children.
      // Only indexed, individually verified app files are trashed. No recursive folder mutation.
      const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
      if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
      const access=t.access_token;await account(e,access);
      if(!isPrivateFolder(await driveFolder(folder,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
      if(album.moveTo!==undefined||album.year==null)return response(409,{error:"Album non conforme"});
      let parent=null,thumbParent=null;const files=[];
      if(photos.length){
        if(!album.folderReady)return response(409,{error:"Dossier album incomplet"});
        parent=await albumParent(s,folder,album,access,recheck,false,true);
        if(photos.some(p=>p.thumbnail))thumbParent=await photoFolder(s,"familyPhotoFoldersV1:"+folder+":thumb:"+album.key,parent,"Miniatures",access,recheck,false);
      }
      for(const p of photos){
        if(!PUBLIC_ID.test(p.key)||!PUBLIC_ID.test(p.hash)||!FILE_ID.test(p.id)||p.parent!==parent||!PHOTO_MIMES.has(p.mime)||!Number.isSafeInteger(p.size)||p.size<16||p.size>PILOT_MAX)throw Error("delete-source");
        files.push({...p,folder:parent});
        const thumb=p.thumbnail;
        if(thumb){
          if(!PUBLIC_ID.test(thumb.hash)||!FILE_ID.test(thumb.id)||thumb.folder!==thumbParent||thumb.sourceHash!==p.hash||thumb.name!==p.key+".jpg"||thumb.mime!=="image/jpeg"||!Number.isSafeInteger(thumb.size)||thumb.size<16||thumb.size>THUMB_MAX)throw Error("delete-thumb");
          files.push(thumb);
        }
      }
      if(new Set(files.map(f=>f.id)).size!==files.length)throw Error("delete-duplicate");
      const verify=async f=>{
        let m;try{m=await pilotMetadata(f.id,access)}catch(err){if(err instanceof UpstreamError&&err.status===404&&f.complete!==true)return null;throw err;}
        if(m.id!==f.id||m.name!==f.name||m.mimeType!==f.mime||m.ownedByMe!==true||m.shared!==false||m.size!==String(f.size)||!Array.isArray(m.parents)||m.parents.length!==1||m.parents[0]!==f.folder||typeof m.trashed!=="boolean")throw Error("delete-metadata");
        return m;
      };
      // Verify every target before the first destructive action. Pending reservations may not exist yet.
      for(const f of files)await verify(f);
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      const keys=new Set(photos.map(p=>p.key));
      await s.transaction(async tx=>{
        const i=await tx.get(indexKey),a=i.albums.find(a=>a.key===album.key&&a.folder===folder);
        if(!a||albumDelete&&a.creatorUid!==uid||!albumDelete&&a.deleting)throw Error("delete-state");
        const selected=i.photos.filter(p=>p.folder===folder&&(albumDelete?p.album===album.key:p.key===id));
        if(selected.length!==allPhotos.length||selected.some(p=>p.contributorUid!==uid)||photos.some(p=>!selected.some(q=>q.key===p.key)))throw Error("delete-state");
        await tx.put(indexKey,{...i,albums:albumDelete?i.albums.map(a=>a.key===album.key?{...a,deleting:true}:a):i.albums,photos:i.photos.map(p=>keys.has(p.key)?{...p,deleting:true}:p)});
        for(const p of photos)await tx.delete(cacheKey(p));
      });
      // Operation may be retried after a network interruption; read state and confirm each file again.
      for(const f of files){
        const m=await verify(f);
        if(m&&!m.trashed){
          if(!await recheck())return response(403,{error:"Acces familial requis"});
          await upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(f.id)+"?fields=id,trashed",{method:"PATCH",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({trashed:true})});
          const after=await verify(f);if(!after||after.trashed!==true)throw Error("delete-not-confirmed");
        }
      }
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      const remaining=await s.transaction(async tx=>{
        const i=await tx.get(indexKey),a=i.albums.find(a=>a.key===album.key&&a.folder===folder);
        if(!a||albumDelete&&!a.deleting||photos.some(p=>!i.photos.some(q=>q.key===p.key&&q.deleting===true)))throw Error("delete-state");
        const rest=i.photos.filter(p=>!keys.has(p.key)),remaining=albumDelete?rest.filter(p=>p.album===album.key&&p.folder===folder).length:0;
        await tx.put(indexKey,{...i,albums:albumDelete&&!remaining?i.albums.filter(a=>a.key!==album.key):i.albums.map(a=>a.key===album.key&&keys.has(a.coverPhotoId)?{...a,coverPhotoId:null}:a),photos:rest});
        for(const p of photos)await tx.delete(cacheKey(p));
        return remaining;
      });
      return response(200,remaining?{deleted:false,pending:true,remaining,id}:{deleted:true,id});
    }
    if(path==="/photo-album"){
      const name=labelName(request.headers.get("X-Album-Name"));let year=albumYear(request.headers.get("X-Album-Year"));
      if(!name||year===undefined)return response(400,{error:"Nom ou annee album invalide"});
      const dates=family?familyDates(request,year??0):null;if(family&&!dates)return response(400,{error:"Dates album invalides"});if(family)year=dates.year;
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      const result=await s.transaction(async tx=>{
        const idx=(await tx.get(indexKey))??empty();
        const old=idx.albums.find(a=>a.folder===folder&&(a.year??null)===year&&a.name.toLowerCase()===name.toLowerCase());
        if(old)return old.deleting||old.moveTo!==undefined?{conflict:true}:{album:old,duplicate:true};
        if(idx.albums.some(a=>a.folder===folder&&a.moveTo===year&&a.name.toLowerCase()===name.toLowerCase()))return {conflict:true};
        if(idx.albums.length>=maxAlbums)return null;
        const album={key:random(),folder,name,year,createdAt:new Date().toISOString(),...(family?{creatorUid:uid,start:dates.start,end:dates.end}:{})};
        await tx.put(indexKey,{...idx,albums:[...idx.albums,album]});
        return {album,duplicate:false};
      });
      if(!result)return response(429,{error:"Quota albums atteint"});
      if(result.conflict)return response(409,{error:"Reclassement en cours"});
      if(year!==null){
        const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
        const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
        if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
        const access=t.access_token;await account(e,access);
        if(!isPrivateFolder(await driveFolder(folder,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
        await albumParent(s,folder,result.album,access,recheck,true,family);
        if(!await recheck())return response(403,{error:"Proprietaire requis"});
        await s.transaction(async tx=>{
          const index=(await tx.get(indexKey))??empty();
          if(!index.albums.some(a=>a.key===result.album.key&&a.folder===folder&&a.year===year))throw Error("album-state");
          await tx.put(indexKey,{...index,albums:index.albums.map(a=>a.key===result.album.key?{...a,folderReady:true}:a)});
        });
        result.album.folderReady=true;
      }
      return response(200,{album:albumView(result.album),duplicate:result.duplicate});
    }
    if(path==="/photo-move"){
      const id=request.headers.get("X-Album-Id"),year=albumYear(request.headers.get("X-Album-Year"));
      if(!PUBLIC_ID.test(id||"")||year==null)return response(400,{error:"Album ou annee invalide"});
      const idx=await read(),a=idx.albums.find(a=>a.key===id&&a.folder===folder);
      if(!a)return response(404,{error:"Album indisponible"});
      if(a.year==null||a.folderReady!==true)return response(409,{error:"Album ancien ou incomplet"});
      if(a.moveTo!==undefined&&a.moveTo!==year)return response(409,{error:"Reprendre le reclassement en cours"});
      if(idx.albums.some(other=>other.key!==id&&other.folder===folder&&(other.year===year||other.moveTo===year)&&other.name.toLowerCase()===a.name.toLowerCase()))return response(409,{error:"Nom deja utilise dans cette annee"});
      const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
      if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
      const access=t.access_token;await account(e,access);
      if(!isPrivateFolder(await driveFolder(folder,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
      if(a.year===year&&a.moveTo===undefined){
        await albumParent(s,folder,a,access,recheck);return response(200,{album:publicAlbum(a)});
      }
      const prefix="photoFoldersV1:"+folder+":",key=prefix+"album:"+id;
      const photos=await photoFolder(s,prefix+"photos",folder,"Photographies",access,recheck,false);
      const from=await photoFolder(s,prefix+"year:"+a.year,photos,yearLabel(a.year),access,recheck,false);
      const to=await photoFolder(s,prefix+"year:"+year,photos,yearLabel(year),access,recheck,true);
      const ref=await s.get(key);
      if(!ref||!FILE_ID.test(ref.id)||ref.parent!==from||ref.name!==a.name||ref.ready!==true||from===to)throw Error("album-move-state");
      if(idx.photos.some(p=>p.album===id&&p.parent!==ref.id))throw Error("album-photo-parent");
      const url="https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(ref.id);
      const metadata=()=>upstream(url+"?fields=id,name,mimeType,trashed,ownedByMe,shared,parents",{headers:{Authorization:"Bearer "+access}});
      const valid=(m,parent)=>isPrivateFolder(m)&&m.id===ref.id&&m.name===ref.name&&Array.isArray(m.parents)&&m.parents.length===1&&m.parents[0]===parent;
      let info=await metadata();
      if(!valid(info,from)&&!(a.moveTo===year&&valid(info,to)))return response(409,{error:"Dossier album non conforme"});
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      if(a.moveTo===undefined)await s.transaction(async tx=>{
        const current=(await tx.get(indexKey))??empty();
        await tx.put(indexKey,{...current,albums:current.albums.map(x=>x.key===id?{...x,moveTo:year}:x)});
      });
      if(valid(info,from)){
        if(!await recheck())return response(403,{error:"Proprietaire requis"});
        await upstream(url+"?addParents="+encodeURIComponent(to)+"&removeParents="+encodeURIComponent(from)+"&fields=id",{method:"PATCH",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:"{}"});
        info=await metadata();
      }
      if(!valid(info,to))return response(409,{error:"Reclassement non verifie"});
      // Verify destination chain again before publishing the new year.
      await photoFolder(s,prefix+"photos",folder,"Photographies",access,recheck,false);
      await photoFolder(s,prefix+"year:"+year,photos,yearLabel(year),access,recheck,false);
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      const moved=await s.transaction(async tx=>{
        const current=(await tx.get(indexKey))??empty();
        const old=current.albums.find(x=>x.key===id);
        if(!old||old.moveTo!==year||old.year!==a.year)throw Error("album-move-state");
        const updated={...old,year};delete updated.moveTo;
        await tx.put(key,{...ref,parent:to});
        await tx.put(indexKey,{...current,albums:current.albums.map(x=>x.key===id?updated:x)});
        return updated;
      });
      return response(200,{album:publicAlbum(moved)});
    }
    if(path==="/photo-read-batch"){
      if(!family)return response(404,{error:"Introuvable"});
      const ids=hdIds(request.headers.get("X-Photo-Ids"));if(!ids)return response(400,{error:"Identifiants invalides"});
      const index=await read(),records=ids.map(id=>index.photos.find(p=>p.key===id));
      const first=records[0],album=first&&index.albums.find(a=>a.key===first.album&&a.folder===folder);
      if(!album||album.deleting||album.moveTo!==undefined||records.some(p=>!p||p.album!==album.key||p.folder!==folder||p.complete!==true||p.deleting))return response(404,{error:"Photos indisponibles"});
      if(records.some(p=>!FILE_ID.test(p.id)||!PUBLIC_ID.test(p.hash)||!PHOTO_MIMES.has(p.mime)||!Number.isSafeInteger(p.size)||p.size<16||p.size>PILOT_MAX))return response(409,{error:"Photo non conforme"});
      if(records.reduce((n,p)=>n+p.size,0)>HD_BATCH_MAX)return response(413,{error:"Lot trop volumineux"});
      const driveStart=performance.now(),credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
      if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
      const access=t.access_token,[,root]=await Promise.all([account(e,access),driveFolder(folder,access)]);
      if(!isPrivateFolder(root))return response(403,{error:"Dossier non conforme"});
      let parent=folder;
      if(records.some(p=>p.parent!==undefined)){
        if(album.year==null||album.folderReady!==true)return response(409,{error:"Album non conforme"});
        parent=await albumParent(s,folder,album,access,recheck,false,true);
        if(records.some(p=>p.parent!==undefined&&p.parent!==parent))return response(409,{error:"Dossier album non conforme"});
      }
      const metas=await Promise.all(records.map(p=>pilotMetadata(p.id,access)));
      if(metas.some((m,i)=>!validPilot(m,{...records[i],folder:records[i].parent??folder})))return response(409,{error:"Photo non conforme"});
      if(timings)timings.drive=performance.now()-driveStart;
      const mediaStart=performance.now();
      const items=await Promise.all(records.map(p=>verifiedBytes(p,access)));
      if(items.some((b,i)=>!b||!photoDimensions(b,records[i].mime)))return response(409,{error:"Integrite non verifiee"});
      if(timings)timings.media=performance.now()-mediaStart;
      const finalStart=performance.now();
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      const latest=await read(),a=latest.albums.find(x=>x.key===album.key&&x.folder===folder);
      if(await s.get("managedFolderId")!==folder||!a||a.deleting||a.moveTo!==undefined||records.some(old=>{
        const p=latest.photos.find(x=>x.key===old.key);
        return !p||p.deleting||p.complete!==true||["id","folder","parent","album","hash","mime","size","name"].some(k=>p[k]!==old[k]);
      }))return response(404,{error:"Photos indisponibles"});
      if(timings)timings.final=performance.now()-finalStart;
      return thumbBatchResponse(packThumbnails(items));
    }
    if(path==="/photo-thumb-batch"){
      if(!family)return response(404,{error:"Introuvable"});
      const ids=thumbIds(request.headers.get("X-Photo-Ids"));if(!ids)return response(400,{error:"Identifiants invalides"});
      const index=await read(),sources=ids.map(id=>index.photos.find(p=>p.key===id&&p.folder===folder&&p.complete===true&&p.thumbnail?.complete===true));
      if(!sources.some(Boolean))return response(404,{error:"Miniatures absentes"});
      const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const albumFor=source=>source&&index.albums.find(a=>a.key===source.album&&a.folder===folder&&a.folderReady===true&&!a.deleting&&a.year!=null&&a.moveTo===undefined);
      const items=await Promise.all(sources.map(source=>albumFor(source)?cachedThumb(s,source,e.ATC_OWNER_GOOGLE_EMAIL):null));
      const misses=sources.map((source,i)=>source&&albumFor(source)&&sourceStamp(source)&&!items[i]?i:-1).filter(i=>i>=0);
      if(!misses.length){
        // No network operations since Firebase verified the active member.
        const current=await read();
        return thumbBatchResponse(packThumbnails(items.map((b,i)=>b&&current.photos.some(p=>sourceStamp(p)===sourceStamp(sources[i])&&p.key===sources[i].key)&&current.albums.some(a=>a.key===sources[i].album&&a.folder===folder&&a.folderReady===true&&!a.deleting&&a.year!=null&&a.moveTo===undefined)?b:null)));
      }
      const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
      if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
      const access=t.access_token;await account(e,access);
      if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      // Parent chains shared by photos of the same album, only within this request.
      const parents=new Map();
      async function parentFor(a){
        if(!parents.has(a.key))parents.set(a.key,(async()=>{
          const parent=await albumParent(s,folder,a,access,recheck,false,true);
          const thumbParent=await photoFolder(s,"familyPhotoFoldersV1:"+folder+":thumb:"+a.key,parent,"Miniatures",access,recheck,false);
          return {parent,thumbParent};
        })());
        return parents.get(a.key);
      }
      async function readOne(source){
        if(!source)return null;
        const a=index.albums.find(a=>a.key===source.album&&a.folder===folder&&a.folderReady===true);
        if(!a||a.deleting||a.year==null||a.moveTo!==undefined||!FILE_ID.test(source.id)||!FILE_ID.test(source.parent)||!PUBLIC_ID.test(source.hash))return null;
        const {parent,thumbParent}=await parentFor(a),thumb=source.thumbnail;
        if(parent!==source.parent||!FILE_ID.test(thumb.id)||thumb.folder!==thumbParent||thumb.sourceHash!==source.hash||thumb.name!==source.key+".jpg"||thumb.mime!=="image/jpeg"||!PUBLIC_ID.test(thumb.hash)||!Number.isSafeInteger(thumb.size)||thumb.size<16||thumb.size>THUMB_MAX)return null;
        const [original,mini]=await Promise.all([pilotMetadata(source.id,access),pilotMetadata(thumb.id,access)]);
        if(!validPilot(original,{...source,folder:parent})||!validPilot(mini,thumb))return null;
        const bytes=await verifiedBytes(thumb,access);
        return bytes&&thumbDimensions(bytes)?bytes:null;
      }
      // Bounded parallelism, no original image content retrieved. Warm entries use private cache.
      for(let i=0;i<misses.length;i+=3){
        const positions=misses.slice(i,i+3),group=await Promise.allSettled(positions.map(j=>readOne(sources[j])));
        for(const [k,result] of group.entries())items[positions[k]]=result.status==="fulfilled"?result.value:null;
      }
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      for(const i of misses)if(items[i])await storeThumbCache(s,sources[i],items[i],e.ATC_OWNER_GOOGLE_EMAIL);
      const current=await read();
      return thumbBatchResponse(packThumbnails(items.map((b,i)=>b&&current.photos.some(p=>p.key===sources[i].key&&sourceStamp(p)===sourceStamp(sources[i]))&&current.albums.some(a=>a.key===sources[i].album&&a.folder===folder&&a.folderReady===true&&!a.deleting&&a.year!=null&&a.moveTo===undefined)?b:null)));
    }
    if(path==="/photo-thumb-read"||path==="/photo-thumb-upload"){
      if(!family)return response(404,{error:"Introuvable"});
      const writing=path==="/photo-thumb-upload",id=request.headers.get("X-Photo-Id");
      if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"});
      const index=await read(),source=index.photos.find(p=>p.key===id&&p.folder===folder&&p.complete===true);
      if(!source||source.deleting||index.albums.some(a=>a.key===source.album&&a.deleting))return response(404,{error:"Photo indisponible"});
      if(writing&&source.contributorUid!==uid)return response(403,{error:"Auteur requis"});
      let thumb=source.thumbnail,bytes,hash;
      if(!writing&&!thumb?.complete)return response(404,{error:"Miniature absente"});
      if(writing){
        if(request.headers.get("Content-Type")!=="image/jpeg")return response(415,{error:"Miniature JPEG requise"});
        try{bytes=await boundedBytes(request,THUMB_MAX);}catch{return response(413,{error:"Miniature trop volumineuse"});}
        if(!thumbDimensions(bytes))return response(415,{error:"Miniature non conforme"});
        hash=await fileHash(bytes);
        if(thumb&&(!thumb.complete&&(thumb.hash!==hash||thumb.size!==bytes.length)))return response(409,{error:"Reprendre la miniature reservee"});
        if(!thumb&&index.photos.reduce((n,p)=>n+photoBytes(p),0)+bytes.length>maxBytes)return response(429,{error:"Quota photos atteint"});
      }
      const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
      if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
      const access=t.access_token;await account(e,access);
      if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
      const a=index.albums.find(a=>a.key===source.album&&a.folder===folder&&a.folderReady===true);
      if(!a||a.deleting||a.year==null||a.moveTo!==undefined||!FILE_ID.test(source.id)||!FILE_ID.test(source.parent)||!PUBLIC_ID.test(source.hash))return response(409,{error:"Album non conforme"});
      const parent=await albumParent(s,folder,a,access,recheck,false,true);
      if(parent!==source.parent||!validPilot(await pilotMetadata(source.id,access),{...source,folder:parent}))return response(409,{error:"Photo non conforme"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      const thumbParent=await photoFolder(s,"familyPhotoFoldersV1:"+folder+":thumb:"+a.key,parent,"Miniatures",access,recheck,writing);
      if(!thumb){
        const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
        const fileId=ids.ids?.[0];if(!FILE_ID.test(fileId||""))throw Error("thumb-id");
        if(!await recheck())return response(403,{error:"Acces familial requis"});
        thumb={id:fileId,sourceHash:source.hash,folder:thumbParent,name:source.key+".jpg",mime:"image/jpeg",size:bytes.length,hash,complete:false};
        await s.transaction(async tx=>{
          const i=await tx.get(indexKey),p=i.photos.find(p=>p.key===id);
          if(!p||p.hash!==source.hash||p.thumbnail||!p.complete||p.contributorUid!==uid)throw Error("thumb-state");
          await tx.put(indexKey,{...i,photos:i.photos.map(p=>p.key===id?{...p,thumbnail:thumb}:p)});
        });
      }
      if(!FILE_ID.test(thumb.id)||thumb.folder!==thumbParent||thumb.sourceHash!==source.hash||thumb.name!==source.key+".jpg"||thumb.mime!=="image/jpeg"||!PUBLIC_ID.test(thumb.hash)||!Number.isSafeInteger(thumb.size)||thumb.size<16||thumb.size>THUMB_MAX)return response(409,{error:"Miniature non conforme"});
      let meta;try{meta=await pilotMetadata(thumb.id,access);}catch(err){
        if(!(err instanceof UpstreamError)||err.status!==404||thumb.complete||!writing)throw err;
        if(!await recheck())return response(403,{error:"Acces familial requis"});
        try{await createPilot(thumb,bytes,access);}catch(err){if(!(err instanceof UpstreamError)||err.status!==409)throw err;}
        meta=await pilotMetadata(thumb.id,access);
      }
      if(!validPilot(meta,thumb))return response(409,{error:"Miniature non conforme"});
      const content=await verifiedBytes(thumb,access);
      if(!content||!thumbDimensions(content))return response(409,{error:"Integrite miniature non verifiee"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      if(!writing){const latest=await read();if(!latest.photos.some(p=>p.key===source.key&&!p.deleting)||latest.albums.some(a=>a.key===source.album&&a.deleting))return response(404,{error:"Photo indisponible"});return photoResponse(content,"image/jpeg");}
      if(!thumb.complete)await s.transaction(async tx=>{
        const i=await tx.get(indexKey),p=i.photos.find(p=>p.key===id);
        if(!p||p.thumbnail?.id!==thumb.id||p.hash!==source.hash||p.contributorUid!==uid)throw Error("thumb-state");
        await tx.put(indexKey,{...i,photos:i.photos.map(p=>p.key===id?{...p,thumbnail:{...thumb,complete:true}}:p)});
      });
      await storeThumbCache(s,{...source,thumbnail:{...thumb,complete:true}},content,e.ATC_OWNER_GOOGLE_EMAIL);
      return response(200,{verified:true,thumbnailReady:true});
    }
    let record,bytes,hash,album,name,mime,dims;
    const idx=await read();
    if(path==="/photo-read"){
      const id=request.headers.get("X-Photo-Id");if(!PUBLIC_ID.test(id||""))return response(400,{error:"Identifiant invalide"});
      record=idx.photos.find(r=>r.key===id);
      if(!record||record.folder!==folder||!record.complete||record.deleting||idx.albums.some(a=>a.key===record.album&&a.deleting))return response(404,{error:"Photo indisponible"});
    }else{
      album=request.headers.get("X-Album-Id");mime=request.headers.get("Content-Type");
      name=photoName(request.headers.get("X-Photo-Name"),mime);
      if(!name||!PUBLIC_ID.test(album||"")||!idx.albums.some(a=>a.key===album&&a.folder===folder&&!a.deleting))return response(400,{error:"Nom ou album invalide"});
      try{bytes=await boundedBytes(request);}catch{return response(413,{error:"Photo trop volumineuse ou illisible"});}
      dims=photoDimensions(bytes,mime);if(!dims)return response(415,{error:"Format ou dimensions refuses"});
      hash=await fileHash(bytes);record=idx.photos.find(r=>r.hash===hash&&(!family||r.album===album));
      if(family&&record?.deleting)return response(409,{error:"Suppression en cours"});
      if(family&&record&&!record.complete&&record.contributorUid!==uid)return response(409,{error:"Transfert reserve par un autre membre"});
    }
    const driveStart=performance.now();
    const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
    const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
    if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
    const access=t.access_token;
    if(timings){
      const [,root]=await Promise.all([account(e,access),driveFolder(folder,access)]);
      if(!isPrivateFolder(root))return response(403,{error:"Dossier non conforme"});
    }else{
      await account(e,access);
      if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
    }
    let duplicate=!!record;
    if(!record){
      const target=idx.albums.find(a=>a.key===album&&a.folder===folder);
      if(!target||target.moveTo!==undefined||target.year!=null&&target.folderReady!==true)return response(409,{error:"Dossier album a terminer"});
      const parent=await albumParent(s,folder,target,access,recheck,false,family);
      const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
      const id=ids.ids?.[0];if(typeof id!=="string"||!FILE_ID.test(id))throw new Error("file-id");
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      const result=await s.transaction(async tx=>{
        const index=(await tx.get(indexKey))??empty();
        const existing=index.photos.find(r=>r.hash===hash&&(!family||r.album===album));
        if(existing)return family&&!existing.complete&&existing.contributorUid!==uid?{conflict:true}:{record:existing,duplicate:true};
        if(!index.albums.some(a=>a.key===album&&a.folder===folder))throw new Error("album");
        if(index.photos.length>=maxPhotos||index.photos.reduce((n,r)=>n+photoBytes(r),0)+bytes.length>maxBytes)return null;
        const candidate={id,key:random(),folder,...(parent!==folder?{parent}:{}),album,hash,name,mime,size:bytes.length,...dims,createdAt:new Date().toISOString(),complete:false,...(family?{contributorUid:uid}:{})};
        await tx.put(indexKey,{...index,photos:[...index.photos,candidate]});
        return {record:candidate,duplicate:false};
      });
      if(!result)return response(429,{error:"Quota photos atteint"});
      if(result.conflict)return response(409,{error:"Transfert reserve par un autre membre"});
      ({record,duplicate}=result);
    }
    if(!FILE_ID.test(record.id)||record.folder!==folder||!PHOTO_MIMES.has(record.mime)||!Number.isSafeInteger(record.size)||record.size<16||record.size>PILOT_MAX||
      (bytes&&(record.hash!==hash||record.size!==bytes.length||record.mime!==mime)))return response(409,{error:"Photo non conforme"});
    // A stored child parent is verified against the complete reserved folder chain.
    // Older photos remain in the root, including records without the parent field.
    let driveRecord=record;
    if(record.parent!==undefined){
      const currentAlbum=(await read()).albums.find(a=>a.key===record.album&&a.folder===folder&&a.folderReady===true);
      if(!currentAlbum||currentAlbum.year==null||currentAlbum.moveTo!==undefined)return response(409,{error:"Album non conforme"});
      const parent=await albumParent(s,folder,currentAlbum,access,recheck,false,family);
      if(parent!==record.parent)return response(409,{error:"Dossier album non conforme"});
      driveRecord={...record,folder:parent};
    }
    let meta;try{meta=await pilotMetadata(record.id,access);}
    catch(err){
      if(!(err instanceof UpstreamError)||err.status!==404||record.complete||path!=="/photo-upload")throw err;
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
      try{await createPilot(driveRecord,bytes,access);}catch(e){if(!(e instanceof UpstreamError)||e.status!==409)throw e;}
      meta=await pilotMetadata(record.id,access);
    }
    if(!validPilot(meta,driveRecord))return response(409,{error:"Photo non conforme"});
    if(timings)timings.drive=performance.now()-driveStart;
    const mediaStart=performance.now();
    const reread=await verifiedBytes(record,access);
    if(!reread||!photoDimensions(reread,record.mime))return response(409,{error:"Integrite non verifiee"});
    if(timings)timings.media=performance.now()-mediaStart;
    const finalStart=performance.now();
    if(!await recheck())return response(403,{error:"Proprietaire requis"});
    if(timings){
      // Check the current authoritative index again before returning any bytes.
      // Queued writes cannot race this read; fail closed if state was otherwise changed.
      const latest=await read(),p=latest.photos.find(x=>x.key===record.key),
        a=latest.albums.find(x=>x.key===record.album&&x.folder===folder);
      if(await s.get("managedFolderId")!==folder||!p||!a||a.deleting||a.moveTo!==undefined||
        p.deleting||p.complete!==true||["id","folder","parent","album","hash","mime","size","name"].some(k=>p[k]!==record[k]))
        return response(404,{error:"Photo indisponible"});
      timings.final=performance.now()-finalStart;
    }
    if(path==="/photo-read")return photoResponse(reread,record.mime);
    if(!record.complete)await s.transaction(async tx=>{
      const index=(await tx.get(indexKey))??empty();
      const current=index.photos.find(r=>r.key===record.key);
      if(current?.id!==record.id||current.hash!==hash||current.folder!==folder)throw new Error("photo-state");
      await tx.put(indexKey,{...index,photos:index.photos.map(r=>r.key===record.key?{...r,complete:true}:r)});
    });
    return response(200,{verified:true,duplicate,photo:photoView({...record,complete:true})});
  }
  async queuedReceipts(request,path){
    const previous=this.receiptQueue;let release;this.receiptQueue=new Promise(resolve=>{release=resolve;});
    await previous;try{return await this.receipts(request,path);}finally{release();}
  }
  async receipts(request,path){
    const s=this.storage,e=this.env,identity=async()=>{try{return await receiptMember(request,e);}catch{return false;}};
    const uid=await identity();if(!uid)return response(403,{error:"Acces familial requis"});
    const recheck=async()=>await identity()===uid;
    const standalone=path.startsWith("/family/document-"),prefix=standalone?"/family/document-":"/family/receipt-";
    const index=standalone?FAMILY_DOC_INDEX:RECEIPT_INDEX,maxCount=standalone?FAMILY_DOC_COUNT:RECEIPT_MAX_COUNT,maxBytes=standalone?FAMILY_DOC_BYTES:RECEIPT_MAX_BYTES;
    const view=standalone?publicStandalone:publicReceipt;
    const root=await s.get("managedFolderId");if(!FILE_ID.test(root||""))return response(409,{error:"Dossier prive non configure"});
    const read=async()=>(await s.get(index))??[];
    if(path===prefix+"list"){
      const records=await read();
      return response(200,{[standalone?"documentVersion":"receiptVersion"]:1,[standalone?"documents":"receipts"]:records.filter(r=>r.root===root&&(r.complete&&!r.deleting||r.uid===uid)).map(r=>view(r,uid)),quota:{count:records.length,maxCount,bytes:records.reduce((n,r)=>n+r.size,0),maxBytes}});
    }
    const upload=path===prefix+"upload",remove=path===prefix+"delete";
    let record,bytes,hash,expense,info,name,mime,category,title;
    if(upload){
      expense=request.headers.get("X-Expense-Id");mime=request.headers.get("Content-Type");name=receiptName(request.headers.get(standalone?"X-Document-Name":"X-Receipt-Name"),mime);
      if(!receiptMime(mime)||!name||!standalone&&!EXPENSE_ID.test(expense||""))return response(400,{error:"Justificatif non conforme"});
      if(standalone){
        const year=request.headers.get("X-Document-Year");category=request.headers.get("X-Document-Category");title=labelName(request.headers.get("X-Document-Title"));
        if(!/^\d{4}$/.test(year||"")||albumYear(year)===undefined||!FAMILY_DOC_CATEGORIES.has(category)||!title)return response(400,{error:"Classement invalide"});
        info={year};
      }else if(!(info=await receiptExpense(request,expense,uid)))return response(403,{error:"Auteur de la depense requis"});
      try{bytes=await boundedBytes(request);}catch{return response(413,{error:"Fichier trop volumineux"});}
      if(!receiptContent(bytes,mime))return response(415,{error:"Format non conforme"});
      hash=await fileHash(bytes);
      record=(await read()).find(r=>r.root===root&&(standalone?r.year===info.year&&r.category===category:r.expense===expense&&r.uid===uid)&&r.hash===hash);
      if(record?.deleting||standalone&&record&&!record.complete&&record.uid!==uid||record&&(record.mime!==mime||record.year!==info.year))return response(409,{error:"Justificatif en cours ou reclassement requis"});
    }else{
      const key=request.headers.get(standalone?"X-Document-Id":"X-Receipt-Id");if(!PUBLIC_ID.test(key||""))return response(400,{error:"Identifiant invalide"});
      record=(await read()).find(r=>r.key===key&&r.root===root);
      if(!record||!remove&&(!record.complete||record.deleting))return response(404,{error:"Justificatif introuvable"});
      if(remove&&record.uid!==uid)return response(403,{error:"Auteur du justificatif requis"});
    }
    const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
    const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
    if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
    const access=t.access_token;await account(e,access);
    if(!isPrivateFolder(await driveFolder(root,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
    const duplicate=!!record;
    const year=record?.year||info?.year;
    const folder=standalone?await standaloneParent(s,root,year,record?.category||category,access,recheck,upload&&!record):await receiptParent(s,root,year,access,recheck,upload&&!record);
    if(!record){
      const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}}),id=ids.ids?.[0];
      if(!FILE_ID.test(id||"")||!await recheck())return response(403,{error:"Reservation refusee"});
      record=await s.transaction(async tx=>{
        const records=(await tx.get(index))??[];
        if(records.length>=maxCount||!standalone&&records.filter(r=>r.expense===expense).length>=RECEIPT_PER_EXPENSE||records.reduce((n,r)=>n+r.size,0)+bytes.length>maxBytes)return null;
        const candidate={id,key:random(),root,folder,hash,name,mime,size:bytes.length,...(standalone?{category,title}:{expense,expenseLabel:info.label}),year,uid,complete:false,createdAt:new Date().toISOString()};
        await tx.put(index,[...records,candidate]);return candidate;
      });if(!record)return response(429,{error:"Quota justificatifs atteint"});
    }
    if(record.folder!==folder||!FILE_ID.test(record.id)||!PUBLIC_ID.test(record.hash)||!receiptMime(record.mime)||!Number.isSafeInteger(record.size)||record.size<5||record.size>PILOT_MAX||bytes&&(record.hash!==hash||record.size!==bytes.length))return response(409,{error:"Justificatif non conforme"});
    const getMeta=async()=>{try{return await pilotMetadata(record.id,access);}catch(err){if(err instanceof UpstreamError&&err.status===404&&!record.complete)return null;throw err;}};
    // Verify exact parent, MIME, size and private ownership before any operation.
    let meta=await getMeta();
    const matches=meta=>!!meta&&typeof meta.trashed==="boolean"&&validPilot({...meta,trashed:false},record);
    if(remove){
      if(meta&&!matches(meta))return response(409,{error:"Justificatif non conforme"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      await s.transaction(async tx=>{const rs=await tx.get(index);await tx.put(index,rs.map(x=>x.key===record.key?{...x,deleting:true}:x));});
      if(meta&&!meta.trashed){
        await upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(record.id)+"?fields=id,trashed",{method:"PATCH",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({trashed:true})});
        meta=await getMeta();if(!matches(meta)||meta.trashed!==true)throw Error("receipt-trash");
      }
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      await s.transaction(async tx=>{const rs=await tx.get(index);await tx.put(index,rs.filter(x=>x.key!==record.key));});
      return response(200,{deleted:true,id:record.key});
    }
    if(!meta&&upload){
      const latest=standalone?info:await receiptExpense(request,expense,uid);if(!latest||latest.year!==year||!await recheck())return response(403,{error:"Depense modifiee ou acces refuse"});
      try{await createPilot(record,bytes,access);}catch(err){if(!(err instanceof UpstreamError)||err.status!==409)throw err;}
      meta=await getMeta();
    }
    if(!validPilot(meta,record))return response(409,{error:"Justificatif non conforme"});
    const reread=await verifiedBytes(record,access);if(!reread||!await recheck())return response(409,{error:"Transfert non verifie"});
    if(!upload)return record.mime==="application/pdf"?pdfResponse(reread):photoResponse(reread,record.mime);
    const latest=standalone?info:await receiptExpense(request,expense,uid);if(!latest||latest.year!==year)return response(409,{error:"Depense modifiee"});
    if(!record.complete)await s.transaction(async tx=>{const rs=await tx.get(index);await tx.put(index,rs.map(x=>x.key===record.key?{...x,complete:true}:x));});
    return response(200,{verified:true,duplicate,[standalone?"document":"receipt"]:view({...record,complete:true},uid)});
  }
  async queuedRecipePhotos(request,path){
    const previous=this.recipePhotoQueue;let release;this.recipePhotoQueue=new Promise(resolve=>{release=resolve;});
    await previous;try{return await this.recipePhotos(request,path);}finally{release();}
  }
  async recipePhotos(request,path){
    const s=this.storage,e=this.env,identity=async()=>{try{return await receiptMember(request,e);}catch{return false;}};
    const uid=await identity();if(!uid)return response(403,{error:"Acces familial requis"});
    const recheck=async()=>await identity()===uid;
    const issue=path.startsWith("/family/issue-photo-"),guestbook=path.startsWith("/family/guestbook-photo-"),prefix=issue?"/family/issue-photo-":guestbook?"/family/guestbook-photo-":"/family/recipe-photo-";
    const index=issue?ISSUE_PHOTO_INDEX:guestbook?GUESTBOOK_PHOTO_INDEX:RECIPE_PHOTO_INDEX,maxCount=issue?ISSUE_PHOTO_COUNT:guestbook?GUESTBOOK_PHOTO_COUNT:RECIPE_PHOTO_COUNT,maxBytes=issue?ISSUE_PHOTO_BYTES:guestbook?GUESTBOOK_PHOTO_BYTES:RECIPE_PHOTO_BYTES,maxPer=issue?3:guestbook?1:RECIPE_PHOTO_PER_RECIPE;
    const parentInfo=key=>issue?issueInfo(request,key,uid):guestbook?guestbookInfo(request,key,uid):recipeInfo(request,key);
    const view=r=>{const out=recipePhotoView(r,uid);if(guestbook||issue){out.entry=out.recipe;delete out.recipe;}return out;};
    const root=await s.get("managedFolderId");if(!FILE_ID.test(root||""))return response(409,{error:"Dossier prive non configure"});
    const read=async()=>(await s.get(index))??[];
    const change=async(fn)=>s.transaction(async tx=>{const rs=(await tx.get(index))??[];await tx.put(index,fn(rs));});
    const total=rs=>rs.reduce((n,r)=>n+r.photo.size+r.thumbnail.size,0);
    if(path===prefix+"list"){
      const records=await read();
      return response(200,{[issue?"issuePhotoVersion":guestbook?"guestbookPhotoVersion":"recipePhotoVersion" ]:1,thumbnailVersion:2,photos:records.filter(r=>r.root===root&&(r.complete&&!r.deleting||r.uid===uid)).map(view),quota:{count:records.length,maxCount,maxPerRecipe:maxPer,bytes:total(records),maxBytes}});
    }
    if(path===prefix+"thumb-batch"){
      const ids=thumbIds(request.headers.get("X-Photo-Ids"));if(!ids)return response(400,{error:"Identifiants invalides"});
      const records=await read(),sources=ids.map(id=>records.find(r=>r.root===root&&r.key===id&&pairedStamp(index,r)));
      if(!sources.some(Boolean))return response(404,{error:"Miniatures absentes"});
      const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
      const ownerEmail=e.ATC_OWNER_GOOGLE_EMAIL;
      const items=await Promise.all(sources.map(r=>r?readPrivateThumbCache(s,pairedCacheKey(index,r),pairedStamp(index,r),r.thumbnail,ownerEmail):null));
      const misses=sources.map((r,i)=>r&&!items[i]?i:-1).filter(i=>i>=0);
      if(misses.length){
        const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
        if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
        const access=t.access_token;await account(e,access);
        if(!isPrivateFolder(await driveFolder(root,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
        const parents=new Map(),foldersFor=r=>{
          if(!parents.has(r.recipe))parents.set(r.recipe,(issue?issuePhotoFolders:guestbook?guestbookPhotoFolders:recipePhotoFolders)(s,root,r.recipe,access,recheck,false));
          return parents.get(r.recipe);
        };
        async function readOne(r){
          const folders=await foldersFor(r);
          if(r.photo.folder!==folders.parent||r.thumbnail.folder!==folders.thumb)return null;
          const [original,mini]=await Promise.all([pilotMetadata(r.photo.id,access),pilotMetadata(r.thumbnail.id,access)]);
          if(!validPilot(original,r.photo)||!validPilot(mini,r.thumbnail))return null;
          const bytes=await verifiedBytes(r.thumbnail,access);
          return bytes&&thumbDimensions(bytes)?bytes:null;
        }
        for(let i=0;i<misses.length;i+=3){
          const positions=misses.slice(i,i+3),results=await Promise.allSettled(positions.map(j=>readOne(sources[j])));
          for(const [k,result] of results.entries())items[positions[k]]=result.status==="fulfilled"?result.value:null;
        }
        if(!await recheck())return response(403,{error:"Acces familial requis"});
        for(const i of misses)if(items[i])await storePairedThumbCache(s,index,sources[i],items[i],ownerEmail);
      }
      // Never return a cache entry for a removed, incomplete, moved or replaced record.
      const currentRoot=await s.get("managedFolderId"),current=await read();
      if(currentRoot!==root)return response(409,{error:"Dossier modifie"});
      const stamps=new Map(current.map(r=>[r.key,pairedStamp(index,r)]));
      return thumbBatchResponse(packThumbnails(items.map((b,i)=>b&&stamps.get(sources[i].key)===pairedStamp(index,sources[i])?b:null)));
    }
    const upload=path===prefix+"upload",remove=path===prefix+"delete",mini=path===prefix+"thumb";
    let record,recipe,info,pair,hash,miniHash;
    if(upload){
      recipe=request.headers.get(issue?"X-Issue-Key":guestbook?"X-Guestbook-Key":"X-Recipe-Key");info=await parentInfo(recipe);if(!info)return response(403,{error:"Recette introuvable"});
      try{pair=recipePair(await boundedBytes(request,RECIPE_PHOTO_MAX+THUMB_MAX+4));}catch{return response(413,{error:"Photo trop volumineuse"});}
      if(!pair)return response(415,{error:"Photo ou miniature non conforme"});
      hash=await fileHash(pair.photo);miniHash=await fileHash(pair.thumb);
      record=(await read()).find(r=>r.root===root&&r.recipe===recipe&&r.uid===uid&&r.photo.hash===hash);
      if(record?.deleting||record&&record.thumbnail.hash!==miniHash)return response(409,{error:"Photo en cours ou miniature differente"});
    }else{
      const key=request.headers.get(issue?"X-Issue-Photo-Id":guestbook?"X-Guestbook-Photo-Id":"X-Recipe-Photo-Id");if(!PUBLIC_ID.test(key||""))return response(400,{error:"Identifiant invalide"});
      record=(await read()).find(r=>r.root===root&&r.key===key);
      if(!record||!remove&&(!record.complete||record.deleting))return response(404,{error:"Photo introuvable"});
      if(remove&&record.uid!==uid)return response(403,{error:"Auteur de la photo requis"});
      recipe=record.recipe;
    }
    const credential=await s.get("credential");if(!credential)return response(409,{error:"OAuth non configure"});
    const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
    if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
    const access=t.access_token;await account(e,access);
    if(!isPrivateFolder(await driveFolder(root,access))||!await recheck())return response(403,{error:"Dossier non conforme"});
    const duplicate=record?.complete===true;
    // Split cold folder provisioning from file writes for paired-photo clients.
    // The existing upload contract remains usable by cached clients.
    const staged=upload&&new URL(request.url).searchParams.get("staged")==="1";
    if(!record){
      const records=await read();if(records.length>=maxCount||records.filter(r=>r.recipe===recipe).length>=maxPer||total(records)+pair.photo.length+pair.thumb.length>maxBytes)return response(429,{error:"Quota photos atteint"});
    }
    const folderPrefix=(issue?"familyIssuePhotoFoldersV1:":guestbook?"familyGuestbookPhotoFoldersV1:":"familyRecipePhotoFoldersV1:")+root+":";
    const ready=staged&&!record?(await Promise.all(["base",recipe,recipe+":thumb"].map(k=>s.get(folderPrefix+k)))).every(r=>r?.ready===true):true;
    const folders=await (issue?issuePhotoFolders:guestbook?guestbookPhotoFolders:recipePhotoFolders)(s,root,recipe,access,recheck,upload&&!record);
    if(!ready){
      if(!await recheck()||!await parentInfo(recipe))return response(403,{error:"Acces familial requis"});
      return response(202,{prepared:true});
    }
    if(!record){
      const reserve=async()=>{const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});return ids.ids?.[0];};
      const id=await reserve(),tid=await reserve(),key=random();
      if(!FILE_ID.test(id||"")||!FILE_ID.test(tid||"")||id===tid||!await recheck()||!await parentInfo(recipe))return response(403,{error:"Reservation refusee"});
      record={key,root,recipe,title:info.title,uid,createdAt:new Date().toISOString(),complete:false,
        photo:{id,folder:folders.parent,name:key+".jpg",mime:"image/jpeg",hash,size:pair.photo.length},
        thumbnail:{id:tid,folder:folders.thumb,name:key+".jpg",mime:"image/jpeg",hash:miniHash,size:pair.thumb.length}};
      await change(rs=>[...rs,record]);
    }
    const valid=(r,folder,max)=>r?.folder===folder&&FILE_ID.test(r.id||"")&&PUBLIC_ID.test(r.hash||"")&&r.name===record.key+".jpg"&&r.mime==="image/jpeg"&&Number.isSafeInteger(r.size)&&r.size>=16&&r.size<=max;
    if(!valid(record.photo,folders.parent,RECIPE_PHOTO_MAX)||!valid(record.thumbnail,folders.thumb,THUMB_MAX)||record.photo.id===record.thumbnail.id)return response(409,{error:"Photo non conforme"});
    const getMeta=async r=>{try{return await pilotMetadata(r.id,access);}catch(err){if(err instanceof UpstreamError&&err.status===404&&!record.complete)return null;throw err;}};
    const matches=(m,r)=>m&&typeof m.trashed==="boolean"&&validPilot({...m,trashed:false},r);
    if(remove){
      const items=[record.photo,record.thumbnail],metas=await Promise.all(items.map(getMeta));
      if(metas.some((m,i)=>m&&!matches(m,items[i])))return response(409,{error:"Photo non conforme"});
      if(!await recheck())return response(403,{error:"Acces familial requis"});
      await change(rs=>rs.map(x=>x.key===record.key?{...x,deleting:true}:x));
      await s.delete(pairedCacheKey(index,record));
      for(let i=0;i<items.length;i++){
        const r=items[i],m=metas[i];if(!m||m.trashed)continue;
        if(!await recheck())return response(403,{error:"Acces familial requis"});
        await upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(r.id)+"?fields=id,trashed",{method:"PATCH",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({trashed:true})});
        const latest=await getMeta(r);if(!matches(latest,r)||!latest.trashed)throw Error("recipe-photo-trash");
      }
      await change(rs=>rs.filter(x=>x.key!==record.key));return response(200,{deleted:true,id:record.key});
    }
    const verify=async(r,bytes)=>{
      let m=await getMeta(r);
      if(!m&&bytes){
        if(!await recheck()||!await parentInfo(recipe))throw Error("recipe-access");
        try{await createPilot(r,bytes,access);}catch(err){if(!(err instanceof UpstreamError)||err.status!==409)throw err;}
        m=await getMeta(r);
      }
      if(!validPilot(m,r))return null;
      return verifiedBytes(r,access);
    };
    if(!upload){
      const r=mini?record.thumbnail:record.photo;
      // The thumbnail can never expose a separate arbitrary Drive file.
      if(mini&&!validPilot(await getMeta(record.photo),record.photo))return response(409,{error:"Photo non conforme"});
      const bytes=await verify(r);if(!bytes||!await recheck())return response(409,{error:"Photo non verifiee"});
      return photoResponse(bytes,"image/jpeg");
    }
    if(record.photo.hash!==hash||record.thumbnail.hash!==miniHash||record.photo.size!==pair.photo.length||record.thumbnail.size!==pair.thumb.length)return response(409,{error:"Photo non conforme"});
    const a=await verify(record.photo,pair.photo),b=await verify(record.thumbnail,pair.thumb);
    if(!a||!b||!await recheck())return response(409,{error:"Transfert non verifie"});
    if(!await parentInfo(recipe))return response(409,{error:"Recette retiree"});
    if(!record.complete)await change(rs=>rs.map(x=>x.key===record.key?{...x,complete:true}:x));
    await storePairedThumbCache(s,index,{...record,complete:true},b,e.ATC_OWNER_GOOGLE_EMAIL);
    return response(200,{verified:true,duplicate,photo:view({...record,complete:true})});
  }
  async documents(request,path){
    const e=this.env,s=this.storage;
    const recheck=async()=>{try{return await owner(request,e);}catch{return false;}};
    if(!await recheck())return response(403,{error:"Proprietaire requis"});
    const folder=await s.get("managedFolderId");
    if(typeof folder!=="string"||!FILE_ID.test(folder))return response(409,{error:"Dossier prive non configure"});
    const readIndex=async()=>(await s.get(DOC_INDEX))??[];
    const rawPilot=await s.get("documentPilotV1");
    const pilot=rawPilot?.complete===true&&rawPilot.folder===folder?pilotDoc(rawPilot):null;
    if(path==="/doc-list"){
      const records=await readIndex();
      return response(200,{documents:[...(pilot?[publicDoc(pilot)]:[]),...records.filter(r=>r.folder===folder).map(publicDoc)],
        quota:{count:records.length,maxCount:DOC_MAX_COUNT,bytes:records.reduce((n,r)=>n+r.size,0),maxBytes:DOC_MAX_BYTES}});
    }
    let record,bytes,hash,name,category;
    if(path==="/doc-download"){
      const key=request.headers.get("X-Document-Id");
      if(key!=="pilot"&&!PUBLIC_ID.test(key||""))return response(400,{error:"Identifiant invalide"});
      record=key==="pilot"?pilot:(await readIndex()).find(r=>r.key===key);
      if(!record||record.folder!==folder||!record.complete)return response(404,{error:"Document non disponible"});
    }else{
      name=documentName(request.headers.get("X-Document-Name"));category=request.headers.get("X-Document-Category");
      if(!name||!DOC_CATEGORIES.has(category))return response(400,{error:"Nom ou categorie invalide"});
      if(request.headers.get("Content-Type")!=="application/pdf")return response(415,{error:"PDF requis"});
      try{bytes=await boundedBytes(request);}catch{return response(413,{error:"Fichier trop volumineux ou illisible"});}
      if(!isPdf(bytes))return response(415,{error:"PDF requis"});
      hash=await fileHash(bytes);
      record=pilot?.hash===hash?pilot:(await readIndex()).find(r=>r.hash===hash);
    }
    const credential=await s.get("credential");
    if(!credential)return response(409,{error:"OAuth non configure"});
    const t=await token(e,{grant_type:"refresh_token",refresh_token:await decrypt(e,credential)});
    if(typeof t.access_token!=="string"||(t.scope&&t.scope!==SCOPE)||t.token_type?.toLowerCase()!=="bearer")return response(403,{error:"Autorisation insuffisante"});
    const access=t.access_token;
    await account(e,access);
    if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
    let duplicate=!!record;
    if(!record){
      const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
      const id=ids.ids?.[0];
      if(typeof id!=="string"||!FILE_ID.test(id))throw new Error("file-id");
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      const result=await s.transaction(async tx=>{
        const records=(await tx.get(DOC_INDEX))??[];
        const existing=records.find(r=>r.hash===hash);
        if(existing)return {record:existing,duplicate:true};
        if(records.length>=DOC_MAX_COUNT||records.reduce((n,r)=>n+r.size,0)+bytes.length>DOC_MAX_BYTES)return null;
        const candidate={id,key:random(),folder,hash,size:bytes.length,name,category,createdAt:new Date().toISOString(),complete:false};
        await tx.put(DOC_INDEX,[...records,candidate]);
        return {record:candidate,duplicate:false};
      });
      if(!result)return response(429,{error:"Quota documentaire atteint"});
      ({record,duplicate}=result);
    }
    if(!FILE_ID.test(record.id)||record.folder!==folder||!Number.isSafeInteger(record.size)||record.size<5||record.size>PILOT_MAX||
       (bytes&&(record.hash!==hash||record.size!==bytes.length)))return response(409,{error:"Document non conforme"});
    let meta;
    try{meta=await pilotMetadata(record.id,access);}
    catch(err){
      if(!(err instanceof UpstreamError)||err.status!==404||record.complete||path!=="/doc-upload")throw err;
      if(!await recheck())return response(403,{error:"Proprietaire requis"});
      if(!isPrivateFolder(await driveFolder(folder,access)))return response(403,{error:"Dossier non conforme"});
      try{await createPilot(record,bytes,access);}
      catch(createErr){if(!(createErr instanceof UpstreamError)||createErr.status!==409)throw createErr;}
      meta=await pilotMetadata(record.id,access);
    }
    if(!validPilot(meta,record))return response(409,{error:"Document non conforme"});
    const reread=await verifiedBytes(record,access);
    if(!reread)return response(409,{error:"Integrite non verifiee"});
    if(!await recheck())return response(403,{error:"Proprietaire requis"});
    if(path==="/doc-download")return pdfResponse(reread);
    if(record.key!=="pilot"&&!record.complete){
      await s.transaction(async tx=>{
        const records=(await tx.get(DOC_INDEX))??[];
        const current=records.find(r=>r.key===record.key);
        if(current?.id!==record.id||current.hash!==hash||current.folder!==folder)throw new Error("document-state");
        await tx.put(DOC_INDEX,records.map(r=>r.key===record.key?{...r,complete:true}:r));
      });
    }
    return response(200,{verified:true,duplicate,document:publicDoc({...record,complete:true})});
  }
  async support(request,route){
    const uid=await receiptMember(request,this.env);if(!uid)return response(403,{error:"Acces refuse"});
    const admin=uid===this.env.ATC_OWNER_FIREBASE_UID;
    if(route==="list"){
      const rows=await this.storage.list({prefix:SUPPORT_PREFIX,limit:SUPPORT_MAX+1});
      if(rows.size>SUPPORT_MAX)return response(503,{error:"Support indisponible"});
      return response(200,{supportVersion:1,admin,reports:[...rows.values()].filter(r=>admin||r.ownerUid===uid).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(r=>supportPublic(r,uid,admin))});
    }
    if(route!=="create"&&!admin)return response(403,{error:"Administrateur requis"});
    const v=await supportBody(request);
    if(!v||typeof v.id!=="string"||!PUBLIC_ID.test(v.id))return response(400,{error:"Signalement non conforme"});
    const key=SUPPORT_PREFIX+v.id;
    if(route==="create"){
      if(!supportKeys(v,["id","area","description","name","version"])||!SUPPORT_AREAS.has(v.area)||!supportText(v.description,2000)||!supportText(v.name,80,false)||typeof v.version!=="string"||!/^1\.10\.\d{1,5}$/.test(v.version))return response(400,{error:"Signalement non conforme"});
      return this.storage.transaction(async tx=>{
        const old=await tx.get(key);
        if(old){if(old.ownerUid!==uid||["area","description","name","version"].some(k=>old[k]!==v[k]))return response(409,{error:"Identifiant deja utilise"});return response(200,{saved:true,report:supportPublic(old,uid,admin)});}
        const rows=await tx.list({prefix:SUPPORT_PREFIX,limit:SUPPORT_MAX+1});
        if(rows.size>=SUPPORT_MAX||[...rows.values()].filter(r=>r.ownerUid===uid&&Date.parse(r.createdAt)>Date.now()-3600000).length>=5)return response(429,{error:"Limite atteinte"});
        const now=new Date().toISOString(),r={...v,ownerUid:uid,status:"new",reply:"",createdAt:now,updatedAt:now};
        await tx.put(key,r);return response(200,{saved:true,report:supportPublic(r,uid,admin)});
      });
    }
    if(route==="update"&&(!supportKeys(v,["id","status","reply"])||!["new","processing","resolved"].includes(v.status)||!supportText(v.reply,1000,false)))return response(400,{error:"Etat invalide"});
    if(route==="delete"&&!supportKeys(v,["id"]))return response(400,{error:"Signalement non conforme"});
    return this.storage.transaction(async tx=>{
      const r=await tx.get(key);if(!r)return response(404,{error:"Signalement absent"});
      if(route==="delete"){
        if(r.status!=="resolved")return response(409,{error:"Signalement non resolu"});
        await tx.delete(key);return response(200,{deleted:true,id:v.id});
      }
      const updated={...r,status:v.status,reply:v.reply,updatedAt:new Date().toISOString()};
      await tx.put(key,updated);return response(200,{saved:true,report:supportPublic(updated,uid,admin)});
    });
  }
  async fetch(request) {
    const path=new URL(request.url).pathname;
    const e=this.env,s=this.storage;
    let probeStage="credential-read";
    try {
      if(request.method!=="POST") return response(405,{error:"Methode refusee"});
      if(path.startsWith("/support/")){
        const route=path.split("/").pop();
        if(!SUPPORT_ROUTES.has(route)||path!=="/support/"+route)return response(404,{error:"Introuvable"});
        return await this.support(request,route);
      }
      if(path==="/start"){
        const {authorization}=await request.json();
        if(typeof authorization!=="string" || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization) || authorization.length>12000) return response(403,{error:"Proprietaire requis"});
        const session=await encrypt(e,authorization,"atc-firebase-pending-v1");
        const state=random(), verifier=random(), hash=hex(await digest(state));
        const challenge=b64url(await digest(verifier));
        const allowed=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(p && p.expires>Date.now()) return false;
          await tx.put("pending",{hash,verifier,session,expires:Date.now()+TTL,used:false});
          return true;
        });
        if(!allowed) return response(409,{error:"Autorisation deja en cours"});
        await scheduleEarlier(s,Date.now()+TTL);
        const url=new URL("https://accounts.google.com/o/oauth2/v2/auth");
        url.search=new URLSearchParams({client_id:e.GOOGLE_CLIENT_ID,redirect_uri:CALLBACK,response_type:"code",scope:SCOPE,access_type:"offline",prompt:"consent select_account",state,code_challenge:challenge,code_challenge_method:"S256",login_hint:e.ATC_OWNER_GOOGLE_EMAIL}).toString();
        return response(200,{authorizationUrl:url.href});
      }
      if(path==="/callback"){
        const {state,code}=await request.json(),hash=hex(await digest(state));
        const pending=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(!p || p.used || p.expires<=Date.now() || !equal(p.hash,hash)) return null;
          await tx.put("pending",{hash:p.hash,expires:p.expires,used:true});
          return p;
        });
        if(!pending) return response(400,{error:"Autorisation expiree ou invalide"});
        const authorization=await decrypt(e,pending.session,"atc-firebase-pending-v1");
        const recheck=async()=>{
          try { return await owner(new Request(HOST+"/oauth/start",{headers:{Authorization:authorization}}),e); }
          catch { return false; }
        };
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        const t=await token(e,{grant_type:"authorization_code",code,redirect_uri:CALLBACK,code_verifier:pending.verifier});
        if(typeof t.access_token!=="string" || typeof t.refresh_token!=="string" || t.scope!==SCOPE || t.token_type?.toLowerCase()!=="bearer") return response(403,{error:"Autorisation insuffisante"});
        await account(e,t.access_token);
        const encrypted=await encrypt(e,t.refresh_token);
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        const saved=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(!p || p.hash!==hash || !p.used || p.expires<=Date.now()) return false;
          await tx.put("credential",encrypted);
          await tx.delete("pending");
          return true;
        });
        return saved?response(200,{authorized:true,folderVerified:false}):response(409,{error:"Autorisation expiree"});
      }
      if(path.startsWith("/family/")&&(RECIPE_PHOTO_ROUTES.has(path.slice("/family/".length))||GUESTBOOK_PHOTO_ROUTES.has(path.slice("/family/".length))||ISSUE_PHOTO_ROUTES.has(path.slice("/family/".length)))){if(path.endsWith("photo-thumb-batch"))return await this.recipePhotos(request,path);return await this.queuedRecipePhotos(request,path);}
      if(path.startsWith("/family/")&&(RECEIPT_ROUTES.has(path.slice("/family/".length))||FAMILY_DOC_ROUTES.has(path.slice("/family/".length))))return await this.queuedReceipts(request,path);
      if(path.startsWith("/family/")){if(!FAMILY_PHOTO_ROUTES.has(path.slice("/family/".length)))return response(404,{error:"Introuvable"});if(path==="/family/photo-thumb-read"||path==="/family/photo-thumb-batch")return await this.photos(request,path);return await this.queuedPhotos(request,path);}
      if(PHOTO_ROUTES.has(path.slice(1)))return await this.queuedPhotos(request,path);
      if(DOC_ROUTES.has(path.slice(1)))return await this.documents(request,path);
      if(path==="/pilot"){
        const recheck=async()=>{
          try{return await owner(request,e);}catch{return false;}
        };
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        if(request.headers.get("Content-Type")!=="application/pdf") return response(415,{error:"PDF requis"});
        let bytes;
        try{bytes=await boundedBytes(request);}catch{return response(413,{error:"Fichier trop volumineux ou illisible"});}
        if(!isPdf(bytes)) return response(415,{error:"PDF requis"});
        const hash=await fileHash(bytes),size=bytes.length;
        const credential=await s.get("credential"),folder=await s.get("managedFolderId");
        if(!credential || !folder) return response(409,{error:"Dossier prive non configure"});
        const refresh=await decrypt(e,credential);
        const t=await token(e,{grant_type:"refresh_token",refresh_token:refresh});
        if(typeof t.access_token!=="string" || (t.scope && t.scope!==SCOPE) || t.token_type?.toLowerCase()!=="bearer") return response(403,{error:"Autorisation insuffisante"});
        const access=t.access_token;
        await account(e,access);
        if(!isPrivateFolder(await driveFolder(folder,access))) return response(403,{error:"Dossier non conforme"});
        let record=await s.get("documentPilotV1");
        if(!record){
          const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
          const id=ids.ids?.[0];
          if(typeof id!=="string" || !FILE_ID.test(id)) throw new Error("file-id");
          if(!await recheck())return response(403,{error:"Proprietaire requis"});
          record=await s.transaction(async tx=>{
            const existing=await tx.get("documentPilotV1");
            if(existing!==undefined)return existing;
            const candidate={id,folder,hash,size,complete:false};
            await tx.put("documentPilotV1",candidate);
            return candidate;
          });
        }
        if(!FILE_ID.test(record.id) || record.folder!==folder || record.hash!==hash || record.size!==size)
          return response(409,{error:"Autre document pilote deja reserve"});
        let meta;
        try{meta=await pilotMetadata(record.id,access);}
        catch(err){
          if(!(err instanceof UpstreamError) || err.status!==404 || record.complete)throw err;
          if(!await recheck())return response(403,{error:"Proprietaire requis"});
          try{await createPilot(record,bytes,access);}
          catch(createErr){if(!(createErr instanceof UpstreamError)||createErr.status!==409)throw createErr;}
          meta=await pilotMetadata(record.id,access);
        }
        if(!validPilot(meta,record) || !await verifyPilot(record,access))return response(409,{error:"Integrite ou confidentialite non verifiee"});
        if(!await recheck())return response(403,{error:"Proprietaire requis"});
        await s.transaction(async tx=>{
          const current=await tx.get("documentPilotV1");
          if(current?.id!==record.id||current.hash!==hash||current.folder!==folder||current.size!==size)throw new Error("pilot-state");
          await tx.put("documentPilotV1",{...current,complete:true});
        });
        return response(200,{uploaded:true,verified:true,bytes:size});
      }
      if(path==="/probe"||path==="/folder"){
        let authorization;
        const recheck=async()=>{
          try { return await owner(new Request(HOST+"/oauth/folder",{headers:{Authorization:authorization}}),e); }
          catch { return false; }
        };
        if(path==="/folder"){
          ({authorization}=await request.json());
          if(typeof authorization!=="string" || !await recheck()) return response(403,{error:"Proprietaire requis"});
        }
        const credential=await s.get("credential");
        if(!credential) return response(409,{error:"OAuth non configure"});
        probeStage="credential-decrypt";
        const refresh=await decrypt(e,credential);
        probeStage="refresh-token";
        const t=await token(e,{grant_type:"refresh_token",refresh_token:refresh});
        if(typeof t.access_token!=="string" || (t.scope && t.scope!==SCOPE) || t.token_type?.toLowerCase()!=="bearer") return response(403,{error:"Autorisation insuffisante"});
        probeStage="account-check";
        await account(e,t.access_token);
        probeStage="folder-check";
        const access=t.access_token;
        let id=await s.get("managedFolderId");
        if(path==="/probe" || id){
          const f=await driveFolder(id ?? e.ATC_LAB_FOLDER_ID,access);
          if(!isPrivateFolder(f)) return response(403,{error:"Dossier non conforme"});
          return response(200,{authorized:true,folderVerified:true,...(path==="/folder"?{folderReady:true}:{})});
        }
        // Reserve a single Google-generated ID transactionally before creating anything.
        // Retries (including after a lost response) always reuse the same ID.
        probeStage="folder-reserve";
        id=await s.get("managedFolderCandidate");
        if(!id){
          const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
          const candidate=ids.ids?.[0];
          if(typeof candidate!=="string" || !FILE_ID.test(candidate)) throw new Error("folder-id");
          id=await s.transaction(async tx=>{
            const existing=await tx.get("managedFolderCandidate");
            if(existing!==undefined) return existing;
            await tx.put("managedFolderCandidate",candidate);
            return candidate;
          });
        }
        if(typeof id!=="string" || !FILE_ID.test(id)) throw new Error("folder-id");
        probeStage="folder-check";
        let f;
        try { f=await driveFolder(id,access); }
        catch(err){
          if(!(err instanceof UpstreamError) || err.status!==404) throw err;
          if(!await recheck()) return response(403,{error:"Proprietaire requis"});
          probeStage="folder-create";
          try {
            await upstream("https://www.googleapis.com/drive/v3/files?fields=id",{
              method:"POST",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},
              body:JSON.stringify({id,name:FOLDER_NAME,mimeType:FOLDER_MIME})
            });
          } catch(createErr) {
            if(!(createErr instanceof UpstreamError) || createErr.status!==409) throw createErr;
          }
          probeStage="folder-check";
          f=await driveFolder(id,access);
        }
        if(!isPrivateFolder(f)) return response(403,{error:"Dossier non conforme"});
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        await s.transaction(async tx=>{
          const candidate=await tx.get("managedFolderCandidate");
          const existing=await tx.get("managedFolderId");
          if(candidate!==id || (existing!==undefined&&existing!==id)) throw new Error("folder-state");
          await tx.put("managedFolderId",id);
        });
        return response(200,{authorized:true,folderVerified:true,folderReady:true});
      }
      return response(404,{error:"Introuvable"});
    } catch(err) {
      if(path.startsWith("/family/")&&(RECIPE_PHOTO_ROUTES.has(path.slice("/family/".length))||GUESTBOOK_PHOTO_ROUTES.has(path.slice("/family/".length))||ISSUE_PHOTO_ROUTES.has(path.slice("/family/".length))))return response(503,{error:"Photo de recette indisponible"});
      if(path.startsWith("/family/")&&(RECEIPT_ROUTES.has(path.slice("/family/".length))||FAMILY_DOC_ROUTES.has(path.slice("/family/".length))))return response(503,{error:"Justificatifs indisponibles"});
      if(path.startsWith("/family/")||PHOTO_ROUTES.has(path.slice(1)))return response(503,{error:"Gestion photo indisponible"});
      if(DOC_ROUTES.has(path.slice(1)))return response(503,{error:"Gestion documentaire indisponible"});
      if(path==="/pilot") return response(503,{error:"Transfert pilote indisponible"});
      if(path==="/probe"||path==="/folder") return response(503,{error:"Operation OAuth indisponible",stage:probeStage,...(err instanceof UpstreamError && Number.isInteger(err.status) && err.status>=300 && err.status<=599?{upstreamStatus:err.status}:{})});
      return response(503,{error:"Operation OAuth indisponible"});
    }
  }
}
