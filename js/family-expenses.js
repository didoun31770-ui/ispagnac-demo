import {app} from './firebase-config.js';
import {observeIdentity} from './firebase-auth.js';
import {checkMembership} from './firebase-members.js';
import {readFamilyNames} from './firebase-family-profiles.js';
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,setDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import {months,categoryKey,expenseCategories,validateExpense,expenseSummary} from './family-expenses-core.mjs?v=2';
import {createReceiptApi,prepareReceipt} from './family-receipts-api.mjs?v=1';
const ref=collection(getFirestore(app),'familyExpenses');
const money=n=>(n/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const today=()=>new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let user=null,ready=false,epoch=0,year=today().slice(0,4),category='',month='',view='expenses',activeEditor=null,receiptAbort=null,receiptPreview=null;
function el(tag,t){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n}
function btn(t,fn){const b=el('button',t);b.type='button';b.onclick=fn;return b}
function select(values,selected){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=selected;return s}
function field(form,title,input){const l=el('label',title);l.append(input);form.append(l);return input}
function closeEditor(){if(activeEditor?.open)activeEditor.close();activeEditor=null}
async function mount(){
 receiptAbort?.abort();receiptAbort=new AbortController();if(receiptPreview?.open)receiptPreview.close();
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
 let receipts=[],receiptReady=false;
 const receiptApi=createReceiptApi({user:identity,signal:receiptAbort.signal,current});
 const cats=expenseCategories(rows);category=cats.find(x=>categoryKey(x)===categoryKey(category))||'';
 const controls=el('section'), filters=el('div');filters.className='expense-filters';
 const years=[...new Set([today().slice(0,4),year,...rows.map(x=>x.date.slice(0,4))])].sort().reverse();
 const ys=select(years.map(x=>[x,x]),year),cs=select([['','Toutes les catégories'],...cats.map(x=>[x,x])],category);
 ys.setAttribute('aria-label','Année');cs.setAttribute('aria-label','Catégorie');
 const total=el('div'),annual=el('p'),filtered=el('p'),list=el('div'),dashboard=el('div'),tabs=el('div'),resultHead=el('div');total.className='expense-total';annual.className='expense-annual';filtered.className='expense-filtered';filtered.setAttribute('aria-live','polite');dashboard.className='expense-dashboard';tabs.className='expense-tabs';resultHead.className='expense-result-head';
 const expenseTab=btn('Dépenses',()=>changeView('expenses')),balanceTab=btn('Bilan',()=>changeView('balance'));tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Afficher les dépenses ou le bilan');tabs.append(expenseTab,balanceTab);
 const ms=select([['','Tous les mois'],...months.map((m,i)=>[String(i+1).padStart(2,'0'),m])],month);ms.setAttribute('aria-label','Mois');
 const clear=btn('Toutes les dépenses',()=>{cs.value='';ms.value='';draw()});clear.className='expense-clear';
 total.append(annual,filtered);
 const add=btn('+ Ajouter une dépense',()=>edit());add.className='expense-add';
 filters.append(ys,cs,ms);controls.append(tabs,filters,total,add);host.append(controls,dashboard,resultHead,list);
 function changeView(next){view=next;draw()}
 function bar(label,cents,denominator,highest,selected,onClick,index,showPercent=false){
  const button=btn('',onClick);button.className='expense-bar';button.setAttribute('aria-pressed',String(selected));button.setAttribute('aria-label',label+' : '+money(cents));
  const line=el('span'),track=el('span'),fill=el('span'),amount=el('strong',money(cents));line.className='expense-bar-label';track.className='expense-bar-track';fill.className='expense-bar-fill';fill.style.width=(highest?Math.max(0,Math.min(100,cents/highest*100)):0)+'%';fill.dataset.tone=String(index%6);track.append(fill);line.append(el('span',label),amount);
  button.append(line,track);if(showPercent&&denominator){const pct=el('small',(cents/denominator*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %');button.append(pct)}return button
 }
 function dashboardDraw(data){
  dashboard.hidden=view!=='balance';dashboard.replaceChildren();if(dashboard.hidden)return;
  if(!data.annualTotal){const empty=el('section');empty.append(el('p','Aucune dépense enregistrée cette année.'));dashboard.append(empty);return}
  const catPanel=el('section'),monthPanel=el('section');catPanel.className='expense-chart';monthPanel.className='expense-chart expense-month-chart';catPanel.append(el('h3','Ventilation par catégorie'),el('p',month?months[Number(month)-1]+' '+year:year));monthPanel.append(el('h3','Dépenses par mois'),el('p',category||'Toutes les catégories'));
  const maxCat=Math.max(0,...data.byCategory.map(x=>x.cents)),maxMonth=Math.max(0,...data.byMonth.map(x=>x.cents));
  for(const x of data.byCategory)catPanel.append(bar(x.name,x.cents,data.categoryTotal,maxCat,category===x.name,()=>{cs.value=category===x.name?'':x.name;draw();showResults()},cats.indexOf(x.name),true));
  if(!data.byCategory.length)catPanel.append(el('p','Aucune dépense pour ce mois.'));
  const monthGrid=el('div');monthGrid.className='expense-month-grid';for(const x of data.byMonth){const b=bar(x.name,x.cents,data.monthTotal,maxMonth,month===x.key,()=>{ms.value=month===x.key?'':x.key;draw();showResults()},0);monthGrid.append(b)}monthPanel.append(monthGrid);
  if(!data.monthTotal)monthPanel.append(el('p','Aucune dépense pour cette catégorie.'));
  // Only actual expense totals are plotted; no synthetic values.
  dashboard.append(catPanel,monthPanel)
 }
 function showResults(){resultHead.tabIndex=-1;resultHead.focus({preventScroll:true});resultHead.scrollIntoView({block:'start'})}
 let busy=false;
 function receiptPicker(form){
  const block=el('fieldset');block.className='expense-receipt-picker';block.append(el('legend','Justificatifs (facultatifs)'),el('p','Partagés avec les membres autorisés. Photos optimisées ; PDF de 5 Mo maximum. Vérifie que le texte reste lisible.'));
  const files=[],inputs=[],fileList=el('div'),choices=el('div');choices.className='expense-receipt-choices';
  function paint(){fileList.replaceChildren();for(const f of files){const line=el('div');line.className='expense-line';line.append(el('span',f.name),btn('Retirer',()=>{files.splice(files.indexOf(f),1);paint()}));fileList.append(line)}}
  const addInput=(label,accept,capture)=>{const i=el('input');i.type='file';i.accept=accept;i.multiple=!capture;if(capture)i.setAttribute('capture','environment');i.hidden=true;inputs.push(i);const b=btn(label,()=>i.click());i.onchange=()=>{for(const f of i.files||[]){if(files.length>=10)break;files.push(f)}i.value='';paint()};choices.append(b,i)};
  addInput('Prendre une photo','image/jpeg,image/png,image/webp',true);addInput('Choisir des photos','image/jpeg,image/png,image/webp',false);addInput('Importer un PDF','application/pdf,.pdf',false);
  block.append(choices,fileList);form.append(block);return {files,block};
 }
 async function uploadReceipts(id,files,notice){
  let count=0,duplicate=0;const failures=[];for(const f of files){if(!current())break;try{notice.textContent='Préparation du justificatif '+(count+duplicate+failures.length+1)+' / '+files.length+'…';const prepared=await prepareReceipt(f);if(!current())break;notice.textContent='Transfert et vérification du justificatif '+(count+duplicate+failures.length+1)+' / '+files.length+'…';const x=await receiptApi.upload(id,prepared);if(x.duplicate)duplicate++;else count++}catch(e){if(!current())break;failures.push(f.name+': '+e.message)}}
  return {count,duplicate,failures};
 }
 async function readReceipt(r,download=false){
  if(busy||!current())return;busy=true;
  try{
   const blob=await receiptApi.read(r);if(!current())return;const url=URL.createObjectURL(blob);
   if(download||r.mime==='application/pdf'){const link=el('a');link.href=url;link.download=r.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return}
   const dlg=el('dialog'),title=el('h2','Justificatif'),img=el('img');dlg.className='portal-message-box receipt-preview';img.src=url;img.alt=r.name;dlg.append(title,img,btn('Fermer',()=>dlg.close()));document.body.append(dlg);receiptPreview=dlg;dlg.addEventListener('close',()=>{URL.revokeObjectURL(url);dlg.remove();if(receiptPreview===dlg)receiptPreview=null},{once:true});dlg.showModal();
  }catch(e){if(current())await window.portalNotice(e.message||'Justificatif indisponible.')}finally{busy=false}
 }
 async function deleteReceipt(r){
  if(busy||!current())return;busy=true;
  try{if(!await window.portalConfirm('Supprimer ce justificatif ?')||!current())return;await receiptApi.remove(r);if(current()){await mount();await window.portalNotice('Justificatif supprimé.')}}catch(e){if(current())await window.portalNotice(e.message||'Suppression non confirmée.')}finally{busy=false}
 }
 function receiptRows(parent,items){
  for(const r of items){const line=el('div');line.className='expense-receipt-line';line.append(el('span',r.name+(r.deleting?' · Suppression à reprendre':!r.complete?' · Envoi à reprendre':'')));
   if(r.complete&&!r.deleting){if(r.mime!=='application/pdf')line.append(btn('Aperçu',()=>readReceipt(r)));line.append(btn('Télécharger',()=>readReceipt(r,true)))}
   if(r.mine)line.append(btn('Supprimer',()=>deleteReceipt(r)));parent.append(line)
  }
 }
 function edit(row){
 if(busy||!current()||activeEditor?.open)return;
 const dialog=el('dialog'),title=el('h2',row?'Modifier la dépense':'Ajouter une dépense'),form=el('form');dialog.className='portal-message-box expense-dialog';dialog.setAttribute('aria-label',title.textContent);form.className='expense-form';form.noValidate=true;
 const label=field(form,'Nature de la dépense',el('input'));label.maxLength=200;label.value=row?.label||'';label.required=true;
 const cat=field(form,'Catégorie',select([['','Choisir…'],...cats.map(x=>[x,x]),['__new_category__','+ Ajouter une catégorie']],cats.find(x=>categoryKey(x)===categoryKey(row?.category))||''));cat.required=true;
 const custom=field(form,'Nom de la nouvelle catégorie',el('input'));custom.maxLength=60;custom.placeholder='Ex. Jardin';custom.closest('label').hidden=true;cat.onchange=()=>{const adding=cat.value==='__new_category__';custom.closest('label').hidden=!adding;custom.required=adding;if(adding)custom.focus()};
 const amount=field(form,'Montant (€)',el('input'));amount.type='text';amount.inputMode='decimal';amount.value=row?String(row.amountCents/100).replace('.',','):'';amount.required=true;amount.placeholder='0,00';
 const date=field(form,'Date',el('input'));date.type='date';date.required=true;date.max=today();date.value=row?.date||today();
 const payer=field(form,'Payé par',el('input'));payer.required=true;payer.maxLength=120;payer.value=row?.payer||names[identity.uid]||'';
 const picker=receiptReady?receiptPicker(form):null;
 const error=el('p');error.className='expense-error';error.setAttribute('role','status');error.setAttribute('aria-live','polite');error.hidden=true;
 const actions=el('div');actions.className='portal-message-actions';const save=el('button','Enregistrer');save.type='submit';save.className='portal-message-primary';const cancel=btn('Annuler',()=>dialog.close());actions.append(cancel,save);form.append(error,actions);dialog.append(title,form);document.body.append(dialog);activeEditor=dialog;
 const previous=document.activeElement,fields={label,category:cat,custom,amount,date,payer},target=row?doc(ref,row.id):doc(ref);let saving=false,attempted=false;
 dialog.addEventListener('close',()=>{dialog.remove();if(activeEditor===dialog)activeEditor=null;if(previous?.isConnected)previous.focus()},{once:true});
 dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
 function fail(text,field){error.dataset.state='error';error.textContent=text;error.hidden=false;if(field)fields[field]?.focus()}
 function lock(value){saving=value;for(const e of [...Object.values(fields),save,cancel])e.disabled=value;if(picker)for(const e of picker.block.querySelectorAll('button,input'))e.disabled=value;save.textContent=value?'Enregistrement…':'Enregistrer'}
 form.onsubmit=async e=>{
  e.preventDefault();if(saving||!current())return;error.hidden=true;
  const result=validateExpense({label:label.value,category:cat.value==='__new_category__'?custom.value:cat.value,amount:amount.value,date:date.value,payer:payer.value},today(),cats);
  if(result.error){fail(result.error,result.field==='category'&&cat.value==='__new_category__'?'custom':result.field);return}
  lock(true);busy=true;error.dataset.state='working';error.textContent='Enregistrement de la dépense…';error.hidden=false;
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
   if(!current())return;let transfer=null;
   if(picker?.files.length){error.hidden=false;transfer=await uploadReceipts(target.id,picker.files,error);if(!current())return;}
   year=result.data.date.slice(0,4);category='';month='';dialog.close();await mount();
   if(user===identity&&host.isConnected){let message=row?'La dépense a été modifiée.':'La dépense est enregistrée.';if(transfer){message+=' '+transfer.count+' justificatif(s) ajouté(s), '+transfer.duplicate+' déjà présent(s).';if(transfer.failures.length)message+=' '+transfer.failures.length+' non envoyé(s) : '+transfer.failures.join(' ; ')+' Réessaie depuis Modifier.'}await window.portalNotice(message,{state:transfer?.failures.length?'warning':'success'})}
  }catch(err){
   if(current()&&dialog.open){lock(false);fail(err.message==='already-saved'?'Une dépense a déjà été enregistrée. Ferme cette fenêtre et consulte le registre avant toute nouvelle saisie.':err.code==='permission-denied'&&cat.value==='__new_category__'?'Cette nouvelle catégorie ne peut pas encore être enregistrée. Choisis une catégorie existante ou attends l’activation des règles.':'Enregistrement non confirmé. Vérifie ta connexion et réessaie.')}
  }finally{busy=false}
 };
 dialog.showModal();label.focus();
 }
 async function remove(row){
 if(busy||!current())return;busy=true;
 try{if(!await window.portalConfirm('Supprimer cette dépense ? Cette action est définitive. Les justificatifs éventuels resteront accessibles dans les justificatifs archivés.')||!current())return;
 if(!await checkMembership(identity)||!current())return;await deleteDoc(doc(ref,row.id));if(!current())return;await mount();if(user===identity&&host.isConnected)await window.portalNotice('La dépense a été supprimée.')
 }catch{if(current())await window.portalNotice('Suppression non confirmée. Vérifie ta connexion puis consulte à nouveau le registre.')}finally{busy=false}
 }
 function draw(){
  year=ys.value;category=cs.value;month=ms.value;const data=expenseSummary(rows,year,category,month);
  expenseTab.setAttribute('aria-pressed',String(view==='expenses'));balanceTab.setAttribute('aria-pressed',String(view==='balance'));
  annual.replaceChildren(el('span','Total '+year),el('strong',money(data.annualTotal)));
  const scope=[category,month?months[Number(month)-1]:''].filter(Boolean).join(' · ');
  filtered.hidden=!scope;filtered.textContent=scope?scope+' : '+money(data.filteredTotal):'';
  add.hidden=view==='balance';dashboardDraw(data);resultHead.replaceChildren(el('h3',(scope||'Toutes les dépenses')+' · '+data.shown.length));if(scope)resultHead.append(clear);if(view==='balance'&&scope){const back=btn('Retour aux graphiques',()=>{dashboard.scrollIntoView({block:'start'});dashboard.querySelector('button')?.focus({preventScroll:true})});back.className='expense-clear';resultHead.append(back)}
  list.replaceChildren();if(!data.shown.length)list.append(el('p','Aucune dépense pour cette sélection.'));
  for(const x of data.shown){const card=el('section'),line=el('div');line.className='expense-line';line.append(el('strong',x.label),el('strong',money(x.amountCents)));card.append(line,el('p',x.category+' · '+x.date.split('-').reverse().join('/')+' · Payé par '+x.payer));
   if(receiptReady){const items=receipts.filter(r=>r.expense===x.id);if(items.length){const docs=el('details');docs.append(el('summary',items.length+' justificatif(s)'));receiptRows(docs,items);card.append(docs)}}
   if(x.ownerUid===identity.uid){const actions=el('div');actions.className='expense-row-actions';actions.append(btn('Modifier',()=>edit(x)),btn('Supprimer',()=>remove(x)));card.append(actions)}list.append(card)}
  if(receiptReady){const archived=receipts.filter(r=>!rows.some(x=>x.id===r.expense));if(archived.length){const section=el('section'),details=el('details');details.append(el('summary','Justificatifs archivés · '+archived.length));for(const r of archived){details.append(el('p',r.year+' · '+r.expenseLabel));receiptRows(details,[r])}section.append(details);list.append(section)}}
 }
 ys.onchange=cs.onchange=ms.onchange=draw;draw();
 receiptApi.list().then(items=>{if(!current())return;receipts=items;receiptReady=true;draw()}).catch(()=>{/* old Worker or unavailable storage: keep expense register functional */});
 }catch{if(current()){status.hidden=false;status.textContent='Dépenses indisponibles. Vérifie ta connexion.';host.append(btn('Réessayer',mount))}}
}
observeIdentity(u=>{closeEditor();user=u;ready=true;year=today().slice(0,4);category='';month='';view='expenses';mount()});window.addEventListener('family-expenses-open',mount);
