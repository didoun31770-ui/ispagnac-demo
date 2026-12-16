import {observeIdentity} from "./firebase-auth.js";
import {palette,readFamilyProfiles,saveFamilyProfile} from "./firebase-family-profiles.js";
const $=id=>document.getElementById(id);
const labels={red:"Rouge",blue:"Bleu",green:"Vert",orange:"Orange",purple:"Violet",pink:"Rose",teal:"Turquoise",brown:"Brun",slate:"Ardoise",olive:"Olive",navy:"Marine",berry:"Framboise"};
let user=null,chosen="",busy=false,revision=0;
const savedDialog=$("profileSaved"),requiredDialog=$("profileRequired");
let requiredField=null;
function explainRequired(message,field){requiredField=field;$("profileRequiredMessage").textContent=message;if(!requiredDialog.open)requiredDialog.showModal();}
$("profileRequiredOk").onclick=()=>requiredDialog.close();
requiredDialog.addEventListener("close",()=>{const field=requiredField;requiredField=null;if(field==="name")$("name").focus();else if(field==="color")Array.from($("palette").children).find(b=>!b.disabled)?.focus();});
savedDialog.addEventListener("cancel",e=>e.preventDefault());
function saveMessage(message){$("saveMessage").textContent=message;$("saveMessage").hidden=!message}
function render(data){
 const own=data.profiles.find(p=>p.uid===user.uid);
 $("name").value=own?.firstName||"";
 chosen=own?.color||"";
 $("palette").replaceChildren();
 for(const [color,hex] of Object.entries(palette)){
  const owner=data.colors.find(c=>c.color===color)?.ownerUid;
  const taken=!!owner&&owner!==user.uid;
  const b=document.createElement("button");b.type="button";b.className="color-option";b.disabled=taken;b.dataset.color=color;
  b.setAttribute("aria-label",labels[color]+(taken?" — indisponible":" — disponible"));
  const dot=document.createElement("span");dot.className="swatch";dot.style.backgroundColor=hex;dot.textContent=taken?"×":"";
  const label=document.createElement("span");label.textContent=taken?(data.profiles.find(p=>p.uid===owner)?.firstName||"Indisponible"):labels[color];
  b.append(dot,label);b.onclick=()=>{chosen=color;sync()};$("palette").append(b);
 }
 sync();
}
function sync(){for(const b of $("palette").children)b.setAttribute("aria-pressed",String(b.dataset.color===chosen));$("save").disabled=busy;$("save").textContent=busy?"Enregistrement…":"Enregistrer mon profil";$("name").disabled=busy;$("colorFieldset").disabled=busy;}
$("name").addEventListener("input",sync);
observeIdentity(async identity=>{
 const rev=++revision;if(savedDialog.open)savedDialog.close();requiredField=null;if(requiredDialog.open)requiredDialog.close();saveMessage("");user=identity;$("profile").hidden=true;$("login").hidden=!!identity;
 if(!identity){$("status").textContent="Connecte-toi pour personnaliser ton profil.";return}
 try{const data=await readFamilyProfiles(identity);if(rev!==revision)return;render(data);$("profile").hidden=false;$("status").textContent=""}
 catch{if(rev===revision)$("status").textContent="Profil indisponible. Vérifie ton accès familial ou réessaie plus tard."}
});
$("profile").addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!user)return;
 if(!$("name").value.trim()){explainRequired("Veuillez renseigner votre prénom.","name");return}
 if(!Object.hasOwn(palette,chosen)){explainRequired("Veuillez choisir une couleur.","color");return}
 busy=true;saveMessage("");sync();const rev=revision,identity=user,name=$("name").value.trim(),color=chosen;
 try{await saveFamilyProfile(identity,name,color);if(rev===revision){$("status").textContent="Ton profil est enregistré !";if(!savedDialog.open)savedDialog.showModal();}}
 catch(e){if(rev!==revision)return;try{const data=await readFamilyProfiles(identity);if(rev!==revision)return;render(data);$("name").value=name}catch{}const message=e.message==="Cette couleur est déjà choisie"?"Cette couleur vient d’être choisie. Sélectionne une autre couleur.":"Enregistrement impossible. Réessaie.";$("status").textContent=message;saveMessage(message)}
 finally{busy=false;sync()}
});