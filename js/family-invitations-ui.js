import {invitationUrl,pendingInvitation,forgetInvitation} from "./family-invitations-core.mjs?v=1";
import {invitations} from "./firebase-invitations.js?v=1";
const el=id=>document.getElementById(id);
export function initInvitationUI({refresh,checkMember,registerEmail,verifyEmail,mailDialog}){
 let storage;try{storage=window.localStorage;const old=window.sessionStorage.getItem("ispagnac.pending-invitation");if(old&&!storage.getItem("ispagnac.pending-invitation"))storage.setItem("ispagnac.pending-invitation",old);window.sessionStorage.removeItem("ispagnac.pending-invitation")}catch{try{storage=window.sessionStorage}catch{}}
 let token=pendingInvitation(location,history,storage),user=null,allowed=false,revision=0,busy=false,kind=null;
 const dialog=el("invitationDialog");
 const active=item=>!item.revoked&&(item.kind==="group"||item.uses===0);
 const current=(rev,type)=>rev===revision&&kind===type&&dialog.open&&allowed;
 function closeDialog(){kind=null;if(dialog.open)dialog.close();el("invitationList").replaceChildren();message("");}
 el("inviteClose").onclick=()=>{if(!busy)closeDialog()};
 dialog.addEventListener("cancel",e=>{e.preventDefault();if(!busy)closeDialog()});
 const message=text=>{el("invitationMessage").textContent=text};
 let mode="choice";
 const guide=document.createElement("dialog");guide.setAttribute("aria-label","Inscription familiale");
 document.body.append(guide);
 const button=(label,action)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;return b};
 function renderGuide(){
  if(!token||allowed){if(guide.open)guide.close();return}
  if(user?.emailVerified){if(guide.open)guide.close();return}
  guide.replaceChildren();
  const h=document.createElement("h2"),p=document.createElement("p");
  h.textContent=user?"Vérifie ta boîte mail !":"Bienvenue à Ispagnac !";
  p.textContent=user?"Clique sur le lien reçu, y compris dans les courriers indésirables. Reviens ensuite ici : ton invitation est conservée.":"Choisis comment rejoindre notre espace familial.";
  guide.append(h,p);
  if(user){guide.append(button("J’ai validé mon adresse",()=>{guide.close();el("verified").click()}),button("Renvoyer le lien",()=>{guide.close();el("verify").click()}))}
  else{guide.append(button("Continuer avec Google",()=>{guide.close();el("google").click()}),button("Créer mon compte avec mon e-mail",()=>{mode="register";guide.close();joinState();el("email").focus()}),button("J’ai déjà créé mon compte",()=>{mode="login";guide.close();joinState();el("email").focus()}))}
  guide.append(button("Reprendre plus tard",()=>guide.close()));
  if(!guide.open)guide.showModal();
 }
 function joinState(){
  el("invitationJoin").hidden=!token;
  el("register").hidden=!token||!!user||mode!=="register";
  el("emailButton").hidden=!!token&&mode==="register";
  el("resetGuest").hidden=!!token&&mode==="register";
  el("password").autocomplete=token&&mode==="register"?"new-password":"current-password";
  el("account").hidden=!!token&&!allowed||!user;
  el("register").disabled=busy||!token||!!user;
  el("acceptInvitation").hidden=!token||!user?.emailVerified||allowed;
  el("acceptInvitation").disabled=busy;
  el("forgetInvitation").disabled=busy;
  el("invitationHint").textContent=allowed?"Ce compte est déjà membre de la famille. Tu peux ignorer le lien ou changer de compte.":!user?"Connecte-toi avec Google ou crée ton compte avec ton adresse e-mail.":user.emailVerified?"Tu vas rejoindre la famille avec "+user.email+".":"Vérifie ton adresse e-mail puis reviens ici pour rejoindre la famille.";
 }
 function forget(){token=null;forgetInvitation(storage);joinState();}
 el("forgetInvitation").onclick=forget;
 async function renderList(rev=revision,type=kind){
  const all=await invitations.list(user);if(!current(rev,type))return null;
  const list=all.filter(item=>type==="manage"||item.kind===type);
  const container=el("invitationList");container.replaceChildren();
  const history=document.createElement("details");history.className="invite-history";const summary=document.createElement("summary");summary.textContent="Invitations utilisées ou désactivées";history.append(summary);
  let inactiveCount=0;
  for(const item of list){
   const row=document.createElement("div");row.className="invite-row";
   const name=document.createElement("strong");name.textContent=item.kind==="group"?"Invitation collective":"Invitation individuelle";
   const detail=document.createElement("p");const exhausted=item.kind==="individual"&&item.uses>0;
   detail.textContent=(item.revoked?"Désactivée":exhausted?"Utilisée":"Active")+" · "+item.uses+" inscription"+(item.uses>1?"s":"");
   row.append(name,detail);
   const reference=document.createElement("p");reference.className="invite-reference";
   const stamp=item.createdAt?.toMillis?.();const date=Number.isFinite(stamp)?new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short"}).format(new Date(stamp)):"Date inconnue";
   reference.textContent=date+" · Lien se terminant par "+item.id.slice(-8);row.append(reference);
   if(active(item)&&type==="manage"){
    const revoke=document.createElement("button");revoke.type="button";revoke.className="invite-disable";revoke.textContent="Désactiver ce lien";
    revoke.onclick=()=>{if(current(rev,type)&&confirm("Désactiver ce lien d’invitation ? Les membres déjà inscrits conserveront leur accès."))perform(async()=>{await invitations.revoke(user,item.id);if(!current(rev,type))return;await renderList(rev,type);if(current(rev,type))message("Lien désactivé.")})};row.append(revoke);
   }else if(active(item)){
    const link=invitationUrl(item.id,location.href);
    const input=document.createElement("input");input.type="text";input.readOnly=true;input.value=link;input.setAttribute("aria-label","Lien d’invitation");input.onclick=()=>input.select();
    const actions=document.createElement("div");actions.className="invite-actions";
    const copy=document.createElement("button");copy.type="button";copy.textContent="Copier";
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(link);if(current(rev,type))message("Lien copié.")}catch{if(current(rev,type)){input.focus();input.select();message("Copie le lien sélectionné.")}}};
    const whatsapp=document.createElement("a");whatsapp.textContent="Partager sur WhatsApp";whatsapp.href="https://wa.me/?text="+encodeURIComponent("Rejoins notre espace familial Ispagnac : "+link);whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";
    actions.append(copy,whatsapp);row.append(input,actions);
   }
   if(active(item))container.append(row);else if(type==="manage"){history.append(row);inactiveCount++;}
  }
  if(!list.some(active)){const p=document.createElement("p");p.textContent="Aucune invitation active.";container.append(p);}
  if(inactiveCount)container.append(history);
  return list;
 }
 function controls(){for(const id of ["inviteGroup","inviteSingle","inviteManageLinks","inviteNew","inviteClose"])el(id).disabled=busy;joinState();}
 async function perform(action){
  if(busy)return;const rev=revision,type=kind;busy=true;controls();
  try{await action()}catch(e){if(current(rev,type))message(e.code==="permission-denied"?"Action refusée. Vérifie ton accès ou attends 10 secondes entre deux invitations.":"Action impossible. Réessaie plus tard.")}finally{busy=false;controls();}
 }
 async function issueLink(rev,type){
  if(!current(rev,type)||!["group","individual"].includes(type))return;
  await invitations.issue(user,type);if(!current(rev,type))return;
  await renderList(rev,type);if(current(rev,type))message("Invitation créée. Tu peux la partager.");
 }
 for(const [id,type] of [["inviteGroup","group"],["inviteSingle","individual"]])el(id).onclick=()=>{
  if(busy||!allowed||!user||dialog.open)return;
  kind=type;const rev=revision;el("inviteNew").hidden=false;el("invitationTitle").textContent=type==="group"?"Invitation collective":"Invitation individuelle";
  el("invitationExplanation").textContent=type==="group"?"Ce lien peut être partagé avec plusieurs personnes, par exemple dans le groupe WhatsApp familial. Toute personne qui le reçoit peut s’inscrire tant qu’il reste actif.":"Ce lien permet à une seule personne de rejoindre la famille. Après son utilisation, il ne fonctionne plus.";
  el("invitationList").replaceChildren();message("Chargement…");dialog.showModal();
  return perform(async()=>{const list=await renderList(rev,type);if(!current(rev,type)||!list)return;message("");if(!list.some(active))await issueLink(rev,type);});
 };
 el("inviteManageLinks").onclick=()=>{
  if(busy||!allowed||!user||dialog.open)return;
  kind="manage";const rev=revision;el("inviteNew").hidden=true;el("invitationTitle").textContent="Désactiver un lien d’invitation";
  el("invitationExplanation").textContent="Retrouve les liens que tu as créés, du plus récent au plus ancien. Désactiver un lien empêche de nouvelles inscriptions, sans retirer les accès déjà accordés.";
  el("invitationList").replaceChildren();message("Chargement…");dialog.showModal();
  return perform(async()=>{await renderList(rev,"manage");if(current(rev,"manage"))message("")});
 };
 el("inviteNew").onclick=()=>{const rev=revision,type=kind;return perform(()=>issueLink(rev,type))};
 el("acceptInvitation").onclick=async()=>{
  if(busy||!token||!user?.emailVerified||allowed)return;
  busy=true;controls();const identity=user,secret=token;let failed=false;
  try{
   await invitations.accept(identity,secret);
   forget();await refresh();
  }catch{
   // A previous attempt may have committed even if the network response was lost.
   try{if(await checkMember(identity)){forget();await refresh();return}}catch{}
   failed=true;
  }finally{busy=false;controls();if(failed&&token===secret&&user?.uid===identity.uid)el("invitationHint").textContent="Impossible de rejoindre la famille. Le lien peut être invalide, déjà utilisé, révoqué ou le service indisponible. Réessaie ou demande un nouveau lien.";}
 };
 return {
  async identity(identity,isMember=false){
   const rev=++revision;user=identity;allowed=isMember;el("invitationManage").hidden=true;closeDialog();joinState();
   if(!allowed){if(token&&!busy)renderGuide();return;}
   if(guide.open)guide.close();
   if(await invitations.available(identity)&&rev===revision){el("invitationManage").hidden=false;controls()}
  },
  async register(email,password){
   if(!token||user)throw new Error("Invitation requise");
   if(password.length<6){const e=new Error("Mot de passe trop court");e.code="auth/weak-password";throw e}
   await registerEmail(email,password);
   try{await verifyEmail();mailDialog("E-mail de vérification envoyé","Clique sur le lien reçu puis reviens sur cette page et sélectionne « J’ai vérifié mon adresse ».")}
   catch{mailDialog("Compte créé","Envoie le lien de vérification avec le bouton prévu à cet effet.")}
  },
  controls,
  pending:()=>!!token,
  guide:renderGuide
 };
}
