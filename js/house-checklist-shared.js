import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {getFirestore,collection,doc,getDocsFromServer,writeBatch,runTransaction,serverTimestamp,setDoc,deleteDoc} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
export const defaults=[
['entry','Arrivée et clés',['Vérifier le fonctionnement de la poignée et de la serrure','Identifier la procédure pour éviter de s’enfermer (à préciser avec Bruno)','Vérifier la disponibilité du jeu de secours, selon la consigne privée','Contrôler la fermeture de la porte en partant']],
['water','Fermeture de l’eau',['Identifier les robinets concernés','Vérifier les consignes de fermeture avec Bruno','Contrôler visuellement les éventuelles fuites']],
['spring','Remise en service au printemps',['Vérifier les installations avant remise en service','Faire contrôler les équipements nécessitant une intervention','Vérifier l’absence de fuite après remise en service autorisée']],
['winter','Hivernage',['Lister les équipements sensibles au gel','Vérifier les consignes d’hivernage validées','Ranger le mobilier extérieur','Contrôler les ouvertures avant le départ']],
['garden','Espaces verts',['Vérifier l’état du terrain','Ramasser les branches et déchets','Contrôler le matériel de jardinage avant usage','Ranger le matériel après utilisation']],
['departure','Départ de la maison',['Vider les poubelles','Vérifier le rangement des pièces','Contrôler les fenêtres et volets','Vérifier les appareils selon les consignes de la maison']]
];

