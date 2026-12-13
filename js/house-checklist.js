/* Consignes exemples, à valider avec Bruno. Aucun secret ni emplacement de clé. */
const HouseChecklist=(()=>{
const groups=[
['entry','Clés et entrée',['Vérifier le fonctionnement de la poignée et de la serrure','Identifier la procédure pour éviter de s’enfermer (à préciser avec Bruno)','Vérifier la disponibilité du jeu de secours, selon la consigne privée','Contrôler la fermeture de la porte en partant']],
['water','Fermeture de l’eau',['Identifier les robinets concernés','Vérifier les consignes de fermeture avec Bruno','Contrôler visuellement les éventuelles fuites']],
['spring','Remise en service au printemps',['Vérifier les installations avant remise en service','Faire contrôler les équipements nécessitant une intervention','Vérifier l’absence de fuite après remise en service autorisée']],
['winter','Hivernage',['Lister les équipements sensibles au gel','Vérifier les consignes d’hivernage validées','Ranger le mobilier extérieur','Contrôler les ouvertures avant le départ']],
['garden','Espaces verts',['Vérifier l’état du terrain','Ramasser les branches et déchets','Contrôler le matériel de jardinage avant usage','Ranger le matériel après utilisation']],
['departure','Avant de quitter la maison',['Vider les poubelles','Vérifier le rangement des pièces','Contrôler les fenêtres et volets','Vérifier les appareils selon les consignes de la maison']]
];
const key='ispagnac-checklists-v1';
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function mount(host){if(!host)return;let state=read();const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};host.replaceChildren();host.append(el('p','Consignes exemples à valider avec Bruno. Cases enregistrées sur cet appareil uniquement.'));
for(const [id,title,items] of groups){const section=el('details'),summary=el('summary'),body=el('div');section.className='house-checklist';section.append(summary,body);host.append(section);const refresh=()=>{const count=items.filter((_,i)=>state[id]?.[i]).length;summary.textContent=title+' · '+count+'/'+items.length;};refresh();
for(const [i,text] of items.entries()){const label=el('label'),check=el('input');check.type='checkbox';check.checked=!!state[id]?.[i];label.append(check,el('span',text));body.append(label);check.onchange=()=>{const next={...state,[id]:{...state[id],[i]:check.checked}};try{localStorage.setItem(key,JSON.stringify(next));state=next;refresh();}catch{check.checked=!check.checked;alert('Enregistrement local impossible.');}};}
const reset=el('button','Réinitialiser cette liste');reset.type='button';reset.onclick=()=>{if(!confirm('Décocher toutes les cases de cette rubrique ?'))return;const next={...state,[id]:{}};try{localStorage.setItem(key,JSON.stringify(next));state=next;body.querySelectorAll('input').forEach(n=>n.checked=false);refresh();}catch{alert('Enregistrement local impossible.');}};body.append(reset);
}}
return {mount};
})();
