import {photoMime,photoIssue,optimizePhoto} from './atc-photo-optimize.mjs?v=2';
const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev', ID=/^[a-f0-9]{64}$/,EXP=/^[A-Za-z0-9_-]{1,128}$/;
const mimes=new Set(['application/pdf','image/jpeg','image/png','image/webp']);
export class ReceiptError extends Error{constructor(status,message){super(message);this.status=status}}
export function validReceipt(r){return !!r&&ID.test(r.id)&&EXP.test(r.expense)&&typeof r.expenseLabel==='string'&&typeof r.name==='string'&&r.name.length<=180&&mimes.has(r.mime)&&Number.isSafeInteger(r.size)&&r.size>=5&&r.size<=5000000&&/^\d{4}$/.test(r.year)&&typeof r.mine==='boolean'&&typeof r.complete==='boolean'&&typeof r.deleting==='boolean'}
export async function prepareReceipt(file){
 if(/\.pdf$/i.test(file.name)){
  if(file.size<5||file.size>5000000)throw Error('Le PDF doit faire 5 Mo maximum.');
  const prefix=await file.slice(0,5).text();if(prefix!=='%PDF-')throw Error('Document PDF illisible.');
  const base=file.name.replace(/\.pdf$/i,'').normalize('NFC').replace(/[\/\\\p{Cc}\p{Cf}]/gu,'_').trim().slice(0,120)||'Document';
  return new File([file],base+'.pdf',{type:'application/pdf'});
 }
 const issue=photoIssue(file,'optimized');if(issue)throw Error(issue);
 return optimizePhoto(file);
}
export function createReceiptApi({user,signal,current=()=>true,fetcher=fetch}){
 const check=()=>{if(signal.aborted||!current())throw new DOMException('Session modifiée','AbortError')};
 async function request(action,headers={},body){
  check();const token=await user.getIdToken();check();
  const r=await fetcher(HOST+'/family/receipt-'+action,{method:'POST',headers:{Authorization:'Bearer '+token,...headers},body,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'?AbortSignal.any([signal,AbortSignal.timeout(120000)]):signal});check();
  if(!r.ok)throw new ReceiptError(r.status,({403:'Accès refusé.',404:'Justificatifs indisponibles.',409:'Opération non confirmée.',413:'Fichier trop volumineux.',415:'Format refusé.',429:'Limite de stockage atteinte.'})[r.status]||'Stockage temporairement indisponible.');
  return r;
 }
 const json=async(...args)=>{const r=await request(...args),data=await r.json();check();return data};
 return {
  async list(){const x=await json('list');if(x.receiptVersion!==1||!Array.isArray(x.receipts)||!x.receipts.every(validReceipt))throw Error('Réponse non conforme.');return x.receipts},
  async upload(expense,file){if(!EXP.test(expense)||!mimes.has(file.type)||file.size<5||file.size>5000000)throw Error('Fichier non conforme.');const x=await json('upload',{'X-Expense-Id':expense,'X-Receipt-Name':encodeURIComponent(file.name),'Content-Type':file.type},file);if(!x.verified||!validReceipt(x.receipt)||x.receipt.expense!==expense||!x.receipt.complete||!x.receipt.mine)throw Error('Transfert non confirmé.');return x},
  async read(r){if(!validReceipt(r)||!r.complete||r.deleting)throw Error('Justificatif indisponible.');const res=await request('read',{'X-Receipt-Id':r.id});if(res.headers.get('Content-Type')!==r.mime)throw Error('Format non conforme.');const b=await res.blob();check();if(b.size!==r.size||b.type!==r.mime)throw Error('Fichier non conforme.');return b},
  async remove(r){if(!validReceipt(r)||!r.mine)throw Error('Auteur requis.');const x=await json('delete',{'X-Receipt-Id':r.id});if(!x.deleted||x.id!==r.id)throw Error('Suppression non confirmée.');return x}
 }
}
