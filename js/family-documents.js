import {observeIdentity} from './firebase-auth.js';
import {createDocumentApi,prepareDocument,categories,validYear,validTitle} from './family-documents-api.mjs?v=1';
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const btn=(t,f,cls)=>{const b=el('button',t,cls);b.type='button';b.onclick=f;return b};
let user=null,session=null,yearFilter='',categoryFilter='',query='';
function cleanup(){if(session){session.dispose();session=null}}
function sizeText(n){return n>=1000000?(n/1000000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Mo':Math.ceil(n/1000)+' Ko'}
function mount(){
 cleanup();const host=document.getElementById('familyDocuments');if(!host)return;host.replaceChildren();
 const identity=user;if(!identity){const p=el('p','Connecte-toi pour accéder aux documents de la maison.'),a=el('a','Se connecter');a.href='connexion.html';host.append(p,a);return}
 const abort=new AbortController(),urls=new Set();let observer,disposed=false,activeDialog=null,busy=false;
 const current=()=>!disposed&&host.isConnected&&user===identity;
 const revoke=url=>{if(urls.delete(url))URL.revokeObjectURL(url)};
 const makeUrl=blob=>{const url=URL.createObjectURL(blob);urls.add(url);return url};
 const dispose=()=>{if(disposed)return;disposed=true;abort.abort();observer?.disconnect();if(activeDialog?.open)activeDialog.close();activeDialog?.remove();for(const url of [...urls])revoke(url)};
 session={dispose};observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});observer.observe(document.body,{childList:true,subtree:true});
 const api=createDocumentApi({user:identity,signal:abort.signal,current});
 function dialog(title,cls=''){if(activeDialog?.open)return null;const d=el('dialog',undefined,'portal-message-box family-document-dialog '+cls);d.setAttribute('aria-label',title);d.append(el('h2',title));host.append(d);activeDialog=d;d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>{if(activeDialog===d)activeDialog=null;d.remove()},{once:true});return d}
 const status=el('p','Chargement des documents…');status.setAttribute('role','status');host.append(status);
 api.list().then(rows=>{if(!current())return;host.replaceChildren();
  const toolbar=el('div',undefined,'family-document-toolbar'),filters=el('div',undefined,'family-document-filters'),year=el('select'),category=el('select'),search=el('input');search.type='search';search.placeholder='Rechercher un document';search.value=query;search.setAttribute('aria-label','Rechercher un document');
  function option(select,value,label){const o=el('option',label);o.value=value;select.append(o)}
  option(year,'','Toutes les années');for(const y of [...new Set(rows.map(r=>r.year))].sort((a,b)=>b.localeCompare(a)))option(year,y,y);year.value=yearFilter;if(year.value!==yearFilter)yearFilter='';
  option(category,'','Toutes les catégories');for(const [key,label] of Object.entries(categories))option(category,key,label);category.value=categoryFilter;
  year.setAttribute('aria-label','Année');category.setAttribute('aria-label','Nature du document');filters.append(year,category);toolbar.append(btn('+ Ajouter un document',compose,'primary'),filters,search);host.append(toolbar);
  const list=el('div',undefined,'family-document-list');host.append(list);
  function paint(){
   list.replaceChildren();let lastYear=null,lastCategory=null;const normalize=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('fr');
   const visible=rows.filter(r=>(!yearFilter||r.year===yearFilter)&&(!categoryFilter||r.category===categoryFilter)&&normalize(r.title+' '+r.name).includes(normalize(query))).sort((a,b)=>b.year.localeCompare(a.year)||categories[a.category].localeCompare(categories[b.category],'fr')||a.title.localeCompare(b.title,'fr'));
   if(!visible.length)list.append(el('p',rows.length?'Aucun document correspondant à ces filtres.':'Aucun document enregistré.'));
   for(const r of visible){
    if(r.year!==lastYear){list.append(el('h3',r.year,'family-document-year'));lastYear=r.year;lastCategory=null}
    if(r.category!==lastCategory){list.append(el('h4',categories[r.category]));lastCategory=r.category}
    const card=el('section',undefined,'family-document-card'),info=el('div');info.append(el('b',r.title),el('small',(r.mime==='application/pdf'?'PDF':'Photo')+' · '+sizeText(r.size)+(r.mine?' · Mon dépôt':'')));card.append(info);
    const controls=el('div',undefined,'family-document-actions');
    if(r.complete&&!r.deleting){if(r.mime!=='application/pdf')controls.append(btn('Aperçu',()=>preview(r)));controls.append(btn('Télécharger',()=>download(r)))}
    else card.append(el('small',r.deleting?'Suppression à terminer':'Transfert à terminer. Tu peux reprendre avec le même fichier ou retirer la réservation.'));
    if(r.mine)controls.append(btn(r.deleting?'Terminer la suppression':'Retirer',()=>remove(r)));card.append(controls);list.append(card)
   }
  }
  year.onchange=()=>{yearFilter=year.value;paint()};category.onchange=()=>{categoryFilter=category.value;paint()};search.oninput=()=>{query=search.value;paint()};paint();
 }).catch(()=>{if(current()){status.textContent='Le stockage documentaire familial n’est pas encore accessible.';host.append(btn('Réessayer',mount))}});
 function compose(){
  if(!current()||busy)return;const d=dialog('Ajouter un document','contribution-dialog document-compose');if(!d)return;
  const title=el('input'),year=el('input'),category=el('select'),camera=el('input'),gallery=el('input'),pdf=el('input'),info=el('p',undefined,'contribution-status'),files=el('div',undefined,'contribution-file-list');let selected=null,prepared=null,preparedFile=null,localUrl=null;
  title.maxLength=120;title.placeholder='Ex. Notice du chauffe-eau';year.type='number';year.min='1800';year.max=String(new Date().getFullYear()+1);year.value=yearFilter||String(new Date().getFullYear());
  for(const [key,label] of Object.entries(categories)){const o=el('option',label);o.value=key;category.append(o)}if(categoryFilter)category.value=categoryFilter;
  function label(t,n){const l=el('label',t);l.append(n);return l}
  function status(text,state=''){info.textContent=text;info.setAttribute('data-state',state)}
  function resetPreview(){if(localUrl){revoke(localUrl);localUrl=null}files.replaceChildren()}
  d.addEventListener('close',resetPreview,{once:true});
  for(const input of [camera,gallery,pdf]){input.type='file';input.hidden=true}
  camera.accept=gallery.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';camera.setAttribute('capture','environment');pdf.accept='application/pdf,.pdf';
  const take=btn('Prendre une photo',()=>camera.click()),choose=btn('Choisir une photo',()=>gallery.click()),choosePdf=btn('Choisir un PDF',()=>pdf.click()),clear=btn('Retirer',()=>{selected=prepared=preparedFile=null;resetPreview();status('')});
  for(const input of [camera,gallery,pdf])input.onchange=()=>{
   const f=input.files?.[0];input.value='';if(!f||busy||!current()||!d.open)return;
   resetPreview();selected=f;prepared=preparedFile=null;status('');
   const card=el('div',undefined,'contribution-file'),meta=el('div',undefined,'document-file-meta');
   if(/^image\/(?:jpeg|png|webp)$/.test(f.type)||/\.(?:jpe?g|png|webp)$/i.test(f.name)){const img=el('img');img.alt='';localUrl=makeUrl(f);img.src=localUrl;img.onerror=()=>{img.hidden=true};card.append(img)}
   else card.append(el('b',f.type==='application/pdf'||/\.pdf$/i.test(f.name)?'PDF':'Fichier','document-file-badge'));
   meta.append(el('span',f.name),el('small',sizeText(f.size)));card.append(meta,clear);files.append(card);
   if(!title.value.trim())title.value=f.name.replace(/\.[^.]+$/,'').replace(/[\/\\\p{Cc}\p{Cf}]/gu,' ').trim().slice(0,120)
  };
  const cancel=btn('Annuler',()=>d.close()),send=btn('Enregistrer',async()=>{
   if(busy||!current())return;const meta={title:title.value.trim(),year:year.value,category:category.value};if(!validTitle(meta.title)){status('Renseigne un titre valide (120 caractères maximum, sans barre oblique).','error');title.focus();return}if(!validYear(meta.year)){status('Renseigne une année valide.','error');year.focus();return}if(!Object.hasOwn(categories,meta.category)){status('Choisis la nature du document.','error');category.focus();return}if(!selected){status('Choisis un PDF ou une photo.','error');return}
   const controls=[title,year,category,take,choose,choosePdf,clear,cancel,send];busy=true;for(const c of controls)c.disabled=true;status('Préparation du fichier…','working');
   try{if(preparedFile!==selected){prepared=await prepareDocument(selected);preparedFile=selected}if(!current())return;status('Transfert et vérification sur Drive…','working');const result=await api.upload(meta,prepared);if(!current())return;yearFilter=meta.year;categoryFilter=meta.category;query='';d.close();mount();window.portalNotice?.(result.duplicate?'Ce fichier est déjà présent dans ce classement.':'Document enregistré et vérifié.',{state:'success'})}
   catch(e){if(current()){status(e.message+' Tu peux corriger le fichier ou réessayer.','error');for(const c of controls)c.disabled=false}}
   finally{busy=false}
  },'portal-message-primary');
  info.setAttribute('role','status');info.setAttribute('aria-live','polite');
  const body=el('div',undefined,'contribution-body'),classify=el('div',undefined,'document-classification'),attachment=el('section',undefined,'contribution-photos'),heading=el('div',undefined,'contribution-photo-heading'),pick=el('div',undefined,'document-source-grid'),footer=el('div',undefined,'contribution-footer'),actions=el('div',undefined,'portal-message-actions');
  classify.append(label('Année du document',year),label('Nature du document',category));heading.append(el('b','Document à déposer'),el('small','1 fichier'));pick.append(take,choose,choosePdf);attachment.append(heading,pick,camera,gallery,pdf,files,el('small','PDF : 5 Mo maximum. Photos : optimisation automatique, source de 25 Mo maximum.','contribution-photo-help'));
  body.append(label('Titre',title),classify,attachment);actions.append(send,cancel);footer.append(info,actions);d.append(body,footer);d.showModal();title.focus()
 }
 async function preview(r){if(busy||!current())return;const d=dialog('Aperçu du document');if(!d)return;const img=el('img',undefined,'family-document-preview'),status=el('p','Chargement…');img.hidden=true;img.alt=r.title;let url=null;d.append(img,status,btn('Fermer',()=>d.close()));d.addEventListener('close',()=>{if(url)revoke(url)},{once:true});d.showModal();try{const blob=await api.read(r);if(!current()||!d.open)return;url=makeUrl(blob);img.src=url;img.hidden=false;status.textContent=''}catch{if(current()&&d.open)status.textContent='Aperçu indisponible.'}}
 async function download(r){if(busy||!current())return;busy=true;try{const blob=await api.read(r);if(!current())return;const url=makeUrl(blob),a=el('a');a.href=url;a.download=r.name;a.click();setTimeout(()=>revoke(url),60000)}catch{if(current())window.portalNotice?.('Téléchargement impossible. Réessaie.')}finally{busy=false}}
 async function remove(r){if(busy||!current()||!await window.portalConfirm('Retirer définitivement ce document de l’espace familial ?')||!current()||busy)return;busy=true;try{await api.remove(r);if(current())mount()}catch{if(current())window.portalNotice?.('Suppression non confirmée. Réessaie.')}finally{busy=false}}
}
observeIdentity(u=>{user=u;yearFilter=categoryFilter=query='';mount()});
window.addEventListener('family-documents-open',mount);
window.addEventListener('pagehide',cleanup);
window.addEventListener('pageshow',e=>{if(e.persisted)mount()});
