/* Sélection PC par glisser-déposer ; les gestionnaires onchange existants restent maîtres du traitement. */
(()=>{"use strict";
const processed=new WeakSet();
function enhance(input){
 if(processed.has(input)||input.hasAttribute("capture")||input.closest(".family-album-message")||input.disabled)return;
 processed.add(input);
 const zone=document.createElement("div");zone.className="atc-photo-drop";
 const multiple=input.multiple;
 zone.textContent=multiple?"Sur PC : glisser-déposer des fichiers ici, ou utiliser le bouton de sélection.":"Sur PC : glisser-déposer un fichier ici, ou utiliser le bouton de sélection.";
 zone.tabIndex=0;zone.setAttribute("role","button");zone.setAttribute("aria-label","Choisir un fichier ou déposer des fichiers depuis le PC");
 zone.addEventListener("click",()=>input.click());
 zone.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();input.click()}});
 for(const type of ["dragenter","dragover"])zone.addEventListener(type,e=>{e.preventDefault();e.stopPropagation();zone.classList.add("dragging");if(e.dataTransfer)e.dataTransfer.dropEffect="copy"});
 for(const type of ["dragleave","drop"])zone.addEventListener(type,e=>{e.preventDefault();e.stopPropagation();zone.classList.remove("dragging")});
 zone.addEventListener("drop",e=>{
  if(input.disabled)return;
  const items=[...(e.dataTransfer?.items||[])];
  if(items.some(item=>item.kind!=="file"||(typeof item.webkitGetAsEntry==="function"&&item.webkitGetAsEntry()?.isDirectory))){zone.textContent="Dépose uniquement des fichiers, pas de dossier.";return}
  const files=[...(e.dataTransfer?.files||[])];if(!files.length)return;
  const accept=input.accept.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
  const allowed=file=>!accept.length||accept.some(a=>a==="image/*"&&file.type.startsWith("image/")||a.endsWith("/*")&&file.type.startsWith(a.slice(0,-1))||a.startsWith(".")&&file.name.toLowerCase().endsWith(a)||a===file.type.toLowerCase());
  if(files.some(f=>!allowed(f))){zone.textContent="Format refusé : choisis un fichier autorisé.";return}
  if(!multiple&&files.length!==1){zone.textContent="Dépose un seul fichier pour cette rubrique.";return}
  try{const dt=new DataTransfer();for(const f of files)dt.items.add(f);input.files=dt.files;input.dispatchEvent(new Event("change",{bubbles:true}));zone.textContent=files.length+" fichier(s) sélectionné(s)."}catch{zone.textContent="Dépôt non pris en charge par ce navigateur : utilise le bouton de sélection."}
 });
 input.insertAdjacentElement("afterend",zone);
}
function scan(root=document){if(root.nodeType!==1&&root!==document)return;for(const input of root.querySelectorAll('input[type="file"]'))enhance(input);if(root.matches?.('input[type="file"]'))enhance(root)}
function init(){scan();const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)scan(node)});observer.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();