import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {readFamilyNames} from './firebase-family-profiles.js';
import {getFirestore,collection,doc,getDocsFromServer,addDoc,updateDoc,deleteDoc,setDoc,writeBatch,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const db=getFirestore(app), ideas=collection(db,'familyIdeas');
const opened=new Set();
let identity=null,ready=false,epoch=0;
function element(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
function button(text,fn){const n=element('button',text);n.type='button';n.onclick=fn;return n;}
async function mount(){
 const host=document.getElementById('familyIdeas');const token=++epoch;
 if(!host)return;
 const current=()=>host.isConnected&&token===epoch;
 host.replaceChildren();
 const status=element('p','Chargement des idées…');host.append(status);
 if(!ready)return;
 const user=identity;
 if(!user){status.textContent='Connectez-vous pour partager vos idées.';const a=element('a','Se connecter');a.href='connexion.html';host.append(a);return;}
 try{
  if(!await checkMembership(user))throw Error('Accès familial requis.');
  const [names,snapshot]=await Promise.all([readFamilyNames(user),getDocsFromServer(ideas)]);
  if(!current())return;
  status.textContent='';
  const form=element('section'),input=element('textarea');input.placeholder='Votre idée pour la maison…';input.maxLength=4000;
  let busy=false;
  async function action(fn){if(busy||!current())return;busy=true;status.textContent='Enregistrement…';try{await fn();if(current())await mount();}catch(e){if(current())status.textContent='Opération non confirmée : '+e.message;}finally{busy=false;}}
  const publish=button('Publier mon idée',()=>{const text=input.value.trim();if(!text){status.textContent='Saisissez une idée.';return;}action(()=>addDoc(ideas,{ownerUid:user.uid,text,createdAt:serverTimestamp(),updatedAt:serverTimestamp()}));});
  form.append(input,publish);host.append(form,element('h3','Les idées de la famille'));
  const archive=element('details');archive.append(element('summary','Idées réalisées'));const entries=snapshot.docs.sort((a,b)=>(b.data().createdAt?.seconds||0)-(a.data().createdAt?.seconds||0));
  if(!entries.length)host.append(element('p','Aucune idée publiée pour le moment.'));
  for(const entry of entries){
   const data=entry.data(),card=element('section'),ref=doc(ideas,entry.id),votes=collection(ref,'votes'),comments=collection(ref,'comments');
   const [vs,cs]=await Promise.all([getDocsFromServer(votes),getDocsFromServer(comments)]);if(!current())return;
   card.append(element('strong',names[data.ownerUid]||'Membre'),element('p',data.createdAt?.toDate().toLocaleDateString('fr-FR')||''),element('p',data.text));
   const states={discussion:'À discuter',retained:'Retenue',realized:'Réalisée'};
   card.append(element('p',states[data.status]||states.discussion));
   const row=element('div');row.style.display='flex';row.style.flexWrap='wrap';row.style.gap='8px';
   const mine=vs.docs.find(v=>v.id===user.uid)?.data().value;
   for(const [value,label] of [['up','👍'],['down','👎']]){
    const voters=vs.docs.filter(v=>v.data().value===value);
    const b=button(label+' '+voters.length,()=>action(()=>mine===value?deleteDoc(doc(votes,user.uid)):setDoc(doc(votes,user.uid),{value,updatedAt:serverTimestamp()})));
    b.setAttribute('aria-pressed',String(mine===value));if(mine===value)b.style.outline='2px solid var(--main)';
    row.append(b,button('Voir les avis '+label,()=>window.portalNotice(voters.map(v=>names[v.id]||'Membre').join(', ')||'Aucun avis')));
   }
   card.append(row);
   const thread=element('details');thread.open=opened.has(entry.id);thread.ontoggle=()=>{if(thread.open)opened.add(entry.id);else opened.delete(entry.id);};
   thread.append(element('summary',cs.size+' réponse(s)'));
   for(const item of cs.docs.sort((a,b)=>(a.data().createdAt?.seconds||0)-(b.data().createdAt?.seconds||0))){
    const v=item.data(),line=element('div');line.append(element('strong',names[v.ownerUid]||'Membre'),element('p',v.createdAt?.toDate().toLocaleString('fr-FR')||''),element('p',v.text));
    if(v.ownerUid===user.uid)line.append(button('Modifier',async()=>{const t=await window.portalPrompt('Modifier votre réponse',v.text);if(t?.trim()&&t.trim().length<=4000)action(()=>updateDoc(item.ref,{text:t.trim(),updatedAt:serverTimestamp()}));}),button('Supprimer',async()=>{if(await window.portalConfirm('Supprimer cette réponse ?'))action(()=>deleteDoc(item.ref));}));
    thread.append(line);
   }
   const reply=element('textarea');reply.placeholder='Donner mon avis…';reply.maxLength=4000;
   thread.append(reply,button('Répondre',()=>{const text=reply.value.trim();if(text)action(()=>addDoc(comments,{ownerUid:user.uid,text,createdAt:serverTimestamp(),updatedAt:serverTimestamp()}));}));card.append(thread);
   if(data.ownerUid===user.uid){
    const select=element('select');for(const [key,label] of Object.entries(states)){const opt=element('option',label);opt.value=key;select.append(opt);}select.value=data.status||'discussion';select.onchange=()=>action(()=>updateDoc(ref,{status:select.value,updatedAt:serverTimestamp()}));card.append(select);
    card.append(button('Modifier',()=>{const edit=element('textarea');edit.value=data.text;edit.maxLength=4000;card.replaceChildren(edit,button('Enregistrer',()=>{const text=edit.value.trim();if(text)action(()=>updateDoc(doc(ideas,entry.id),{text,updatedAt:serverTimestamp()}));}),button('Annuler',mount));}),button('Supprimer',async()=>{if(await window.portalConfirm('Supprimer cette idée ?'))action(async()=>{const [v,c]=await Promise.all([getDocsFromServer(votes),getDocsFromServer(comments)]);const batch=writeBatch(db);for(const item of [...v.docs,...c.docs])batch.delete(item.ref);batch.delete(ref);await batch.commit();});}));
   }
   (data.status==='realized'?archive:host).append(card);
  }
  if(archive.children.length>1)host.append(archive);host.append(button('Actualiser',mount));
 }catch(e){if(current()){status.textContent='Impossible de charger les idées : '+e.message;host.append(button('Réessayer',mount));}}
}
observeIdentity(user=>{identity=user;ready=true;mount();});
window.addEventListener('family-ideas-open',mount);
mount();
