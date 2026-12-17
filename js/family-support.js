import {observeIdentity} from './firebase-auth.js';
import {areas,statuses,createId,createSupportApi,validText} from './family-support-api.mjs?v=1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(text,action,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=action;return b};
const label=(t,n)=>{const l=el('label',t);l.append(n);return l};
function select(values,selected){const s=el('select');for(const [k,v] of Object.entries(values)){const o=el('option',v);o.value=k;s.append(o)}if(selected)s.value=selected;return s}
let user=null,dispose=()=>{},filter='all';
function mount(){
 dispose();const host=document.getElementById('familySupport');if(!host)return;host.replaceChildren();
 const identity=user;if(!identity){const a=el('a','Se connecter');a.href='connexion.html';host.append(el('p','Connecte-toi pour envoyer un message à l’administrateur.'),a);return}
 const abort=new AbortController();let dialog=null,busy=false,closed=false,observer;
 const current=()=>!closed&&host.isConnected&&user===identity;
 dispose=()=>{closed=true;abort.abort();observer?.disconnect();if(dialog?.open)dialog.close();dialog?.remove()};
 observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});observer.observe(document.body,{childList:true,subtree:true});
 const api=createSupportApi({user:identity,signal:abort.signal,current});
 function modal(title){if(dialog?.open||busy)return null;const d=el('dialog',undefined,'portal-message-box family-support-dialog');dialog=d;d.setAttribute('aria-label',title);d.append(el('h2',title));host.append(d);d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove()},{once:true});return d}
 function editor(report){
  const creating=!report,d=modal(creating?'Signaler un problème':'Traiter le signalement');if(!d)return;
  const name=el('input'),area=select(areas),description=el('textarea'),state=select(statuses,report?.status),reply=el('textarea'),status=el('p');status.setAttribute('role','status');
  name.maxLength=80;name.placeholder='Ton prénom';description.maxLength=2000;description.rows=5;description.placeholder='Que se passe-t-il ? Que faisais-tu juste avant ?';reply.maxLength=1000;reply.rows=4;reply.value=report?.reply||'';
  if(creating){const empty=el('option','Choisis une rubrique');empty.value='';area.prepend(empty);area.value='';d.append(label('Rubrique concernée',area),label('Ton prénom (facultatif)',name),label('Décris le problème',description),el('small','Ne communique pas de mot de passe ni d’information confidentielle. Ton message est visible uniquement de toi et de l’administrateur. La version d’Ispagnac sera jointe.'))}
  else d.append(el('p',report.description),label('État',state),label('Réponse au membre (facultative)',reply));
  let id=createId(),lastDraft=null;
  const cancel=btn('Annuler',()=>d.close()),save=btn(creating?'Envoyer le signalement':'Enregistrer',async()=>{
   if(busy||!current())return;const text=description.value.trim(),answer=reply.value.trim();
   if(creating&&!Object.hasOwn(areas,area.value)){status.textContent='Choisis la rubrique concernée.';area.focus();return}
   if(creating&&!validText(text,2000)){status.textContent='Décris le problème avant d’envoyer ton message.';description.focus();return}
   if(!creating&&!validText(answer,1000,false)){status.textContent='La réponse est trop longue.';reply.focus();return}
   const version=document.querySelector('.brand-title small')?.textContent?.trim().replace(/^V/,'')||'1.10.225';
   const draft={area:area.value,description:text,name:name.value.trim(),version};
   if(lastDraft&&JSON.stringify(lastDraft)!==JSON.stringify(draft))id=createId();lastDraft=draft;
   busy=true;for(const c of [name,area,description,state,reply,cancel,save])c.disabled=true;status.dataset.state='working';status.textContent=creating?'Envoi en cours…':'Enregistrement…';
   try{if(creating)await api.create({id,...draft});else await api.update(report.id,state.value,answer);if(!current())return;
    status.dataset.state='success';status.textContent=creating?'Ton signalement a bien été transmis. Tu pourras suivre son traitement ici.':'Le signalement a été actualisé.';save.hidden=true;cancel.textContent='Terminer';cancel.disabled=false;d.addEventListener('close',()=>{if(current())mount()},{once:true});cancel.onclick=()=>d.close();
   }catch(e){if(current()){status.dataset.state='error';status.textContent=e.message+' Tu peux réessayer avec le même message.';for(const c of [name,area,description,state,reply,cancel,save])c.disabled=false}}
   finally{busy=false}
  },'portal-message-primary');
  const actions=el('div',undefined,'portal-message-actions');actions.append(save,cancel);d.append(status,actions);d.showModal();(creating?description:state).focus()
 }
 async function remove(r){if(busy||!current()||!await window.portalConfirm('Supprimer définitivement ce signalement résolu ?')||!current()||busy)return;busy=true;try{await api.remove(r.id);if(current())mount()}catch(e){if(current())window.portalNotice?.(e.message)}finally{busy=false}}
 const status=el('p','Chargement du suivi…');status.setAttribute('role','status');host.append(status);
 api.list().then(data=>{if(!current())return;host.replaceChildren();
  host.append(el('p',data.admin?'Suivi privé des problèmes signalés par les membres.':'Un problème avec Ispagnac ? Envoie un message directement à l’administrateur.'));
  host.append(btn('+ Signaler un problème',()=>editor(),'primary'));
  const list=el('div',undefined,'family-support-list');
  if(data.admin){const field=select({all:'Tous les signalements',...statuses},filter);field.setAttribute('aria-label','Filtrer par état');field.onchange=()=>{filter=field.value;paint()};host.append(field)}
  else host.append(el('h3','Mes signalements'));
  host.append(list);
  function paint(){list.replaceChildren();let visible=data.reports.filter(r=>!data.admin||filter==='all'||filter===r.status);
   if(!visible.length)list.append(el('p','Aucun signalement à afficher.'));
   for(const r of visible){const card=el('section',undefined,'family-support-card'),head=el('div',undefined,'family-support-head');head.append(el('b',areas[r.area]),el('span',statuses[r.status],'support-status support-'+r.status));card.append(head,el('small',new Date(r.createdAt).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})+' · V'+r.version+(data.admin?' · '+(r.name||'Membre '+r.ownerUid.slice(0,8)):'')),el('p',r.description));if(r.reply){card.append(el('b','Réponse de l’administrateur'),el('p',r.reply))}if(data.admin){const actions=el('div',undefined,'family-support-actions');actions.append(btn('Traiter',()=>editor(r)));if(r.status==='resolved')actions.append(btn('Supprimer',()=>remove(r)));card.append(actions)}list.append(card)}
  }paint();
 }).catch(()=>{if(current()){status.textContent='Le service de signalement est momentanément indisponible. Aucun message n’a été envoyé.';host.append(btn('Réessayer',mount))}});
}
observeIdentity(identity=>{user=identity;filter='all';mount()});
window.addEventListener('family-support-open',mount);
window.addEventListener('pagehide',()=>dispose());
window.addEventListener('pageshow',e=>{if(e.persisted)mount()});
