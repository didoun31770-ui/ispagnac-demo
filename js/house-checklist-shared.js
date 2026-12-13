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
let user=null,ready=false,host=null,epoch=0,editing=false,selected=null,query='';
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
 const icon=(name,label,fn,disabled=false)=>{const b=btn('',fn,disabled);b.className='guide-icon';b.title=label;b.setAttribute('aria-label',label);const n=el('span');n.className='guide-symbol guide-'+name;n.setAttribute('aria-hidden','true');b.append(n);return b};
 const controls=(col,list,j)=>[icon('up','Monter',()=>action(()=>move(col,list[j],list[j-1])),j===0),icon('down','Descendre',()=>action(()=>move(col,list[j],list[j+1])),j===list.length-1)];
 const navigate=(id,edit=false)=>{selected=id;editing=edit;history.pushState({...history.state,ispagnacChecklist:id,ispagnacChecklistEdit:edit},'');render();window.scrollTo(0,0)};
 const back=()=>{if(history.state?.ispagnacChecklist||history.state?.ispagnacChecklistEdit)history.back();else{selected=null;editing=false;render()}};
 if(!localStorage.getItem(key)){const legacy=read('ispagnac-checklists-v1');for(const [id,,lines] of defaults)lines.forEach((_,j)=>{if(legacy[id]?.[j])state[id+'-'+j]=true});save(state)}
 status.className='guide-status';status.textContent='';status.setAttribute('role','status');
 const g=groups.find(x=>x.id===selected);
 const bar=el('div');bar.className='guide-bar';h.append(bar);
 const create=async()=>{const title=await ask('Nom de la procédure','',150);if(title)action(()=>add(G,{title,order:nextOrder(groups)}))};
 if(!g){
 bar.append(el('span','Procédures familiales'),icon('refresh','Actualiser',render),icon('edit',editing?'Terminer le classement':'Classer les procédures',()=>{editing=!editing;render()}),icon('plus','Créer une procédure',create));
 const search=el('input');search.type='search';search.placeholder='Rechercher une procédure';search.value=query;search.className='guide-search';search.setAttribute('aria-label','Rechercher une procédure');h.append(search);
 const list=el('div');list.className='guide-list';h.append(list);
 const draw=()=>{list.replaceChildren();groups.forEach((group,j)=>{if(!group.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()))return;const lines=items.filter(x=>x.groupId===group.id),count=lines.filter(x=>state[x.id]).length;const row=el('div');row.className='guide-card';const open=btn('',()=>navigate(group.id));open.className='guide-open';const info=el('span');info.append(el('strong',group.title),el('small',count+' / '+lines.length+' étapes'));open.append(info,el('span','›'));row.append(open);if(editing)row.append(...controls(G,groups,j));list.append(row)});if(!list.children.length)list.append(el('p',groups.length?'Aucun résultat.':'Aucune procédure enregistrée.'))};search.oninput=()=>{query=search.value;draw()};draw();
 const missing=defaults.filter(([id])=>!groups.some(x=>x.id===id));
 if(missing.length){const models=el('details');models.className='guide-models';models.append(el('summary','Modèles de procédures disponibles ('+missing.length+')'));missing.forEach(([id,title,lines])=>{const row=el('div');row.className='guide-card';row.append(el('strong',title),btn('Ajouter',async()=>{if(!await window.portalConfirm('Ajouter ce modèle à la famille ? Les consignes restent à valider sur place.'))return;action(()=>runTransaction(db,async tx=>{const refs=[doc(G,id),...lines.map((_,j)=>doc(I,id+'-'+j))];const snaps=await Promise.all(refs.map(ref=>tx.get(ref)));if(snaps.some(x=>x.exists()))throw Error('Modèle déjà présent ou données existantes.');tx.set(refs[0],{title,order:nextOrder(groups),updatedAt:serverTimestamp()});lines.forEach((text,j)=>tx.set(refs[j+1],{groupId:id,text,order:j,updatedAt:serverTimestamp()}))}))}));models.append(row)});h.append(models)}
 }else{
 const lines=items.filter(x=>x.groupId===g.id);bar.append(icon('back','Retour aux procédures',back),el('strong',editing?'Modifier la procédure':g.title),icon(editing?'check':'edit',editing?'Terminer':'Modifier',()=>editing?back():navigate(g.id,true)));
 if(editing){const title=btn(g.title,async()=>{const v=await ask('Nom de la procédure',g.title,150);if(v)action(()=>setDoc(doc(G,g.id),{title:v,updatedAt:serverTimestamp()},{merge:true}))});title.className='guide-title-edit';h.append(title)}
 const progress=el('div');progress.className='guide-progress';const label=el('small'),meter=el('progress');meter.max=Math.max(1,lines.length);progress.append(label,meter);if(!editing)h.append(progress);
 const refresh=()=>{const count=lines.filter(x=>state[x.id]).length;label.textContent=count+' / '+lines.length+' étapes réalisées';meter.value=count};refresh();
 const body=el('div');body.className='guide-steps';h.append(body);
 lines.forEach((x,j)=>{const row=el('div');row.className='guide-step';body.append(row);if(editing){const text=el('span',(j+1)+'. '+x.text);text.className='guide-step-text';row.append(text,...controls(I,lines,j),icon('edit','Modifier l’étape',async()=>{const v=await ask('Consigne',x.text,2000);if(v)action(()=>setDoc(doc(I,x.id),{text:v,updatedAt:serverTimestamp()},{merge:true}))}),icon('trash','Supprimer l’étape',async()=>{if(await window.portalConfirm('Supprimer cette étape pour toute la famille ?'))action(()=>deleteDoc(doc(I,x.id)))}))}else{const l=el('label'),check=el('input');check.type='checkbox';check.checked=!!state[x.id];l.append(check,el('span',x.text));row.append(l);check.onchange=()=>{try{save({...state,[x.id]:check.checked});refresh()}catch{check.checked=!check.checked;window.portalNotice('Enregistrement local impossible.')}}}});
 if(!lines.length)body.append(el('p','Aucune étape.'));
 const footer=el('div');footer.className='guide-footer';h.append(footer);
 if(editing){footer.append(btn('+ Ajouter une étape',async()=>{const text=await ask('Nouvelle consigne','',2000);if(text)action(()=>add(I,{groupId:g.id,text,order:nextOrder(lines)}))}),btn('Supprimer la procédure',async()=>{if(await window.portalConfirm('Supprimer cette procédure et ses étapes pour toute la famille ?'))action(async()=>{const b=writeBatch(db);lines.forEach(x=>b.delete(doc(I,x.id)));b.delete(doc(G,g.id));await b.commit();selected=null;editing=false;history.replaceState({...history.state,ispagnacChecklist:null,ispagnacChecklistEdit:false},'')})}));}
 else footer.append(btn('Réinitialiser la checklist',async()=>{if(!await window.portalConfirm('Décocher toutes les cases ?'))return;try{const next={...state};lines.forEach(x=>delete next[x.id]);save(next);body.querySelectorAll('input').forEach(n=>n.checked=false);refresh()}catch{window.portalNotice('Enregistrement local impossible.')}}));
 }
 }catch(e){if(current()){status.textContent='Protocoles indisponibles : '+e.message;h.append(btn('Réessayer',render))}}
}
export function mount(h){host=h;selected=history.state?.ispagnacChecklist||null;editing=!!history.state?.ispagnacChecklistEdit;query='';render()}
observeIdentity(u=>{user=u;ready=true;render()});
