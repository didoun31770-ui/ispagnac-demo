import {observeIdentity} from "./firebase-auth.js";
import {readFamilyProfiles,palette} from "./firebase-family-profiles.js";
import {readCalendar,findConflicts,createProject,confirmStay,cancelStay} from "./firebase-family-stays.js?v=2";
import {buildStayMessage,whatsappLink} from "./family-whatsapp.js";
import {monthWeeks,selectDate,ownOverlap} from "./family-calendar-layout.js?v=1145";
import {validInterval} from "./calendar-dates.js";
const panel=document.querySelector(".family-calendar");
const $=id=>panel.querySelector("#"+id);
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const fmt=d=>new Date(d+"T12:00:00Z").toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
let user=null,entries=[],names=Object.create(null),start="",end="",projectId=null,busy=false,revision=0,ready=false;
let lastRefresh=0, colors=Object.create(null);
const contrast=color=>{const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?"#171717":"#fff"};
function paintBands(row,week){
 const valid=week.map((d,i)=>d.inMonth?i:-1).filter(i=>i>=0);if(!valid.length)return;
 const first=valid[0],last=valid.at(-1),lo=week[first].date,hi=week[last].date;
 const bands=entries.filter(e=>e.start<=hi&&e.end>=lo).map(e=>{
 const a=e.start<lo?first:week.findIndex(d=>d.date===e.start)+.5;
 const z=e.end>hi?last+1:week.findIndex(d=>d.date===e.end)+.5;
 return {e,a,z};
 }).filter(b=>b.z>b.a).sort((a,b)=>a.a-b.a||a.z-b.z);
 if(!bands.length)return;
 const cuts=[...new Set(bands.flatMap(b=>[b.a,b.z]))].sort((a,b)=>a-b);
 const overlay=document.createElement("div");overlay.className="stay-capsules local-overlap";row.classList.add("full-stay-band");
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 700 100");svg.setAttribute("preserveAspectRatio","none");overlay.append(svg);

 for(const b of bands){
 const pieces=[];for(let i=0;i<cuts.length-1;i++){const l=cuts[i],r=cuts[i+1],active=bands.filter(x=>x.a<=l&&x.z>=r),k=active.indexOf(b);if(k<0)continue;const p={l:l*100,r:r*100,t:k*100/active.length,d:(k+1)*100/active.length};const prev=pieces.at(-1);if(prev&&prev.t===p.t&&prev.d===p.d)prev.r=p.r;else pieces.push(p);}
 if(!pieces.length)continue;
 const top=pieces.flatMap(p=>[[p.l,p.t],[p.r,p.t]]),bottom=pieces.slice().reverse().flatMap(p=>[[p.r,p.d],[p.l,p.d]]);
 const pts=[...top,...bottom].filter((p,i,arr)=>!i||p[0]!==arr[i-1][0]||p[1]!==arr[i-1][1]);
 const rounded=pts.map((p,i)=>{const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];const toward=q=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1]),f=len?Math.min(25,len/2)/len:0;return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]};return {a:toward(prev),p,z:toward(next)}});
 const shape=document.createElementNS(ns,"path"),color=b.e.status==="project"?"#f2d59b":"#d4d4d4";shape.setAttribute("d",rounded.map((v,i)=>(i?"L":"M")+v.a.join(" ")+" Q"+v.p.join(" ")+" "+v.z.join(" ")).join(" ")+" Z");shape.setAttribute("fill",color);shape.setAttribute("stroke","var(--surface)");shape.setAttribute("stroke-width","2");if(b.e.status==="project"){shape.setAttribute("stroke","#9b7028");shape.setAttribute("stroke-dasharray","5 3")}svg.append(shape);
 const best=pieces.slice().sort((x,y)=>(y.r-y.l)*(y.d-y.t)-(x.r-x.l)*(x.d-x.t))[0];const label=document.createElement("span");label.className="local-stay-label";label.style.left=best.l/7+"%";label.style.width=(best.r-best.l)/7+"%";label.style.top=(best.d- Math.min(24,(best.d-best.t)/2))+"%";label.style.color=b.e.status==="project"?"#171717":contrast(color);label.textContent=name(b.e.ownerUid);overlay.append(label);
 }
 row.append(overlay);
 for(let i=0;i<7;i++){const number=row.querySelectorAll(".date-number")[i];if(!number)continue;const x=i+.5,b=bands.find(b=>b.a<x&&b.z>x)||bands.find(b=>b.a===x)||bands.find(b=>b.z===x);if(!b)continue;number.classList.add("on-stay");if(b.a===x)number.classList.add("arrival-number");else if(b.z===x)number.classList.add("departure-number");number.style.setProperty("--day-contrast",b.e.status==="project"?"#171717":contrast("#d4d4d4"));}

}

