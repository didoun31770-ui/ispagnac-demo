const el=id=>document.getElementById(id);
const status=message=>{el("status").textContent=message};
try {
 const {connectGoogle,connectEmail,disconnect,observeIdentity}=await import("./firebase-auth.js");
 let busy=false;
 const run=async action=>{if(busy)return;busy=true;el("google").disabled=true;el("emailButton").disabled=true;try{await action()}catch(e){status("Connexion impossible : "+(e.code||"erreur technique"))}finally{busy=false;el("google").disabled=false;el("emailButton").disabled=false;el("password").value=""}};
 observeIdentity(user=>{el("login").hidden=!!user;el("logout").hidden=!user;status(user?"Identité authentifiée : "+(user.email||user.uid)+" — habilitation familiale non vérifiée.":"Non connecté.");el("google").disabled=false;el("emailButton").disabled=false},()=>status("Authentification indisponible."));
 el("google").addEventListener("click",()=>run(connectGoogle));
 el("emailForm").addEventListener("submit",e=>{e.preventDefault();run(()=>connectEmail(el("email").value.trim(),el("password").value))});
 el("logout").addEventListener("click",()=>run(disconnect));
}catch{status("Firebase indisponible. Le portail local reste accessible.")}
