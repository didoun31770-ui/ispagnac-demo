import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {readFamilyNames} from './firebase-family-profiles.js';
import {getFirestore,collection,doc,getDocsFromServer,addDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const db=getFirestore(app), ideas=collection(db,'familyIdeas');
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
  const entries=snapshot.docs.sort((a,b)=>(b.data().createdAt?.seconds||0)-(a.data().createdAt?.seconds||0));
  if(!entries.length)host.append(element('p','Aucune idée publiée pour le moment.'));
  for(const entry of entries){
   const data=entry.data(),card=element('section');
   card.append(element('strong',names[data.ownerUid]||'Membre'),element('p',data.createdAt?.toDate().toLocaleDateString('fr-FR')||''),element('p',data.text));
   if(data.ownerUid===user.uid){
    card.append(button('Modifier',()=>{const edit=element('textarea');edit.value=data.text;edit.maxLength=4000;card.replaceChildren(edit,button('Enregistrer',()=>{const text=edit.value.trim();if(text)action(()=>updateDoc(doc(ideas,entry.id),{text,updatedAt:serverTimestamp()}));}),button('Annuler',mount));}),button('Supprimer',()=>{if(confirm('Supprimer cette idée ?'))action(()=>deleteDoc(doc(ideas,entry.id)));}));
   }
   host.append(card);
  }
  host.append(button('Actualiser',mount));
 }catch(e){if(current()){status.textContent='Impossible de charger les idées : '+e.message;host.append(button('Réessayer',mount));}}
}
observeIdentity(user=>{identity=user;ready=true;mount();});
window.addEventListener('family-ideas-open',mount);
mount();
