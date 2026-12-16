import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {readFamilyNames} from './firebase-family-profiles.js';
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,setDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import {categories as cats,validateExpense,expenseSummary} from './family-expenses-core.mjs?v=1';
const ref=collection(getFirestore(app),'familyExpenses');
const money=n=>(n/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const today=()=>new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let user=null,ready=false,epoch=0,year=today().slice(0,4),category='',activeEditor=null;
function el(tag,t){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n}
function btn(t,fn){const b=el('button',t);b.type='button';b.onclick=fn;return b}
function select(values,selected){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=selected;return s}
function field(form,title,input){const l=el('label',title);l.append(input);form.append(l);return input}
function closeEditor(){if(activeEditor?.open)activeEditor.close();activeEditor=null}
async function mount(){
 const host=document.getElementById('familyExpenses'),token=++epoch;if(!host)return;
 const current=()=>host.isConnected&&epoch===token;
 host.replaceChildren();const status=el('p','Chargement des dépenses…');status.setAttribute('role','status');host.append(status);
 if(!ready)return;const identity=user;
 if(!identity){status.textContent='Connecte-toi pour consulter les dépenses familiales.';const a=el('a','Se connecter');a.href='connexion.html';host.append(a);return}
 try{
 if(!await checkMembership(identity))throw Error('Accès familial requis');
 const [names,snap]=await Promise.all([readFamilyNames(identity),getDocsFromServer(ref)]);if(!current())return;
 status.textContent='';status.hidden=true;
 const rows=snap.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>b.date.localeCompare(a.date));
 const controls=el('section'), filters=el('div');filters.className='expense-filters';
 const years=[...new Set([today().slice(0,4),year,...rows.map(x=>x.date.slice(0,4))])].sort().reverse();
 const ys=select(years.map(x=>[x,x]),year),cs=select([['','Toutes les catégories'],...cats.map(x=>[x,x])],category);
 ys.setAttribute('aria-label','Année');cs.setAttribute('aria-label','Catégorie');
 const total=el('div'),annual=el('p'),filtered=el('p'),list=el('div'),breakdown=el('details'),breakdownBody=el('div');total.className='expense-total';annual.className='expense-annual';filtered.className='expense-filtered';
 total.append(annual,filtered);breakdown.append(el('summary','Détail par catégorie'),breakdownBody);
 const add=btn('+ Ajouter une dépense',()=>edit());add.className='expense-add';
 filters.append(ys,cs);controls.append(filters,total,add,breakdown);host.append(controls,list);
 let busy=false;
 function edit(row){
 if(busy||!current()||activeEditor?.open)return;
 const dialog=el('dialog'),title=el('h2',row?'Modifier la dépense':'Ajouter une dépense'),form=el('form');dialog.className='portal-message-box expense-dialog';dialog.setAttribute('aria-label',title.textContent);form.className='expense-form';form.noValidate=true;
 const label=field(form,'Nature de la dépense',el('input'));label.maxLength=200;label.value=row?.label||'';label.required=true;
 const cat=field(form,'Catégorie',select([['','Choisir…'],...cats.map(x=>[x,x])],row?.category||''));cat.required=true;
 const amount=field(form,'Montant (€)',el('input'));amount.type='text';amount.inputMode='decimal';amount.value=row?String(row.amountCents/100).replace('.',','):'';amount.required=true;amount.placeholder='0,00';
 const date=field(form,'Date',el('input'));date.type='date';date.required=true;date.max=today();date.value=row?.date||today();
 const payer=field(form,'Payé par',el('input'));payer.required=true;payer.maxLength=120;payer.value=row?.payer||names[identity.uid]||'';
 const error=el('p');error.className='expense-error';error.setAttribute('role','alert');error.hidden=true;
 const actions=el('div');actions.className='portal-message-actions';const save=el('button','Enregistrer');save.type='submit';save.className='portal-message-primary';const cancel=btn('Annuler',()=>dialog.close());actions.append(cancel,save);form.append(error,actions);dialog.append(title,form);document.body.append(dialog);activeEditor=dialog;
 const previous=document.activeElement,fields={label,category:cat,amount,date,payer},target=row?doc(ref,row.id):doc(ref);let saving=false,attempted=false;
 dialog.addEventListener('close',()=>{dialog.remove();if(activeEditor===dialog)activeEditor=null;if(previous?.isConnected)previous.focus()},{once:true});
 dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
 function fail(text,field){error.textContent=text;error.hidden=false;if(field)fields[field]?.focus()}
 function lock(value){saving=value;for(const e of [...Object.values(fields),save,cancel])e.disabled=value;save.textContent=value?'Enregistrement…':'Enregistrer'}
 form.onsubmit=async e=>{
  e.preventDefault();if(saving||!current())return;error.hidden=true;
  const result=validateExpense({label:label.value,category:cat.value,amount:amount.value,date:date.value,payer:payer.value},today());
  if(result.error){fail(result.error,result.field);return}
  lock(true);busy=true;
  try{
   if(!await checkMembership(identity)||!current())throw Error('session');
   if(row){await updateDoc(target,{...result.data,updatedAt:serverTimestamp()})}
   else {
    // Reuse the same ID after an uncertain network response; never create a second expense.
    if(attempted){const old=await getDocFromServer(target);if(!current())throw Error('session');if(old.exists()){
      const d=old.data();if(d.ownerUid!==identity.uid||Object.keys(result.data).some(k=>d[k]!==result.data[k]))throw Error('already-saved');
    }else await setDoc(target,{...result.data,ownerUid:identity.uid,createdAt:serverTimestamp(),updatedAt:serverTimestamp()})}
    else {attempted=true;await setDoc(target,{...result.data,ownerUid:identity.uid,createdAt:serverTimestamp(),updatedAt:serverTimestamp()})}
   }
   if(!current())return;year=result.data.date.slice(0,4);category='';dialog.close();await mount();if(user===identity&&host.isConnected)await window.portalNotice(row?'La dépense a été modifiée.':'La dépense est enregistrée.');
  }catch(err){
   if(current()&&dialog.open){lock(false);fail(err.message==='already-saved'?'Une dépense a déjà été enregistrée. Ferme cette fenêtre et consulte le registre avant toute nouvelle saisie.':'Enregistrement non confirmé. Vérifie ta connexion et réessaie.')}
  }finally{busy=false}
 };
 dialog.showModal();label.focus();
 }
 async function remove(row){
 if(busy||!current())return;busy=true;
 try{if(!await window.portalConfirm('Supprimer cette dépense ? Cette action est définitive.')||!current())return;
 if(!await checkMembership(identity)||!current())return;await deleteDoc(doc(ref,row.id));if(!current())return;await mount();if(user===identity&&host.isConnected)await window.portalNotice('La dépense a été supprimée.')
 }catch{if(current())await window.portalNotice('Suppression non confirmée. Vérifie ta connexion puis consulte à nouveau le registre.')}finally{busy=false}
 }
 function draw(){
  year=ys.value;category=cs.value;const data=expenseSummary(rows,year,category);
  annual.replaceChildren(el('span','Total '+year),el('strong',money(data.annualTotal)));
  filtered.hidden=!category;filtered.textContent=category?category+' : '+money(data.filteredTotal):'';
  breakdownBody.replaceChildren();for(const x of data.byCategory){const line=el('div');line.className='expense-line';line.append(el('span',x.name),el('strong',money(x.cents)));breakdownBody.append(line)}
  if(!data.byCategory.length)breakdownBody.append(el('p','Aucune dépense cette année.'));
  list.replaceChildren();if(!data.shown.length)list.append(el('p','Aucune dépense pour cette sélection.'));
  for(const x of data.shown){const card=el('section'),line=el('div');line.className='expense-line';line.append(el('strong',x.label),el('strong',money(x.amountCents)));card.append(line,el('p',x.category+' · '+x.date.split('-').reverse().join('/')+' · Payé par '+x.payer));
   if(x.ownerUid===identity.uid){const actions=el('div');actions.className='expense-row-actions';actions.append(btn('Modifier',()=>edit(x)),btn('Supprimer',()=>remove(x)));card.append(actions)}list.append(card)}
 }
 ys.onchange=cs.onchange=draw;draw();
 }catch{if(current()){status.hidden=false;status.textContent='Dépenses indisponibles. Vérifie ta connexion.';host.append(btn('Réessayer',mount))}}
}
observeIdentity(u=>{closeEditor();user=u;ready=true;year=today().slice(0,4);category='';mount()});window.addEventListener('family-expenses-open',mount);
