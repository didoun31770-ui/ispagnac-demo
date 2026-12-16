const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev';
const ID=/^[a-f0-9]{64}$/;
export const areas=Object.freeze({connexion:'Connexion et compte',sejours:'Séjours',souvenirs:'Souvenirs et albums',explorer:'Explorer et sorties',recettes:'Recettes',gestion:'Gestion de la maison',mobilite:'Carburants et recharge',autre:'Autre rubrique'});
export const statuses=Object.freeze({new:'Nouveau',processing:'En cours',resolved:'Résolu'});
export const validText=(s,max,required=true)=>typeof s==='string'&&s.trim()===s&&s.length<=max&&(!required||!!s)&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s);
export const validId=id=>typeof id==='string'&&ID.test(id);
export function createId(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')}
export function validDraft(v){return !!v&&validId(v.id)&&Object.hasOwn(areas,v.area)&&validText(v.description,2000)&&validText(v.name,80,false)&&typeof v.version==='string'&&/^1\.10\.\d{1,5}$/.test(v.version)}
function validReport(r){return validDraft(r)&&Object.hasOwn(statuses,r.status)&&validText(r.reply,1000,false)&&typeof r.mine==='boolean'&&Number.isFinite(Date.parse(r.createdAt))&&Number.isFinite(Date.parse(r.updatedAt))}
export function createSupportApi({user,signal,current=()=>true,fetcher=fetch}){
 const check=()=>{if(signal.aborted||!current())throw new DOMException('Session modifiée','AbortError')};
 async function send(action,body){check();const token=await user.getIdToken();check();
  const r=await fetcher(HOST+'/support/'+action,{method:'POST',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:typeof AbortSignal.any==='function'&&typeof AbortSignal.timeout==='function'?AbortSignal.any([signal,AbortSignal.timeout(30000)]):signal});check();
  if(!r.ok)throw Error(({400:'Vérifie les informations saisies.',403:'Accès refusé.',404:'Service ou signalement indisponible.',409:'Opération non confirmée.',429:'Limite de signalements atteinte. Réessaie plus tard.'})[r.status]||'Service momentanément indisponible.');
  const result=await r.json();check();return result;
 }
 return {
  async list(){const x=await send('list');if(x.supportVersion!==1||typeof x.admin!=='boolean'||!Array.isArray(x.reports)||!x.reports.every(r=>validReport(r)&&(x.admin||r.mine)&&(!x.admin||typeof r.ownerUid==='string')))throw Error('Réponse non conforme.');return x},
  async create(v){if(!validDraft(v))throw Error('Renseigne la rubrique et la description.');const x=await send('create',v);if(!x.saved||!validReport(x.report)||x.report.id!==v.id||!x.report.mine)throw Error('Envoi non confirmé.');return x.report},
  async update(id,status,reply){if(!validId(id)||!Object.hasOwn(statuses,status)||!validText(reply,1000,false))throw Error('État non conforme.');const x=await send('update',{id,status,reply});if(!x.saved||!validReport(x.report)||x.report.id!==id||x.report.status!==status||x.report.reply!==reply)throw Error('Mise à jour non confirmée.');return x.report},
  async remove(id){if(!validId(id))throw Error('Identifiant invalide.');const x=await send('delete',{id});if(!x.deleted||x.id!==id)throw Error('Suppression non confirmée.');return x}
 }
}
