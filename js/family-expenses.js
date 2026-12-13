import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {readFamilyNames} from './firebase-family-profiles.js';
import {getFirestore,collection,doc,getDocsFromServer,addDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
const ref=collection(getFirestore(app),'familyExpenses');
const cats=['Electricité','Eau','Chauffage','Assurance','Impôts et taxes','Entretien','Réparation','Équipement','Autre'];
const money=n=>(n/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const today=()=>new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let user=null,ready=false,epoch=0,year=today().slice(0,4),category='';
function el(tag,t){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n}
function btn(t,fn){const b=el('button',t);b.type='button';b.onclick=fn;return b}
function select(values,selected){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=selected;return s}
function field(form,title,input){const l=el('label',title);l.append(input);form.append(l);return input}
async function mount(){
 const host=document.getElementById('familyExpenses'),token=++epoch;if(!host)return;
 const current=()=>host.isConnected&&epoch===token;
 host.replaceChildren();const status=el('p','Chargement des dépenses…');status.setAttribute('role','status');host.append(status);
 if(!ready)return;const identity=user;
 if(!identity){status.textContent='Connectez-vous pour consulter les dépenses familiales.';const a=el('a','Se connecter');a.href='connexion.html';host.append(a);return}
 try{
 if(!await checkMembership(identity))throw Error('Accès familial requis');
 const [names,snap]=await Promise.all([readFamilyNames(identity),getDocsFromServer(ref)]);if(!current())return;
 status.textContent='';const intro=el('section');intro.append(el('h3','Une maison que nous partageons'),el('p','Mieux connaître les dépenses liées à notre maison, c’est aussi mieux comprendre les efforts de chacun pour la faire vivre et contribuer collectivement à son entretien.'));host.append(intro);
 const rows=snap.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>b.date.localeCompare(a.date));
 const controls=el('section'), filters=el('div');filters.className='expense-filters';
 const years=[...new Set([today().slice(0,4),year,...rows.map(x=>x.date.slice(0,4))])].sort().reverse();
 const ys=select(years.map(x=>[x,x]),year),cs=select([['','Toutes les catégories'],...cats.map(x=>[x,x])],category);
 ys.setAttribute('aria-label','Année');cs.setAttribute('aria-label','Catégorie');
 const total=el('h3'),list=el('div'),editor=el('div');filters.append(ys,cs);controls.append(total,filters,btn('+ Ajouter une dépense',()=>edit()),editor);host.append(controls,list);
 let busy=false;
 async function action(fn){if(busy||!current())return;busy=true;status.textContent='Enregistrement…';try{await fn();if(current())await mount()}catch(e){if(current())status.textContent='Opération non confirmée : '+e.message}finally{busy=false}}
 function edit(row){editor.replaceChildren();const form=el('form');form.className='expense-form';
 const label=field(form,'Nature de la dépense',el('input'));label.required=true;label.maxLength=200;label.value=row?.label||'';
 const cat=field(form,'Catégorie',select(cats.map(x=>[x,x]),row?.category||cats[0]));
 const amount=field(form,'Montant (€)',el('input'));amount.type='number';amount.min='0.01';amount.max='1000000';amount.step='0.01';amount.required=true;amount.value=row?String(row.amountCents/100):'';
 const date=field(form,'Date',el('input'));date.type='date';date.required=true;date.max=today();date.value=row?.date||today();
 const payer=field(form,'Payé par',el('input'));payer.required=true;payer.maxLength=120;payer.value=row?.payer||names[identity.uid]||'';
 const save=el('button','Enregistrer');save.type='submit';form.append(save,btn('Annuler',()=>editor.replaceChildren()));editor.append(form);
 form.onsubmit=e=>{e.preventDefault();const cents=Math.round(Number(amount.value)*100);if(!label.value.trim()||!payer.value.trim()||!Number.isSafeInteger(cents)||cents<1||cents>100000000)return;
 const data={label:label.value.trim(),category:cat.value,amountCents:cents,date:date.value,payer:payer.value.trim(),updatedAt:serverTimestamp()};
 action(()=>row?updateDoc(doc(ref,row.id),data):addDoc(ref,{...data,ownerUid:identity.uid,createdAt:serverTimestamp()}));};label.focus();
 }
 function draw(){year=ys.value;category=cs.value;const annual=rows.filter(x=>x.date.startsWith(year+'-'));total.textContent='Total '+year+' : '+money(annual.reduce((s,x)=>s+x.amountCents,0));list.replaceChildren();const shown=annual.filter(x=>!category||x.category===category);if(!shown.length)list.append(el('p','Aucune dépense pour cette sélection.'));for(const x of shown){const card=el('section'),line=el('div');line.className='expense-line';line.append(el('strong',x.label),el('strong',money(x.amountCents)));card.append(line,el('p',x.category+' · '+x.date.split('-').reverse().join('/')+' · '+x.payer));if(x.ownerUid===identity.uid){card.append(btn('Modifier',()=>edit(x)),btn('Supprimer',async()=>{if(await window.portalConfirm('Supprimer cette dépense ?'))action(()=>deleteDoc(doc(ref,x.id)))}))}list.append(card)}}
 ys.onchange=cs.onchange=draw;draw();
 }catch(e){if(current()){status.textContent='Dépenses indisponibles : '+e.message;host.append(btn('Réessayer',mount))}}
}
observeIdentity(u=>{user=u;ready=true;mount()});window.addEventListener('family-expenses-open',mount);
