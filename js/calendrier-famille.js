import {observeFamilySession,loadFamilyCalendar,submitFamilyDates,proposeFamilySharing,respondSharing} from "./firebase-calendar-ui.js";
const $=id=>document.getElementById(id);
let user=null, data={stays:[],sent:[],received:[]},start="",end="",busy=false;
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
let month=new Date(today()+"T12:00:00");
const status=s=>$("status").textContent=s;
const label=uid=>uid===user?.uid?"Moi":"Membre de la famille";
const date=s=>new Date(s+"T12:00:00").toLocaleDateString("fr-FR");
function render(){
 const y=month.getFullYear(),m=month.getMonth(),grid=$("days");grid.replaceChildren();
 $("month").textContent=month.toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
 for(const name of ["L","M","M","J","V","S","D"]){const el=document.createElement("span");el.textContent=name;grid.append(el);}
 for(let i=0;i<(new Date(y,m,1).getDay()+6)%7;i++)grid.append(document.createElement("span"));
 for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
  const day=y+"-"+String(m+1).padStart(2,"0")+"-"+String(i).padStart(2,"0"),b=document.createElement("button");b.textContent=i;b.disabled=busy||day<today();
  b.classList.toggle("occupied",data.stays.some(s=>s.start<=day&&day<s.end));
  b.classList.toggle("selected",day===start||day===end||(start&&end&&start<day&&day<end));
  b.onclick=()=>{if(!start||end||day<=start){start=day;end="";}else end=day; $("share").hidden=true;render();};grid.append(b);
 }
 $("selection").textContent=start?date(start)+(end?" → "+date(end):" — choisissez le départ"):"Choisissez votre arrivée";
 $("submit").disabled=busy||!start||!end;
 for(const key of ["stays","received","sent"]){
  const root=$(key);root.replaceChildren();
  if(!data[key].length)root.textContent="Aucun élément";
  for(const item of data[key]){
   const row=document.createElement("article"),p=document.createElement("p");
   p.textContent=date(item.start)+" → "+date(item.end)+" · "+label(item.ownerUid|| (key==="received"?item.requesterUid:item.recipientUid))+(item.status?" · "+({pending:"En attente",accepted:"Acceptée",declined:"Refusée"}[item.status]||""):"");row.append(p);
   if(key==="received"&&item.status==="pending")for(const yes of [true,false]){const b=document.createElement("button");b.textContent=yes?"Accepter":"Refuser";b.disabled=busy;b.onclick=()=>run(async()=>{await respondSharing(user,item.id,yes);await refresh();});row.append(b);}
   root.append(row);
  }
 }
}
async function refresh(){data=await loadFamilyCalendar(user);render();status("Calendrier familial actualisé");}
async function run(fn){if(busy||!user)return;busy=true;render();try{await fn();}catch(e){status("Opération indisponible. Réessayez après actualisation.");}finally{busy=false;render();}}
$("prev").onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);render();};
$("next").onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);render();};
$("clear").onclick=()=>{start=end="";$("share").hidden=true;render();};
$("refresh").onclick=()=>run(refresh);
$("submit").onclick=()=>run(async()=>{const r=await submitFamilyDates(user,start,end);if(r.created){start=end="";$("share").hidden=true;await refresh();status("Séjour confirmé");}else{$("share").hidden=false;status("Un accord est nécessaire pour ces dates.");}});
$("share").onclick=()=>run(async()=>{await proposeFamilySharing(user,start,end);$("share").hidden=true;await refresh();status("Demandes de partage enregistrées.");});
observeFamilySession(session=>{user=session.active?session.user:null;$("family").hidden=!user;$("login").hidden=!!user;data={stays:[],sent:[],received:[]};start=end="";if(user)run(refresh);else status("Connexion familiale nécessaire.");});
