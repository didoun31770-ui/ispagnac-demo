import {preparePhotoPair} from './atc-media-photo.mjs?v=1';
const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev', ID=/^[a-f0-9]{64}$/, KEY=/^(?:family-[A-Za-z0-9]{20}|discovery-decouverte-(?:[1-9]|[1-9][0-9]|1[0-4][0-9]|150))$/;
export const recipeKey=r=>{const key=(r?.family?'family-':'discovery-')+r?.id;return KEY.test(key)?key:null};
export const validPhoto=r=>!!r&&ID.test(r.id)&&KEY.test(r.recipe)&&typeof r.title==='string'&&r.title.length>0&&r.title.length<=120&&Number.isSafeInteger(r.size)&&r.size>=16&&r.size<=2000000&&typeof r.mine==='boolean'&&typeof r.complete==='boolean'&&typeof r.deleting==='boolean';
export const photoLimit=10;
export async function prepareRecipePhoto(file){return preparePhotoPair(file,{quality:'optimized'})}
export function packRecipePhoto({photo,thumbnail}){
 if(photo?.type!=='image/jpeg'||thumbnail?.type!=='image/jpeg'||photo.size<16||photo.size>2000000||thumbnail.size<16||thumbnail.size>50000)throw Error('Photo ou miniature non conforme.');
 const prefix=new ArrayBuffer(4);new DataView(prefix).setUint32(0,photo.size);
 return new Blob([prefix,photo,thumbnail],{type:'application/octet-stream'});
}
const ENTRY=/^[A-Za-z0-9]{20}$/;
export function validGuestbookPhoto(r){return !!r&&ENTRY.test(r.entry)&&validPhoto({...r,recipe:"family-"+r.entry});}
export function createRecipePhotoApi(options){return createPairedPhotoApi(options,"recipe");}
export function createGuestbookPhotoApi(options){return createPairedPhotoApi(options,"guestbook");}
export function createIssuePhotoApi(options){return createPairedPhotoApi(options,"issue");}
function createPairedPhotoApi({user,signal,current=()=>true,fetcher=fetch},prefix){
 const guestbook=prefix==="guestbook",issue=prefix==="issue",entry=guestbook||issue,valid=entry?validGuestbookPhoto:validPhoto,keyPattern=entry?ENTRY:KEY,keyHeader=issue?"X-Issue-Key":guestbook?"X-Guestbook-Key":"X-Recipe-Key",idHeader=issue?"X-Issue-Photo-Id":guestbook?"X-Guestbook-Photo-Id":"X-Recipe-Photo-Id";
 const check=()=>{if(signal.aborted||!current())throw new DOMException('Session modifiée','AbortError')};
 async function request(action,headers={},body){
  check();const token=await user.getIdToken();check();
  const r=await fetcher(HOST+'/family/'+prefix+'-photo-'+action+(action==='upload'?'?staged=1':''),{method:'POST',headers:{Authorization:'Bearer '+token,...headers},body,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'?AbortSignal.any([signal,AbortSignal.timeout(120000)]):signal});check();
  if(!r.ok)throw Object.assign(Error(({403:'Accès refusé.',404:'Photo indisponible.',409:'Opération non confirmée.',413:'Photo trop volumineuse.',415:'Format refusé.',429:'Limite de stockage atteinte.'})[r.status]||'Stockage temporairement indisponible.'),{status:r.status});
  return r;
 }
 const json=async(...args)=>{const r=await request(...args),data=await r.json();check();return data};
 let batchReady=false;
 const api={
  async list(){const x=await json('list');if(x[issue?"issuePhotoVersion":guestbook?"guestbookPhotoVersion":"recipePhotoVersion"]!==1||!Array.isArray(x.photos)||!x.photos.every(valid))throw Error('Réponse non conforme.');batchReady=x.thumbnailVersion===2;return x.photos},
  async upload(key,pair){
   if(!keyPattern.test(key))throw Error('Destination non conforme.');
   const body=packRecipePhoto(pair),headers={[keyHeader]:key,'Content-Type':'application/octet-stream'};
   let prepared=false,retried=false;
   for(let attempt=0;attempt<3;attempt++){
    let r;try{r=await request('upload',headers,body)}catch(e){if(e.status===503&&!retried){retried=true;continue}throw e}
    const x=await r.json();check();
    if(r.status===202){if(prepared||x.prepared!==true)throw Error('Préparation non confirmée.');prepared=true;continue}
    if(!x.verified||!valid(x.photo)||x.photo[entry?"entry":"recipe"]!==key||!x.photo.complete||x.photo.deleting||!x.photo.mine)throw Error('Transfert non confirmé.');return x;
   }
   throw Error('Stockage temporairement indisponible.');
  },
  async read(r,mini=false){if(!valid(r)||!r.complete||r.deleting)throw Error('Photo indisponible.');const res=await request(mini?'thumb':'read',{[idHeader]:r.id});if(res.headers.get('Content-Type')!=='image/jpeg')throw Error('Format non conforme.');const blob=await res.blob();check();if(blob.type!=='image/jpeg'||blob.size<16||(mini?blob.size>50000:blob.size!==r.size))throw Error('Photo non conforme.');return blob},
  async readThumbnails(rows){
   if(!Array.isArray(rows)||rows.length<1||rows.length>4||!rows.every(r=>valid(r)&&r.complete&&!r.deleting)||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Lot non conforme.');
   if(!batchReady){const out=[];for(const r of rows){try{out.push(await api.read(r,true))}catch(e){if(signal.aborted||!current()||e.status===403)throw e;out.push(null)}}return out}
   const r=await request('thumb-batch',{'X-Photo-Ids':rows.map(x=>x.id).join(',')});
   if(r.headers.get('Content-Type')!=='application/octet-stream')throw Error('Format miniature non conforme.');
   const bytes=await r.arrayBuffer();check();if(bytes.byteLength>rows.length*50004)throw Error('Lot trop volumineux.');
   const view=new DataView(bytes),items=[];let offset=0;
   for(const row of rows){if(offset+4>bytes.byteLength)throw Error('Lot tronqué.');const n=view.getUint32(offset);offset+=4;if(!n){items.push(null);continue}if(n<16||n>50000||offset+n>bytes.byteLength)throw Error('Miniature non conforme.');items.push(new Blob([bytes.slice(offset,offset+n)],{type:'image/jpeg'}));offset+=n}
   if(offset!==bytes.byteLength)throw Error('Lot non conforme.');return items;
  },
  async remove(r){if(!valid(r)||!r.mine)throw Error('Auteur requis.');const x=await json('delete',{[idHeader]:r.id});if(!x.deleted||x.id!==r.id)throw Error('Suppression non confirmée.');return x}
 };return api;
}
