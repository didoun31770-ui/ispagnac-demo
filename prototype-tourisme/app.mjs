import {filterRecords,favoritesStore} from "../modules/tourisme/core.mjs";
const $=id=>document.getElementById(id);
let records=[],limit=40,store,epoch=0,base;
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
function render(){
 const fav=store?.read()||new Set();
 $("dates").hidden=$("category").value!=="evenements";
 const options={query:$("query").value,category:$("category").value,radius:Number($("radius").value),favoritesOnly:$("favorites").checked,favorites:fav};
 if(!$("dates").hidden){options.from=$("from").value;options.to=$("to").value}
 const list=filterRecords(records,options);
 $("count").textContent=list.length+" résultat(s)";
 $("results").replaceChildren();
 for(const r of list.slice(0,limit)){
  const row=el("div","");row.className="item";
  const name=el("button",r.label);name.className="name";
  const dist=el("span",r.location.distanceKm+" km");dist.className="distance";name.append(dist);
  name.onclick=()=>detail(r);
  const star=el("button",fav.has(r.id)?"★":"☆");star.className="star";star.setAttribute("aria-label","Basculer le favori "+r.label);star.setAttribute("aria-pressed",String(fav.has(r.id)));
  star.onclick=()=>{try{store.toggle(r.id);render()}catch{$("status").textContent="Impossible d’enregistrer le favori."}};
  row.append(name,star);$("results").append(row);
 }
 $("more").hidden=list.length<=limit;
}
async function load(){
 const token=++epoch,zone=$("zone").value;records=[];limit=40;store=favoritesStore(localStorage,zone);base=new URL("../data/tourisme-index/"+zone+"/",import.meta.url);render();$("status").textContent="Chargement…";
 try{const response=await fetch(new URL("index.json",base));if(!response.ok)throw Error();const data=await response.json();if(token!==epoch)return;records=data.records;$("status").textContent="Source : DATAtourisme";render()}catch{if(token===epoch)$("status").textContent="Index indisponible : publication nécessaire."}
}
async function detail(r){
 const body=$("body");body.replaceChildren(el("h2",r.label),el("p","Chargement…"));$("detail").showModal();
 try{const response=await fetch(new URL(r.detail,base));if(!response.ok)throw Error();const data=await response.json();const f=data.normalized;body.replaceChildren(el("h2",r.label),el("p",f.description||f.shortDescription||"Description indisponible"));
 for(const p of f.periods||[])body.append(el("p",p.start+" – "+p.end));
 for(const phone of f.phones||[])body.append(el("p",phone));
 for(const url of f.websites||[]){const a=el("a",url);a.href=url;a.target="_blank";a.rel="noopener noreferrer";body.append(el("p",""),a)}
 }catch{body.replaceChildren(el("h2",r.label),el("p","Fiche indisponible."))}
}
for(const id of ["query","category","radius","favorites","from","to"])$(id).addEventListener("input",()=>{limit=40;render()});
$("zone").onchange=load;$("more").onclick=()=>{limit+=40;render()};$("close").onclick=()=>$("detail").close();load();