const db=getFirestore(app), G=collection(db,'familyChecklistGroups'), I=collection(db,'familyChecklistItems');
let user=null,ready=false,host=null,epoch=0,editing=false;
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
const btn=(t,fn,disabled=false)=>{const n=el('button',t);n.type='button';n.onclick=fn;n.disabled=disabled;return n};
const sorted=s=>s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
async function render(){
 const h=host,t=++epoch;if(!h?.isConnected)return;
 const current=()=>h.isConnected&&t===epoch;
 h.replaceChildren();const status=el('p','Chargement des protocoles…');h.append(status);
 if(!ready)return;
 const u=user;if(!u){status.textContent='Connectez-vous pour accéder aux protocoles familiaux.';const a=el('a','Se connecter');a.href='connexion.html';h.append(a);return}
 try{
 if(!await checkMembership(u))throw Error('Accès familial requis.');
 const [gs,is]=await Promise.all([getDocsFromServer(G),getDocsFromServer(I)]);if(!current())return;
 const groups=sorted(gs),items=sorted(is),key='ispagnac-checklists-v2-'+u.uid;
 let state=read(key),busy=false;
 const save=next=>{localStorage.setItem(key,JSON.stringify(next));state=next};
 const action=async fn=>{if(busy||!current())return;busy=true;status.textContent='Enregistrement…';try{await fn();if(current())await render()}catch(e){if(current())status.textContent='Opération non confirmée : '+e.message}finally{busy=false}};
 const ask=async(label,value,max)=>{const v=await window.portalPrompt(label,value);return v===null?null:v.trim().slice(0,max)||null};
 const add=(col,data)=>setDoc(doc(col),{...data,updatedAt:serverTimestamp()});
 const nextOrder=a=>Math.max(-1,...a.map(x=>x.order))+1;
 const move=(col,a,b)=>runTransaction(db,async tx=>{const x=await tx.get(doc(col,a.id)),y=await tx.get(doc(col,b.id));if(!x.exists()||!y.exists()||x.data().order!==a.order||y.data().order!==b.order)throw Error('Ordre modifié, actualisez.');tx.update(x.ref,{order:b.order,updatedAt:serverTimestamp()});tx.update(y.ref,{order:a.order,updatedAt:serverTimestamp()})});
 const controls=(col,list,i)=>[btn('↑',()=>action(()=>move(col,list[i],list[i-1])),i===0),btn('↓',()=>action(()=>move(col,list[i],list[i+1])),i===list.length-1)];
 status.textContent='Protocoles communs · cases privées sur cet appareil.';
 const toolbar=el('div');toolbar.className='checklist-toolbar';toolbar.append(btn(editing?'Terminer':'Modifier',()=>{editing=!editing;render()}),btn('Actualiser',render));h.append(toolbar);
 if(!groups.length&&!items.length){
 const empty=el('section');empty.className='checklist-empty';empty.append(el('strong','Guide de la maison'),el('p','Aucune procédure partagée. Vous pouvez installer les modèles ou créer vos propres procédures.'));
 const previews=el('div');previews.className='checklist-preview';defaults.forEach(([,title,lines])=>{const d=el('details');d.append(el('summary',title+' · '+lines.length+' étapes'));lines.forEach(text=>d.append(el('p',text)));previews.append(d)});empty.append(previews);
 empty.append(btn('Installer les procédures proposées',async()=>{if(!await window.portalConfirm('Installer les modèles pour toute la famille ? Les consignes techniques devront être validées sur place.'))return;action(async()=>{await runTransaction(db,async tx=>{const targets=defaults.flatMap(([id,,lines])=>[doc(G,id),...lines.map((_,j)=>doc(I,id+'-'+j))]);const existing=await Promise.all(targets.map(x=>tx.get(x)));if(existing.some(x=>x.exists()))throw Error('Des procédures existent déjà. Actualisez.');defaults.forEach(([id,title,lines],order)=>{tx.set(doc(G,id),{title,order,updatedAt:serverTimestamp()});lines.forEach((text,j)=>tx.set(doc(I,id+'-'+j),{groupId:id,text,order:j,updatedAt:serverTimestamp()}))})});localStorage.setItem('ispagnac-checklist-initialized-'+u.uid,'1')})}));h.append(empty);
 }
 if(groups.length)localStorage.setItem('ispagnac-checklist-initialized-'+u.uid,'1');
 if(!localStorage.getItem(key)){const legacy=read('ispagnac-checklists-v1');for(const [id,,lines] of defaults)lines.forEach((_,i)=>{if(legacy[id]?.[i])state[id+'-'+i]=true});save(state)}
 if(editing||!groups.length)h.append(btn('+ Créer une procédure',async()=>{const title=await ask('Titre de la rubrique','',150);if(title)action(()=>add(G,{title,order:nextOrder(groups)}))}));
 groups.forEach((g,gi)=>{
 const section=el('details'),summary=el('summary'),body=el('div'),lines=items.filter(x=>x.groupId===g.id);section.className='house-checklist';section.open=editing;section.append(summary,body);h.append(section);
 const refresh=()=>summary.textContent=g.title+' · '+lines.filter(x=>state[x.id]).length+'/'+lines.length;refresh();
 if(editing)body.append(...controls(G,groups,gi),btn('Renommer',async()=>{const title=await ask('Titre',g.title,150);if(title)action(()=>setDoc(doc(G,g.id),{title,updatedAt:serverTimestamp()},{merge:true}))}),btn('Supprimer la rubrique',async()=>{if(await window.portalConfirm('Supprimer cette rubrique et ses consignes pour toute la famille ?'))action(async()=>{const b=writeBatch(db);lines.forEach(x=>b.delete(doc(I,x.id)));b.delete(doc(G,g.id));await b.commit()})}));
 lines.forEach((x,i)=>{const row=el('div');row.className='checklist-line';body.append(row);
 if(editing){row.append(el('span',(i+1)+'. '+x.text),...controls(I,lines,i),btn('Modifier',async()=>{const text=await ask('Consigne',x.text,2000);if(text)action(()=>setDoc(doc(I,x.id),{text,updatedAt:serverTimestamp()},{merge:true}))}),btn('Supprimer',async()=>{if(await window.portalConfirm('Supprimer cette consigne pour toute la famille ?'))action(()=>deleteDoc(doc(I,x.id)))}))}
 else{const label=el('label'),check=el('input');check.type='checkbox';check.checked=!!state[x.id];label.append(check,el('span',(i+1)+'. '+x.text));row.append(label);check.onchange=()=>{try{save({...state,[x.id]:check.checked});refresh()}catch{check.checked=!check.checked;window.portalNotice('Enregistrement local impossible.')}}}
 });
 if(editing)body.append(btn('+ Ajouter une étape',async()=>{const text=await ask('Nouvelle consigne','',2000);if(text)action(()=>add(I,{groupId:g.id,text,order:nextOrder(lines)}))}));
 else body.append(btn('Réinitialiser cette liste',async()=>{if(!await window.portalConfirm('Décocher toutes les cases de cette rubrique ?'))return;try{const next={...state};lines.forEach(x=>delete next[x.id]);save(next);body.querySelectorAll('input').forEach(n=>n.checked=false);refresh()}catch{window.portalNotice('Enregistrement local impossible.')}}));
 });
 }catch(e){if(current()){status.textContent='Protocoles indisponibles : '+e.message;h.append(btn('Réessayer',render))}}
}
export function mount(h){host=h;editing=false;render()}
observeIdentity(u=>{user=u;ready=true;editing=false;render()});
