/* Signalements : dialogue local, réutilise le moteur photo du portail. */
let activeIssueDialog=null;
function closeIssueDialog(){
 const a=activeIssueDialog;if(!a)return;activeIssueDialog=null;
 if(a.dialog.open)a.dialog.close();a.dialog.remove();
}
function openIssueDialog({host,isCurrent,prepare,store,discard,persist,completed}){
 closeIssueDialog();
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const btn=(text,handler,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=handler;return b};
 const field=(text,node)=>{const label=el('label',text);label.append(node);return label};
 const dialog=el('dialog',undefined,'portal-message-box issue-dialog'),title=el('h2','Signaler une anomalie'),content=el('div',undefined,'issue-dialog-fields'),actions=el('div',undefined,'portal-message-actions');
 dialog.setAttribute('aria-label','Signaler une anomalie');dialog.tabIndex=-1;
 const loc=el('input');loc.placeholder='Ex. Salle de bain';loc.maxLength=200;loc.required=true;
 const desc=el('textarea');desc.placeholder='Décris ce qui ne fonctionne pas…';desc.rows=4;desc.maxLength=4000;desc.required=true;
 const file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';file.hidden=true;
 const photoLabel=el('p','Aucune photo ajoutée','issue-photo-label');
 const choose=btn('Ajouter une photo',()=>file.click(),'primary'),remove=btn('Retirer la photo',()=>{file.value='';photoLabel.textContent='Aucune photo ajoutée';choose.textContent='Ajouter une photo';remove.hidden=true;},'issue-secondary');
 remove.hidden=true;
 const hint=el('small','Photo facultative. JPEG, PNG ou WebP, 25 Mo et 64 mégapixels maximum. Une copie optimisée sera conservée sur cet appareil, sans modifier l’original.','issue-dialog-hint');
 const error=el('p','','issue-dialog-error');error.setAttribute('role','alert');
 const progress=el('p','','issue-dialog-progress');progress.setAttribute('role','status');progress.setAttribute('aria-live','polite');progress.hidden=true;
 const state={dialog,busy:false};activeIssueDialog=state;
 const current=()=>activeIssueDialog===state&&dialog.isConnected&&isCurrent();
 file.onchange=()=>{const f=file.files?.[0];photoLabel.textContent=f?f.name:'Aucune photo ajoutée';choose.textContent=f?'Changer la photo':'Ajouter une photo';remove.hidden=!f;error.textContent='';};
 const cancel=btn('Annuler',closeIssueDialog,'issue-secondary');
 const saveButton=btn('Enregistrer le signalement',async()=>{
  if(state.busy||!current())return;error.textContent='';
  const location=loc.value.trim(),description=desc.value.trim(),f=file.files?.[0];
  if(!location){error.textContent='Veuillez renseigner l’emplacement.';loc.focus();return;}
  if(!description){error.textContent='Veuillez décrire l’anomalie.';desc.focus();return;}
  state.busy=true;for(const c of [loc,desc,choose,remove,saveButton,cancel])c.disabled=true;
  let photo='',saved=false;
  try{
   progress.hidden=false;progress.setAttribute("data-state","working");progress.textContent=f?'Préparation de la photo…':'Enregistrement du signalement…';
   if(f){const copy=await prepare(f);if(!current())return;progress.textContent='Enregistrement de la photo sur cet appareil…';photo=await store(copy);}
   if(!current())return;
   persist({loc:location,desc:description,photo});saved=true;
   closeIssueDialog();completed();
  }catch(e){if(current())error.textContent=(e?.message||'Enregistrement impossible.')+' Tu peux corriger le problème ou retirer la photo puis réessayer.';}
  finally{
   if(photo&&!saved){try{await discard(photo);}catch{if(current())error.textContent+=' Le nettoyage du fichier a échoué.';}}
   state.busy=false;if(current()){progress.hidden=true;for(const c of [loc,desc,choose,remove,saveButton,cancel])c.disabled=false;}
  }
 },'portal-message-primary');
 content.append(field('Emplacement (obligatoire)',loc),field('Description (obligatoire)',desc),choose,file,photoLabel,remove,hint,error,progress);
 actions.append(saveButton,cancel);dialog.append(title,content,actions);
 dialog.addEventListener('cancel',e=>{if(state.busy)e.preventDefault();});
 dialog.addEventListener('close',()=>{if(activeIssueDialog===state)activeIssueDialog=null;dialog.remove();},{once:true});
 host.append(dialog);
 try{dialog.showModal();loc.focus();}catch(e){closeIssueDialog();portalNotice('Impossible d’ouvrir le formulaire. Réessaie.');}
}
