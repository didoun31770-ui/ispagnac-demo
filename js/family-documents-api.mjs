import {prepareReceipt,ReceiptError} from './family-receipts-api.mjs?v=1';
const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev',ID=/^[a-f0-9]{64}$/;
export const categories={notices:'Notices et modes d’emploi',factures:'Factures hors registre',garanties:'Garanties',maison:'Entretien et maison',autres:'Autres documents'};
const mimes=new Set(['application/pdf','image/jpeg','image/png','image/webp']);
export const validYear=y=>typeof y==='string'&&/^\d{4}$/.test(y)&&Number(y)>=1800&&Number(y)<=new Date().getFullYear()+1;
export const validTitle=t=>typeof t==='string'&&t.trim()===t&&t.length>0&&t.length<=120&&!/[\/\\\p{Cc}\p{Cf}]/u.test(t);
export const prepareDocument=prepareReceipt;
export function validDocument(r){return !!r&&ID.test(r.id)&&validTitle(r.title)&&Object.hasOwn(categories,r.category)&&validYear(r.year)&&typeof r.name==='string'&&r.name.length<=180&&mimes.has(r.mime)&&Number.isSafeInteger(r.size)&&r.size>=5&&r.size<=5000000&&typeof r.mine==='boolean'&&typeof r.complete==='boolean'&&typeof r.deleting==='boolean'}
export function createDocumentApi({user,signal,current=()=>true,fetcher=fetch}){
 const check=()=>{if(signal.aborted||!current())throw new DOMException('Session modifiée','AbortError')};
 async function request(action,headers={},body){
  check();const token=await user.getIdToken();check();
  const r=await fetcher(HOST+'/family/document-'+action,{method:'POST',headers:{Authorization:'Bearer '+token,...headers},body,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'?AbortSignal.any([signal,AbortSignal.timeout(120000)]):signal});check();
  if(!r.ok)throw new ReceiptError(r.status,({400:'Classement ou nom invalide.',403:'Accès refusé.',404:'Documents indisponibles.',409:'Opération non confirmée.',413:'Fichier trop volumineux.',415:'Format refusé.',429:'Limite de stockage atteinte.'})[r.status]||'Stockage temporairement indisponible.');return r;
 }
 const json=async(...args)=>{const r=await request(...args),data=await r.json();check();return data};
 return {
  async list(){const x=await json('list');if(x.documentVersion!==1||!Array.isArray(x.documents)||!x.documents.every(validDocument))throw Error('Réponse non conforme.');return x.documents},
  async upload({year,category,title},file){if(!validYear(year)||!Object.hasOwn(categories,category)||!validTitle(title)||!mimes.has(file.type)||file.size<5||file.size>5000000)throw Error('Document ou classement non conforme.');const x=await json('upload',{'X-Document-Year':year,'X-Document-Category':category,'X-Document-Title':encodeURIComponent(title),'X-Document-Name':encodeURIComponent(file.name),'Content-Type':file.type},file);if(!x.verified||!validDocument(x.document)||x.document.year!==year||x.document.category!==category||!x.document.complete||x.document.deleting||!x.document.mine&&!x.duplicate)throw Error('Transfert non confirmé.');return x},
  async read(r){if(!validDocument(r)||!r.complete||r.deleting)throw Error('Document indisponible.');const res=await request('read',{'X-Document-Id':r.id});if(res.headers.get('Content-Type')!==r.mime)throw Error('Format non conforme.');const b=await res.blob();check();if(b.size!==r.size||b.type!==r.mime)throw Error('Document non conforme.');return b},
  async remove(r){if(!validDocument(r)||!r.mine)throw Error('Auteur requis.');const x=await json('delete',{'X-Document-Id':r.id});if(!x.deleted||x.id!==r.id)throw Error('Suppression non confirmée.');return x}
 }
}
