import { observeIdentity } from "./firebase-auth.js?v=1256";
const button=document.getElementById("test"), status=document.getElementById("status");
const origin="https://ispagnac.latelierdescuriosites.fr";
const endpoint="https://atc-documents.wispy-dust-cc1c.workers.dev/v1/session";
let user=null, revision=0, busy=false;
const show=m=>{status.textContent=m;};
const update=()=>{button.disabled=busy||!user||location.origin!==origin;};
if(location.origin!==origin){show("Origine incorrecte. Ouvre cette page depuis le domaine Ispagnac officiel.");}
else{
 observeIdentity(value=>{user=value;revision++;show(user?"Session Ispagnac détectée. Lance le test.":"Aucune session Ispagnac. Connecte-toi via Mon compte familial, puis reviens ici.");update();});
 button.addEventListener("click",async()=>{
 if(busy||!user)return;
 const current=user, rev=revision;busy=true;update();show("Vérification en cours…");
 let stage="session";
 try{
 const token=await current.getIdToken(true);
 if(rev!==revision)return;
 stage="cloudflare";
 const res=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+token},credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(20000)});
 const data=await res.json();
 if(rev!==revision)return;
 if(res.status===200&&data.authorized===true){show("HTTP 200 — ACCÈS AUTORISÉ\nSession Firebase reconnue par Cloudflare.\nDroits familiaux validés par la passerelle.\nAucun accès Drive activé.");}
 else{show("HTTP "+res.status+" — ACCÈS NON AUTORISÉ\n"+(res.status===401?"Session refusée.":res.status===403?"Droits familiaux refusés.":"Passerelle indisponible."));}
 }catch{if(rev===revision)show(stage==="session"?"Session Firebase indisponible.":"Échec de communication avec Cloudflare.");}
 finally{busy=false;update();}
 });
}