let loadingTimer=setTimeout(()=>{$("status").textContent="Chargement des séjours…"},1500);
let month=new Date(today()+"T12:00:00Z");month.setUTCDate(1);
const name=uid=>names[uid]||"Membre de la famille";
let selecting=false;
let selectionTimer;
function cancelSelectionTimer(){clearTimeout(selectionTimer)}
let toastTimer;
const status=s=>{clearTimeout(loadingTimer);clearTimeout(toastTimer);$("toast").textContent="";$("status").textContent=s;};
function notify(message,detail="",url="",onClose){status("");const dialog=document.createElement("dialog");dialog.className="family-dialog";const h=document.createElement("h2");h.textContent=message;const p=document.createElement("p");p.textContent=detail;dialog.append(h,p);if(url){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.className="family-wa-action";a.textContent="Ouvrir WhatsApp";a.onclick=()=>dialog.close();dialog.append(a)}dialog.append(button(url?"Plus tard":"OK",()=>dialog.close()));dialog.addEventListener("close",()=>{dialog.remove();onClose?.()},{once:true});document.body.append(dialog);dialog.showModal();}
function askConfirmation(title,message,detail,action){
 return new Promise(resolve=>{
  const dialog=document.createElement("dialog");dialog.className="family-dialog";
  const heading=document.createElement("h2");heading.textContent=title;
  const p=document.createElement("p");p.textContent=message;
  const dates=document.createElement("strong");dates.textContent=detail;
  const actions=document.createElement("div");actions.className="dialog-actions";
  const cancel=button("Annuler",()=>dialog.close("cancel"));
  const accept=button(action,()=>dialog.close("accept"));accept.className="dialog-accept";
  actions.append(cancel,accept);dialog.append(heading,p,dates,actions);dialog.setAttribute("aria-label",title);
  dialog.addEventListener("close",()=>{const ok=dialog.returnValue==="accept";dialog.remove();resolve(ok)},{once:true});
  document.body.append(dialog);dialog.showModal();cancel.focus();
 });
}
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;return b}
function render(){

 $("month").textContent=month.toLocaleDateString("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"});
 const root=$("days");root.replaceChildren();
 const headings=document.createElement("div");headings.className="week";
 for(const day of ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"]){const x=document.createElement("span");x.textContent=day;headings.append(x)}root.append(headings);
 for(const week of monthWeeks(month.getUTCFullYear(),month.getUTCMonth())){
  const row=document.createElement("div");row.className="week";
  const daily=week.map(d=>d.inMonth?entries.filter(e=>e.start<=d.date&&d.date<=e.end):[]);
  week.forEach((d,i)=>{
   const active=daily[i];
   const people=[...new Set(active.map(e=>e.ownerUid))];
   const label=people.length===1?name(people[0]):people.length?people.length+" pers.":"";
   const detail=active.map(e=>name(e.ownerUid)+" · "+(e.status==="project"?"Souhaité":"Confirmé")+(e.start===d.date?" · Arrivée":e.end===d.date?" · Départ":"")).join(" ; ");
   const cell=button("",()=>{selecting=true;({start,end}=selectDate(start,end,d.date));projectId=null;$("agreed").checked=false;render();$("dayDetail").textContent=detail?fmt(d.date)+" : "+detail:"";cancelSelectionTimer();if(validInterval(start,end)){const a=start,z=end,rev=revision;selectionTimer=setTimeout(()=>{if(rev===revision&&start===a&&end===z&&!busy&&!panel.hidden&&!$("selectionDialog").open)$("selectionDialog").showModal()},1000)}});
   cell.className="date";cell.disabled=!d.inMonth||d.date<today()||busy;
   if(active.some(e=>e.status==="confirmed"))cell.classList.add("confirmed");
   if(active.some(e=>e.status==="project"))cell.classList.add("project");
   if(d.date===start||d.date===end||(start&&end&&d.date>start&&d.date<end))cell.classList.add("selected");

   const number=document.createElement("span");number.className="date-number";number.textContent=d.day;cell.append(number);
   const person=document.createElement("span");person.className="date-person";person.textContent=active.length?"":label;cell.append(person);
   cell.setAttribute("aria-label",fmt(d.date)+(detail?" : "+detail:""));cell.title=detail;row.append(cell);
   cell.style.gridColumn=String(i+1);cell.style.gridRow="1";
  });
  paintBands(row,week);root.append(row);
 }
 const valid=validInterval(start,end),conflicts=valid?findConflicts(entries,user.uid,start,end):[],own=valid&&ownOverlap(entries,user.uid,start,end,projectId);
 $("submit").hidden=$("share").hidden=!valid;$("clear").hidden=!start;
 $("selection").textContent=start?(end?"Arrivée : "+fmt(start)+" · Départ : "+fmt(end):fmt(start)+" · Choisis l’autre date de ton séjour"):selecting?"Choisis une première date sur le calendrier.":"";$("newStay").hidden=selecting;
 $("dialogDates").textContent=valid?"Arrivée : "+fmt(start)+" · Départ : "+fmt(end):"";
 $("conflicts").replaceChildren();
 for(const e of conflicts){const p=document.createElement("p");p.textContent=name(e.ownerUid)+" : "+fmt(e.start)+" — "+fmt(e.end)+(e.status==="project"?" (souhaité)":" (confirmé)");$("conflicts").append(p)}
 if(own){const p=document.createElement("p");p.textContent="Tu as déjà un séjour sur cette période. Retrouve-le dans Mes séjours."; $("conflicts").append(p)}
 $("agreement").hidden=!conflicts.length;
 $("submit").disabled=!ready||busy||!valid||own||(conflicts.length>0&&!$("agreed").checked);
 $("share").disabled=!ready||busy||!valid||own;
 for(const id of ["prev","next","clear","refresh"])$(id).disabled=busy;
 $("stays").replaceChildren();$("mine").replaceChildren();
 for(const e of entries){const a=document.createElement("article");a.textContent=name(e.ownerUid)+" · "+fmt(e.start)+" — "+fmt(e.end)+" · "+(e.status==="project"?"Souhaité":"Confirmé");$("stays").append(a);
 if(e.ownerUid===user.uid){const m=document.createElement("article");m.className="my-stay";const dates=document.createElement("strong");dates.textContent=fmt(e.start)+" — "+fmt(e.end);m.append(dates);const state=document.createElement("span");state.className="stay-state "+e.status;state.textContent=e.status==="project"?"Souhaité":"Confirmé";m.append(state);if(e.status==="project"&&e.start>=today()){const b=button("Confirmer mon séjour",()=>run(()=>confirmProject(e)));b.className="confirm-project";b.disabled=busy||!ready;m.append(b)}
 if(e.status==="project"||e.end>today()){const b=button("Supprimer",async()=>{const rev=revision;if(await askConfirmation("Supprimer ce séjour ?","Es-tu sûr de vouloir supprimer ce séjour ?",fmt(e.start)+" — "+fmt(e.end),"Supprimer")&&rev===revision)run(async()=>{const rev=revision;await cancelStay(user,e);if(rev!==revision)return;await refresh();notify("Séjour supprimé.",fmt(e.start)+" — "+fmt(e.end))})});b.disabled=busy;b.className="delete-stay";b.textContent="";const icon=document.createElement("img");icon.src="images/icones/alert-trash.svg";icon.alt="";b.append(icon);b.setAttribute("aria-label","Supprimer le séjour du "+fmt(e.start)+" au "+fmt(e.end));m.append(b)}$("mine").append(m)}}
 $("familyCount").textContent=entries.length+" séjour(s)";const mine=entries.filter(e=>e.ownerUid===user.uid);$("mineCount").textContent=mine.filter(e=>e.status==="confirmed").length+" confirmé(s) · "+mine.filter(e=>e.status==="project").length+" souhaité";
 if(!$("stays").children.length)$("stays").textContent="Aucun séjour prévu.";
 if(!$("mine").children.length)$("mine").textContent="Aucun séjour personnel prévu.";
}
async function confirmProject(e){const identity=user,rev=revision;let result=await confirmStay(identity,e.start,e.end,{projectId:e.id});if(rev!==revision)return;if(!result.created){const people=[...new Set(result.conflicts.map(c=>name(c.ownerUid)))].join(", ");if(!await askConfirmation("Confirmer mon séjour","Les membres concernés sont-ils au courant et êtes-vous d’accord ?",people,"Confirmer")||rev!==revision)return;result=await confirmStay(identity,e.start,e.end,{projectId:e.id,agreed:true});if(rev!==revision)return;}if(!result.created)throw Error("Le séjour n’a pas été confirmé.");clear();await refresh();notify("Ton séjour est confirmé !",fmt(e.start)+" — "+fmt(e.end));}
async function refresh(){const identity=user,rev=revision;const [data,profiles]=await Promise.all([readCalendar(identity),readFamilyProfiles(identity)]);if(rev!==revision)throw Error("Session modifiée");lastRefresh=Date.now();entries=data;names=Object.create(null);colors=Object.create(null);for(const p of profiles.profiles){names[p.uid]=p.firstName;if(Object.hasOwn(palette,p.color))colors[p.uid]=palette[p.color];}const own=profiles.profiles.find(p=>p.uid===identity.uid);ready=!!own?.firstName&&Object.hasOwn(palette,own.color);$("profileRequired").hidden=ready;render()}
async function run(action){if(busy||!user)return;busy=true;const rev=revision;render();try{await action()}catch(e){if(rev===revision)status("Action impossible : "+(e.message||"réessaie."))}finally{busy=false;if(user&&!$("family").hidden)render()}}
function clear(){cancelSelectionTimer();if($("selectionDialog").open)$("selectionDialog").close();selecting=false;$("dayDetail").textContent="";start=end="";projectId=null;$("agreed").checked=false;render()}
$("prev").onclick=()=>{month.setUTCMonth(month.getUTCMonth()-1);render()};
$("next").onclick=()=>{month.setUTCMonth(month.getUTCMonth()+1);render()};
$("newStay").onclick=()=>{if(busy||!user)return;clear();selecting=true;render();const rev=revision;notify("Choisis les dates de ton séjour","Sélectionne deux dates sur le calendrier : ton arrivée et ton départ. Tu peux les choisir dans l’ordre qui te convient.","",()=>{if(rev===revision&&selecting&&!panel.hidden&&!busy)$("days").querySelector("button.date:not(:disabled)")?.focus()})};$("clear").onclick=clear;$("selectionDialog").addEventListener("cancel",e=>{e.preventDefault();clear()});$("agreed").onchange=render;$("refresh").onclick=()=>run(refresh);
$("submit").onclick=()=>run(async()=>{const identity=user,rev=revision;const detail=fmt(start)+" — "+fmt(end);const result=await confirmStay(identity,start,end,{agreed:$("agreed").checked,projectId});if(rev!==revision)return;if(!result.created){await refresh();$("agreed").checked=false;status("Des séjours se chevauchent. Vérifie les accords.");return}clear();await refresh();notify("Ton séjour est confirmé !",detail)});
$("share").onclick=()=>run(async()=>{const identity=user,rev=revision;await refresh();if(rev!==revision)return;if(!ready||ownOverlap(entries,user.uid,start,end,projectId))throw Error("Vérifie ton profil et tes séjours.");const message=buildStayMessage({name:name(user.uid),uid:user.uid,start,end,entries,names});if(!projectId){const id=await createProject(identity,start,end);if(rev!==revision)return;projectId=id;}const detail=fmt(start)+" — "+fmt(end);clear();await refresh();notify("Ton souhait de séjour est enregistré !",detail,whatsappLink(message))});
window.addEventListener("family-calendar-close",()=>{cancelSelectionTimer();if(start&&end&&!busy)clear()});
window.addEventListener("family-calendar-open",()=>{if(user&&!busy&&!$("family").hidden&&Date.now()-lastRefresh>60000)run(refresh)});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&user&&!busy&&!$("family").hidden&&Date.now()-lastRefresh>60000){run(refresh)}});
observeIdentity(async identity=>{const rev=++revision;cancelSelectionTimer();user=identity;if($("selectionDialog").open)$("selectionDialog").close();ready=false;selecting=false;entries=[];start=end="";projectId=null;$("agreed").checked=false;$("family").hidden=true;$("login").hidden=!!identity;if(!identity){status("Connecte-toi pour accéder aux séjours.");return}try{await refresh();if(rev!==revision)return;$("family").hidden=false;status("")}catch{if(rev===revision)status("Calendrier indisponible. Vérifie ton accès familial.")}});
