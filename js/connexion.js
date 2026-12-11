const el=id=>document.getElementById(id);
const status=message=>{el("status").textContent=message};
try {
 const {connectGoogle,connectEmail,disconnect,observeIdentity,verifyEmail,refreshIdentity}=await import("./firebase-auth.js");
 let busy=false, identityRevision=0;
 const run=async action=>{if(busy)return;busy=true;el("google").disabled=true;el("emailButton").disabled=true;try{await action()}catch(e){status("Connexion impossible : "+(e.code||"erreur technique"))}finally{busy=false;el("google").disabled=false;el("emailButton").disabled=false;el("password").value=""}};
 const showIdentity=async user=>{const revision=++identityRevision;el("profileLink").hidden=true;el("login").hidden=!!user;el("logout").hidden=!user;el("verify").hidden=el("verified").hidden=!user||user.emailVerified;status(user?"Identité authentifiée : "+(user.email||user.uid)+" — habilitation familiale non vérifiée.":"Non connecté.");el("google").disabled=false;el("emailButton").disabled=false;if(user){try{const {checkMembership}=await import("./firebase-members.js");const allowed=await checkMembership(user);if(revision===identityRevision){el("profileLink").hidden=!allowed;status(allowed?"Membre familial habilité. Calendrier familial accessible.":"Identité authentifiée, habilitation absente ou e-mail non vérifié.");if(allowed){try{const {readFamilyProfiles,palette}=await import("./firebase-family-profiles.js");const data=await readFamilyProfiles(user);if(revision!==identityRevision)return;const own=data.profiles.find(p=>p.uid===user.uid);if(!own?.firstName||!Object.hasOwn(palette,own.color)){status("Bienvenue ! Personnalise ton profil familial pour commencer.");el("profileLink").querySelector("a").textContent="Créer mon profil familial";}else{el("profileLink").querySelector("a").textContent="Modifier mon profil familial";status("Bonjour "+own.firstName+" !");}}catch{if(revision===identityRevision)status("Calendrier technique accessible. Profil familial pas encore disponible.");}}}}catch{if(revision===identityRevision)status("Identité authentifiée. Vérification familiale indisponible.")}}};
 observeIdentity(showIdentity);
 el("verify").onclick=()=>run(async()=>{await verifyEmail();status("E-mail de vérification envoyé. Consultez votre boîte mail.");});
 el("verified").onclick=()=>run(async()=>showIdentity(await refreshIdentity()));
 el("google").addEventListener("click",()=>run(connectGoogle));
 el("emailForm").addEventListener("submit",e=>{e.preventDefault();run(()=>connectEmail(el("email").value.trim(),el("password").value))});
 el("logout").addEventListener("click",()=>run(disconnect));
}catch{status("Firebase indisponible. Le portail local reste accessible.")}
