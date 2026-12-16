import {invitationUrl,pendingInvitation,forgetInvitation} from "./family-invitations-core.mjs?v=1";
import {invitations} from "./firebase-invitations.js?v=1";
const el=id=>document.getElementById(id);
export function initInvitationUI({refresh,checkMember,registerEmail,verifyEmail,mailDialog}){
 let storage;try{storage=window.sessionStorage}catch{}
 let token=pendingInvitation(location,history,storage),user=null,allowed=false,revision=0,busy=false;
 const message=text=>{el("invitationMessage").textContent=text};
 function joinState(){
  el("invitationJoin").hidden=!token;
  el("register").hidden=!token||!!user;
  el("register").disabled=busy||!token||!!user;
  el("acceptInvitation").hidden=!token||!user?.emailVerified||allowed;
  el("acceptInvitation").disabled=busy;
  el("forgetInvitation").disabled=busy;
  el("invitationHint").textContent=allowed?"Ce compte est déjà membre de la famille. Tu peux ignorer le lien ou changer de compte.":!user?"Connecte-toi avec Google ou crée ton compte avec ton adresse e-mail.":user.emailVerified?"Tu vas rejoindre la famille avec "+user.email+".":"Vérifie ton adresse e-mail puis reviens ici pour rejoindre la famille.";
 }
 function forget(){token=null;forgetInvitation(storage);joinState();}
 el("forgetInvitation").onclick=forget;
 async function renderList(rev=revision){
  const list=await invitations.list(user);if(rev!==revision)return;
  const container=el("invitationList");container.replaceChildren();
  for(const item of list){
   const row=document.createElement("div");row.className="invite-row";
   const name=document.createElement("strong");name.textContent=item.kind==="group"?"Invitation groupée":"Invitation individuelle";
   const detail=document.createElement("p");const exhausted=item.kind==="individual"&&item.uses>0;
   detail.textContent=(item.revoked?"Révoquée":exhausted?"Utilisée":"Active")+" · "+item.uses+" inscription"+(item.uses>1?"s":"");
   row.append(name,detail);
   if(!item.revoked&&!exhausted){
    const link=invitationUrl(item.id,location.href);
    const input=document.createElement("input");input.type="text";input.readOnly=true;input.value=link;input.setAttribute("aria-label","Lien d’invitation");input.onclick=()=>input.select();
    const actions=document.createElement("div");actions.className="invite-actions";
    const copy=document.createElement("button");copy.type="button";copy.textContent="Copier";
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(link);message("Lien copié.")}catch{input.focus();input.select();message("Copie le lien sélectionné.")}};
    const whatsapp=document.createElement("a");whatsapp.textContent="Partager sur WhatsApp";whatsapp.href="https://wa.me/?text="+encodeURIComponent("Rejoins notre espace familial Ispagnac : "+link);whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";
    const revoke=document.createElement("button");revoke.type="button";revoke.className="secondary";revoke.textContent="Révoquer";
    revoke.onclick=()=>{if(confirm("Désactiver ce lien ? Les membres déjà inscrits conserveront leur accès."))perform(async()=>{await invitations.revoke(user,item.id);await renderList(rev);message("Invitation révoquée.")})};
    actions.append(copy,revoke,whatsapp);row.append(input,actions);
   }
   container.append(row);
  }
  if(!list.length){const p=document.createElement("p");p.textContent="Aucune invitation créée.";container.append(p);}
 }
 function controls(){for(const id of ["inviteGroup","inviteSingle"])el(id).disabled=busy;joinState();}
 async function perform(action){
  if(busy)return;busy=true;controls();
  try{await action()}catch(e){message(e.code==="permission-denied"?"Action refusée. Vérifie ton accès ou attends 10 secondes entre deux invitations.":"Action impossible. Réessaie plus tard.")}finally{busy=false;controls();}
 }
 for(const [id,kind] of [["inviteGroup","group"],["inviteSingle","individual"]])el(id).onclick=()=>perform(async()=>{
  const rev=revision;await invitations.issue(user,kind);if(rev!==revision)return;await renderList(rev);message("Invitation créée. Tu peux la partager.");
 });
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
   const rev=++revision;user=identity;allowed=isMember;el("invitationManage").hidden=true;el("invitationList").replaceChildren();message("");joinState();
   if(!allowed)return;
   if(await invitations.available(identity)&&rev===revision){el("invitationManage").hidden=false;try{await renderList(rev)}catch{if(rev===revision)message("Impossible de charger tes invitations.")}}
  },
  async register(email,password){
   if(!token||user)throw new Error("Invitation requise");
   if(password.length<6){const e=new Error("Mot de passe trop court");e.code="auth/weak-password";throw e}
   await registerEmail(email,password);
   try{await verifyEmail();mailDialog("E-mail de vérification envoyé","Clique sur le lien reçu puis reviens sur cette page et sélectionne « J’ai vérifié mon adresse ».")}
   catch{mailDialog("Compte créé","Envoie le lien de vérification avec le bouton prévu à cet effet.")}
  },
  controls
 };
}
