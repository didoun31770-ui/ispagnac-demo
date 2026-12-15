import { observeIdentity } from "./firebase-auth.js?v=1256";
const ORIGIN="https://ispagnac.latelierdescuriosites.fr";
const HOST="https://atc-documents.wispy-dust-cc1c.workers.dev";
const start=document.getElementById("start"),probe=document.getElementById("probe"),folder=document.getElementById("folder");
const identity=document.getElementById("identity"),status=document.getElementById("status");
const pilot=document.getElementById("pilot"),fileInput=document.getElementById("pilot-file"),pilotStatus=document.getElementById("pilot-status");
let user=null,revision=0,busy=false;
const validFile=f=>f && f.size>=5 && f.size<=5000000 && /\.pdf$/i.test(f.name);
const showPilot=m=>{pilotStatus.textContent=m;};
const update=()=>{
 start.disabled=probe.disabled=folder.disabled=fileInput.disabled=busy||!user||location.origin!==ORIGIN;
 pilot.disabled=fileInput.disabled||!validFile(fileInput.files[0]);
};
const show=m=>{status.textContent=m;};
function validateAuthorization(raw){
 if(typeof raw!=="string"||raw.length>8192)throw Error("URL");
 const u=new URL(raw);
 const p=u.searchParams;
 if(u.origin!=="https://accounts.google.com"||u.pathname!=="/o/oauth2/v2/auth"||u.username||u.password||u.hash||
 p.get("redirect_uri")!==HOST+"/oauth/callback"||p.get("response_type")!=="code"||
 p.get("scope")!=="https://www.googleapis.com/auth/drive.file"||p.get("code_challenge_method")!=="S256"||
 !/^[a-f0-9]{64}$/.test(p.get("state")||"")||! /^[A-Za-z0-9_-]{43}$/.test(p.get("code_challenge")||"")||
 !p.get("client_id")||p.get("access_type")!=="offline")throw Error("URL");
 for(const k of ["redirect_uri","response_type","scope","code_challenge_method","state","code_challenge","client_id","access_type"])if(p.getAll(k).length!==1)throw Error("URL");
 return u.href;
}
async function request(action){
 if(busy||!user||location.origin!==ORIGIN)return;
 const current=user,rev=revision;busy=true;update();show(action==="folder"?"Création ou vérification du dossier en cours…":"Vérification en cours…");
 try{
 const token=await current.getIdToken(true);
 if(rev!==revision)return;
 const res=await fetch(HOST+"/oauth/"+action,{method:"POST",headers:{Authorization:"Bearer "+token},credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(60000)});
 if(rev!==revision)return;
 if(res.status===403){show("HTTP 403 — Accès propriétaire refusé.");return;}
 if(res.status===404){show("HTTP 404 — Extension OAuth pas encore déployée.");return;}
 if(res.status===409){show(action!=="start"?"HTTP 409 — Autorisation Google non établie.":"HTTP 409 — Autorisation déjà en cours. Attends son expiration avant un nouvel essai.");return;}
 if(!res.ok){
  let detail="";
  if((action==="probe"||action==="folder")&&res.status===503){
   const labels={"credential-read":"Lecture du raccordement","credential-decrypt":"Déchiffrement du raccordement","refresh-token":"Renouvellement Google","account-check":"Vérification du compte Google","folder-check":"Vérification du dossier Drive","folder-reserve":"Réservation du dossier","folder-create":"Création du dossier Drive"};
   const d=await res.json().catch(()=>null);
   if(d&&Object.hasOwn(labels,d.stage))detail=" Étape : "+labels[d.stage]+(Number.isInteger(d.upstreamStatus)&&d.upstreamStatus>=300&&d.upstreamStatus<=599?" (Google HTTP "+d.upstreamStatus+").":".");
  }
  show("HTTP "+res.status+" — Raccordement indisponible."+detail+(action==="folder"?" Aucun document familial modifié. Tu peux réessayer la même action sans créer de doublon.":" Aucun document modifié."));return;
 }
 const data=await res.json();
 if(rev!==revision)return;
 if(action==="start"){
 const url=validateAuthorization(data.authorizationUrl);
 show("Redirection vers Google…");
 location.assign(url);
 }else if(data.authorized===true&&data.folderVerified===true){
 show(action==="folder"?"HTTP 200 — DOSSIER PRÊT\nATC Documents – Ispagnac : dossier privé vérifié.":"HTTP 200 — RACCORDEMENT VALIDÉ\nCompte Google et dossier privé vérifiés.");
 }else{show("Réponse inattendue. Raccordement non validé.");}
 }catch{if(rev===revision)show(action==="folder"?"Opération interrompue ou passerelle indisponible. Le dossier peut avoir été créé ; réessaie la même action.":"Opération interrompue ou passerelle indisponible. Aucun document modifié.");}
 finally{busy=false;update();}
}
async function transferPilot(){
 const file=fileInput.files[0];
 if(busy||!user||location.origin!==ORIGIN||!validFile(file))return;
 const current=user,rev=revision;busy=true;update();showPilot("Transfert et contrôle de l’intégrité en cours…");
 try{
 const token=await current.getIdToken(true);
 if(rev!==revision)return;
 const res=await fetch(HOST+"/oauth/pilot",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/pdf"},body:file,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(120000)});
 if(rev!==revision)return;
 if(res.status===403){showPilot("HTTP 403 — Accès propriétaire ou dossier privé refusé.");return;}
 if(res.status===404){showPilot("HTTP 404 — Transfert pilote pas encore déployé.");return;}
 if(res.status===409){showPilot("HTTP 409 — Document différent déjà réservé, dossier non prêt ou vérification refusée. Aucun écrasement effectué.");return;}
 if(res.status===413||res.status===415){showPilot("HTTP "+res.status+" — PDF refusé (format ou taille).");return;}
 if(!res.ok){showPilot("HTTP "+res.status+" — Résultat non confirmé. Le fichier peut avoir été déposé ; réessaie uniquement avec le même PDF.");return;}
 const data=await res.json();
 if(rev!==revision)return;
 if(data.uploaded===true&&data.verified===true&&data.bytes===file.size){
  showPilot("HTTP 200 — DOCUMENT TRANSFÉRÉ ET VÉRIFIÉ. "+data.bytes+" octets identiques après relecture depuis Google Drive.");
 }else showPilot("Réponse inattendue : transfert non confirmé.");
 }catch{if(rev===revision)showPilot("Résultat non confirmé. Réessaie uniquement avec le même PDF.");}
 finally{busy=false;update();}
}
if(location.origin!==ORIGIN){identity.textContent="Origine incorrecte : utilise le domaine officiel Ispagnac.";}
else{
 observeIdentity(value=>{user=value;revision++;fileInput.value="";showPilot("Aucun document sélectionné.");identity.textContent=user?"Session Ispagnac détectée. Droits propriétaire à vérifier côté serveur.":"Aucune session Ispagnac. Connecte-toi puis reviens ici.";show("En attente.");update();});
 start.addEventListener("click",()=>request("start"));
 probe.addEventListener("click",()=>request("probe"));
 folder.addEventListener("click",()=>request("folder"));
 fileInput.addEventListener("change",()=>{showPilot(validFile(fileInput.files[0])?"PDF sélectionné. Prêt à transférer.":"Choisis un PDF de 5 Mo maximum.");update();});
 pilot.addEventListener("click",transferPilot);
}

