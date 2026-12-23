const list=v=>Array.isArray(v)?v:[];
function advancedMatch(record,options={}){
 const f=record.filters||{};
 for(const key of ["petsAllowed","internetAccess"]){
  const wanted=options[key];
  if(wanted==="yes"&&f[key]!==true)return false;
  if(wanted==="no"&&f[key]!==false)return false;
  if(wanted==="unknown"&&f[key]!=null)return false;
 }
 for(const key of ["themes","audiences"]){
  const wanted=list(options[key]);
  if(wanted.length&&!wanted.some(id=>list(f[key]).some(t=>t?.key===id)))return false;
 }
 return true;
}
function facets(records,key){
 const counts=new Map();
 for(const r of records){
  const seen=new Set();
  for(const t of list(r.filters?.[key])){
   if(!t?.key||seen.has(t.key))continue;
   seen.add(t.key);
   const item=counts.get(t.key)||{key:t.key,label:t.label||t.key,count:0};
   item.count++;counts.set(t.key,item);
  }
 }
 return [...counts.values()].sort((a,b)=>a.label.localeCompare(b.label,"fr"));
}

// Shared tourism search and favorites. No framework or embedded resources.
const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr");
function filterRecords(records, options = {}) {
  const {query="", category="", radius=30, favoritesOnly=false, favorites=new Set(), from="", to=""} = options;
  if (!Number.isFinite(radius) || radius < 0 || (from && to && from > to)) return [];
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  return records.filter(r => {
    if (!advancedMatch(r,{petsAllowed:$("pets").value,internetAccess:$("internet").value,themes:[$("theme").value].filter(Boolean),audiences:[$("audience").value].filter(Boolean)})) return false;
    if (!terms.every(t => fold(r.label).includes(t))) return false;
    if (!r.taxonomy.groups.some(g=>activeGroups.has(g)&&(!excludedTypes.has(g)||!recordTypes(r).length||recordTypes(r).some(t=>!excludedTypes.get(g).has(t))))) return false;
    
    if ($("sub").value && !r.taxonomy.sourceTypes.includes($("sub").value)) return false;
    if (!r.location && !r.family || r.location && radius < 60 && r.location.distanceKm > radius) return false;
    if (favoritesOnly && !favorites.has(r.id)) return false;
    if (from || to) {
      if (!r.categories.includes("evenements")) return false;
      if (!(r.periods || []).some(p => (!from || p.end >= from) && (!to || p.start <= to))) return false;
    }
    return true;
  });
}
function favoritesStore(storage, zone) {
  const key = "tourisme:favorites:v1:" + zone;
  function read() {
    try {
      const value = JSON.parse(storage.getItem(key) || "[]");
      return new Set(Array.isArray(value) ? value.filter(v => typeof v === "string") : []);
    } catch { return new Set(); }
  }
  function toggle(id) {
    if (typeof id !== "string" || !id) throw new TypeError("Invalid identifier");
    const values = read();
    if (values.has(id)) values.delete(id); else values.add(id);
    storage.setItem(key, JSON.stringify([...values]));
    return values;
  }
  return {read,toggle};
}

const $=id=>document.getElementById(id);
const labels={restaurants:"Restauration","cafes-bars":"Cafés et bars",patrimoine:"Patrimoine et culture",nature:"Nature et paysages",itineraires:"Itinéraires",sports:"Sports et aventures",baignade:"Baignade et détente",loisirs:"Loisirs",commerces:"Commerces et marchés",terroir:"Terroir",evenements:"Agenda",services:"Services pratiques",hebergements:"Hébergements",autres:"Autres"};
const typeLabels={"CulturalEvent":"Animations culturelles","MusicEvent":"Événements musicaux","ShowEvent":"Spectacles","SportsEvent":"Manifestations sportives","SaleEvent":"Foires et ventes","SocialEvent":"Rencontres","TraditionalCelebration":"Fêtes traditionnelles","Exhibition":"Expositions","Castle":"Châteaux","Museum":"Musées","Church":"Églises","Chapel":"Chapelles","Abbey":"Abbayes","WalkingTour":"Randonnées pédestres","CyclingTour":"Circuits cyclistes","HorseTour":"Circuits équestres","RoadTour":"Circuits routiers","FluvialTour":"Circuits fluviaux","ViaFerrata":"Via ferrata","ClimbingWall":"Escalade","Restaurant":"Restaurants","GourmetRestaurant":"Restaurants gastronomiques","FastFoodRestaurant":"Restauration rapide","HotelRestaurant":"Hôtels-restaurants","SelfCateringAccommodation":"Gîtes et meublés","BedAndBreakfast":"Chambres d’hôtes","Hotel":"Hôtels","Camping":"Campings","SwimmingPool":"Piscines","Beach":"Plages","Market":"Marchés","Winery":"Domaines viticoles","Producer":"Producteurs","Farm":"Fermes","PointOfView":"Belvédères","Waterfall":"Cascades","Forest":"Forêts","Gorge":"Gorges","CaveSinkholeOrAven":"Grottes et avens","Cinema":"Cinémas","Theater":"Théâtres","Concert":"Concerts","Festival":"Festivals","PublicLavatories":"Toilettes publiques","ElectricVehicleChargingPoint":"Bornes de recharge","TouristInformationCenter":"Information touristique","LocalTouristOffice":"Offices de tourisme","BarOrPub":"Bars et pubs","CafeOrCoffeeShop":"Cafés","CafeOrTeahouse":"Salons de thé","Guinguette":"Guinguettes","EquestrianCenter":"Centres équestres","GolfCourse":"Golfs","PlayArea":"Aires de jeux","Zoo":"Parcs animaliers","ThemePark":"Parcs à thème","AmusementPark":"Parcs d’attractions","CulturalSite":"Sites culturels","NaturalHeritage":"Patrimoine naturel","Accommodation":"Hébergements","FoodEstablishment":"Établissements de restauration","Event":"Événements","Tour":"Itinéraires","Store":"Commerces","CraftsmanShop":"Artisans","TastingProvider":"Dégustations","SportsAndLeisurePlace":"Sites sportifs et de loisirs","ReligiousSite":"Sites religieux","CityHeritage":"Patrimoine urbain","RemarkableBuilding":"Bâtiments remarquables","TechnicalHeritage":"Patrimoine technique","Bastide":"Bastides","ArcheologicalSite":"Sites archéologiques","DefenceSite":"Sites défensifs","CulturalActivityProvider":"Activités culturelles","LeisureSportActivityProvider":"Prestataires sportifs","Transporter":"Transporteurs","ServiceProvider":"Prestataires de services"};
const groupColors={patrimoine:"#805538",nature:"#39754b",sports:"#c16b25",itineraires:"#76823d",baignade:"#2586ad",loisirs:"#8b589b",restaurants:"#b34c43","cafes-bars":"#96683e",commerces:"#bd8528",terroir:"#813d62",evenements:"#b64e80",services:"#526b80",hebergements:"#48558c",autres:"#777777"};
const groupOf=r=>r.taxonomy.groups.find(g=>activeGroups.has(g)&&Object.hasOwn(labels,g))||"autres";
function pictogram(g){const img=document.createElement("img");img.src="assets/icons/"+(Object.hasOwn(labels,g)?g:"autres")+".svg";img.alt="";img.className="category-icon";return img}
const excludedTypes=new Map(), expandedGroups=new Set();
const recordTypes=r=>(r.taxonomy.sourceTypes||[]).filter(t=>!["PointOfInterest","PlaceOfInterest","OrderedList"].includes(t));
let enabled=new Set(Object.keys(labels));let activeGroups=new Set(Object.keys(labels));let shortcuts=["patrimoine","sports","restaurants"];let view="map",mapInitialized=false;
const key=()=> "tourisme:categories:v1:"+$("zone").value;
function categories(){const c=$("category"),old=c.value;c.replaceChildren(new Option("Toutes les catégories",""));for(const g of enabled)c.add(new Option(labels[g],g));c.value=enabled.has(old)?old:"";subtypes()}
function subtypes(){const c=$("category").value,s=$("sub");const previous=s.value;s.replaceChildren(new Option("Tous les types",""));const types=new Set(records.filter(r=>r.taxonomy&&(r.taxonomy.groups.some(g=>activeGroups.has(g)))).flatMap(r=>r.taxonomy.sourceTypes));for(const t of [...types].sort((a,b)=>(typeLabels[a]||a).localeCompare(typeLabels[b]||b,"fr")))if(!["PointOfInterest","PlaceOfInterest","OrderedList"].includes(t))s.add(new Option(typeLabels[t]||t,t));s.value=[...s.options].some(o=>o.value===previous)?previous:""}
function configure(){try{const saved=JSON.parse(localStorage.getItem(key()));enabled=new Set(Object.keys(labels))}catch{enabled=new Set(Object.keys(labels))}const panel=$("settings");panel.replaceChildren(el("p","Source : DATAtourisme"));for(const [g,name] of []){const label=document.createElement("label"),check=document.createElement("input");check.type="checkbox";check.checked=enabled.has(g);check.onchange=()=>{if(check.checked)enabled.add(g);else enabled.delete(g);try{localStorage.setItem(key(),JSON.stringify([...enabled]))}catch{$("status").textContent="Paramètres non enregistrés"}categories();limit=40;render()};label.append(check,document.createTextNode(name));panel.append(label)}categories();configureAdvanced();$("advancedPanel").hidden=true}
$("settingsToggle").onclick=()=>{const p=$("settings");p.hidden=!p.hidden;$("settingsToggle").setAttribute("aria-expanded",String(!p.hidden))};
$("category").onchange=()=>{subtypes();limit=40;render()};
let records=[],limit=40,store,epoch=0,base;
// Explorer: read existing family places without mutating portal storage.
const explorerMode=new URLSearchParams(location.search).get("explorer")==="1";
const agendaMode=new URLSearchParams(location.search).get("agenda")==="1";
const localDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function isEvent(r){return list(r.taxonomy?.sourceTypes).includes("Event")}
function eventDate(r,from,to){if(!isEvent(r))return null;return (r.periods||[]).filter(p=>/^\d{4}-\d{2}-\d{2}$/.test(p.start)&&/^\d{4}-\d{2}-\d{2}$/.test(p.end)&&p.start<=p.end&&p.end>=localDay(new Date())&&p.end>=from&&p.start<=to).map(p=>p.start<from?from:p.start).sort()[0]||null}
let agendaFrom=localDay(new Date()),agendaTo=localDay(new Date(Date.now()+6*86400000));
let explorerSource="tour",tourRecords=[];
const familyTaxonomy={"Via ferrata":["sports","ViaFerrata"],"Coin secret":["nature","NaturalHeritage"],"Baignade":["baignade","Beach"],"Point de vue":["nature","PointOfView"],"Balade":["itineraires","WalkingTour"],"Restaurant":["restaurants","Restaurant"],"Patrimoine":["patrimoine","CulturalSite"],"Pique-nique":["nature","NaturalHeritage"],"Marché":["commerces","Market"],"Activité":["loisirs","SportsAndLeisurePlace"]};
function familyRecords(){let d;try{d=JSON.parse(localStorage.getItem("ispagnac")||"{}")}catch{return []}let changed=false;for(const p of list(d.places)){if(p&&typeof p.name==="string"&&!p.familyId){p.familyId=crypto.randomUUID();changed=true}}if(changed){try{localStorage.setItem("ispagnac",JSON.stringify(d));parent.postMessage({type:"ispagnac-places-updated"},location.origin)}catch{return []}}return list(d.places).filter(p=>p&&typeof p.name==="string").map((p,i)=>{const [g,t]=familyTaxonomy[p.cat]||["autres","PlaceOfInterest"];const rad=Math.PI/180,dy=(p.lat-44.371538)*rad,dx=(p.lng-3.534206)*rad,a=Math.sin(dy/2)**2+Math.cos(44.371538*rad)*Math.cos(p.lat*rad)*Math.sin(dx/2)**2;return {id:"family:"+p.familyId,label:String(p.name||"Lieu familial"),family:true,notes:list(p.notes),taxonomy:{groups:[g],sourceTypes:[t]},categories:[g],location:Number.isFinite(p.lat)&&Number.isFinite(p.lng)?{lat:p.lat,lon:p.lng,distanceKm:Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,a))))}:null}})}
let sharedProfiles=[],sharedPalette={};
function favoriteMembers(id){return [...new Set(sharedEntries.filter(e=>e.placeId===id).map(e=>e.ownerUid))]}
function favoriteColor(ids){return ids.length>1?'#C94D48':sharedPalette[sharedProfiles.find(p=>p.uid===ids[0])?.color]||'#64748B'}
function favoriteNames(ids){return ids.map(uid=>sharedProfiles.find(p=>p.uid===uid)?.firstName||'Membre').join(', ')}
let activeFavoriteDetail=null;
let stopShared=()=>{},stopPlaces=()=>{},placesApi=null,remotePlaces=[],placesReady=false;
function remotePlaceRecord(p){const [g,t]=familyTaxonomy[p.category]||['autres','PlaceOfInterest'];const loc=p.location;const [lat,lon]=origins[$('zone').value].coords;const rad=Math.PI/180;const a=loc?Math.sin((loc.lat-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(loc.lat*rad)*Math.sin((loc.lon-lon)*rad/2)**2:0;return {id:'family:'+p.id,label:p.label,family:true,notes:p.note?[{by:sharedProfiles.find(x=>x.uid===p.ownerUid)?.firstName||'Membre',text:p.note}]:[],taxonomy:{groups:[g],sourceTypes:[t]},categories:[g],location:loc?{...loc,distanceKm:Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,a))))}:null}}
function refreshPlacesView(){if(explorerSource==='family'){records=sharedRecords().filter(r=>!r.location||r.location.distanceKm<=Number($('radius').value));const available=new Set(records.flatMap(r=>r.taxonomy.groups));for(const g of available)if(!enabled.has(g))activeGroups.add(g);enabled=available;categories();refreshFacets();paintShortcuts()}render()}
let sharedUser=null,sharedApi=null,sharedEntries=[],sharedReady=false,sharedBusy=false;
const collaborative=()=>explorerMode&&!agendaMode&&$("zone").value==="ispagnac";
function ownFavorites(){return collaborative()?(sharedReady?new Set(sharedEntries.filter(e=>e.ownerUid===sharedUser?.uid).map(e=>e.placeId)):new Set()):store?.read()||new Set()}
async function refreshShared(user=sharedUser,token=sessionEpoch){if(!user)return;const entries=await sharedApi.readFamilyFavorites(user);const profilesApi=await import('../js/firebase-family-profiles.js');const profiles=await profilesApi.readFamilyProfiles(user);if(!currentSession(user,token))return;sharedEntries=entries;sharedProfiles=profiles.profiles;sharedPalette=profilesApi.palette;sharedReady=true;updateFamilyControls();refreshPlacesView()}
async function toggleFavorite(r){
 if(!collaborative())return store.toggle(r.id);
 if(!sharedReady||!sharedUser)throw Error("Connectez-vous au compte familial pour partager vos favoris.");
 if(sharedBusy)throw Error("Enregistrement en cours");
 const user=sharedUser,token=sessionEpoch;sharedBusy=true;try{const active=!ownFavorites().has(r.id);await sharedApi.setFamilyFavorite(user,r,active);if(!currentSession(user,token))throw Error('Session modifiée');await refreshShared(user,token);return ownFavorites()}finally{if(currentSession(user,token))sharedBusy=false}
}
function sharedRecords(){if(!collaborative())return familyRecords();const byId=new Map((placesReady?remotePlaces.map(remotePlaceRecord):[]).map(r=>[r.id,r]));if(!sharedReady)return [...byId.values()];const wanted=sharedApi.rankFamilyFavorites(sharedEntries),ids=new Set(wanted.map(g=>g.placeId)),catalog=new Map();for(const band of bandCache.values())for(const r of band)if(ids.has(r.id))catalog.set(r.id,r);for(const r of tourRecords)if(ids.has(r.id))catalog.set(r.id,r);for(const g of wanted){const full=catalog.get(g.placeId)||byId.get(g.placeId);const s=g.snapshot||{};const loc=s.location;const rad=Math.PI/180;const a=loc?Math.sin((loc.lat-44.371538)*rad/2)**2+Math.cos(44.371538*rad)*Math.cos(loc.lat*rad)*Math.sin((loc.lon-3.534206)*rad/2)**2:0;byId.set(g.placeId,{...(full||{id:g.placeId,label:s.label||"Lieu",family:true,notes:[],taxonomy:{groups:s.groups?.length?s.groups:["autres"],sourceTypes:[]},categories:s.groups||[],location:loc?{...loc,distanceKm:Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,a))))}:null}),familyCount:g.count})}return [...byId.values()]}

let topApi=null,topCore=null,topRankings=[],topReady=false,stopTop=()=>{},topEditor=null,personalTopUid="";
function resetTop10(){stopTop();stopTop=()=>{};topReady=false;topRankings=[];personalTopUid="";if(topEditor?.open){if($("detail").open)$("detail").close();topEditor.close();}topEditor=null;}
async function connectTop10(user,token){
 try{
  [topApi,topCore]=await Promise.all([import("../js/firebase-family-top10.js?v=1"),import("../js/family-top10-core.mjs?v=1")]);
  if(!currentSession(user,token))return;
  stopTop=topApi.observeTop10(user,rows=>{if(!currentSession(user,token))return;topRankings=rows;topReady=true;render()},()=>{if(!currentSession(user,token))return;topReady=false;topRankings=[];render()});
 }catch{if(currentSession(user,token))topReady=false}
}
function personalRanks(uid){const entries=new Map(sharedEntries.map(e=>[e.id,e.placeId]));return new Map((topReady&&topCore?topCore.normalizedRanking(topRankings.find(x=>x.uid===uid)?.keys||[],sharedEntries,uid):[]).map((id,i)=>[entries.get(id),i+1]))}
function personalRankingActive(){return collaborative()&&sharedReady&&explorerSource==="family"&&!!personalTopUid}
function activatePersonalTop(uid){familyMemberFilter=uid;personalTopUid=uid;familyTop="";mapInitialized=false;limit=40;updateFamilyControls();const token=sessionEpoch,ranks=personalRanks(uid),missing=sharedRecords().filter(r=>ranks.has(r.id)&&r.family&&!r.id.startsWith("family:"));if(missing.length)Promise.allSettled(missing.map(resolveTopRecord)).then(()=>{if(token===sessionEpoch&&personalTopUid===uid&&personalRankingActive())render()})}
const topBandLoads=new Map();
async function resolveTopRecord(r){
 if(!r?.family||r.id.startsWith("family:")||!r.location||!manifest)return r;
 const token=epoch,root=base,distance=r.location.distanceKm;
 const bands=manifest.bands.filter(b=>b.maxKm>=distance-1&&b.maxKm<=distance+15).slice(0,2);
 for(const band of bands){
  try{let rows=bandCache.get(band.maxKm);if(!rows){const key=root.href+band.file;let pending=topBandLoads.get(key);if(!pending){pending=getJSON(new URL(band.file,root)).catch(()=>getJSON(new URL(band.file,localRoot)));topBandLoads.set(key,pending);pending.then(()=>topBandLoads.delete(key),()=>topBandLoads.delete(key))}rows=await pending;if(token!==epoch)return r;if(!Array.isArray(rows)||rows.length!==band.count)continue;bandCache.set(band.maxKm,rows)}const found=rows.find(x=>x.id===r.id);if(found)return found}catch{}
 }
 return r;
}
function top10PlaceButton(entry,rank,observer,known){
 let r=known.get(entry.placeId);const name=entry.snapshot?.label||"Lieu",b=el("button","");b.type="button";b.className="top10-place";b.setAttribute("aria-label","Voir la fiche : "+name);
 const thumb=el("span","");thumb.className="top10-thumb";if(r){thumb.append(pictogram(groupOf(r)));if(r.detail||r.family&&!r.id.startsWith("family:")){const photo=el("span","");photo.className="top10-photo";thumb.append(photo);photo.loadPhoto=async()=>{r=await resolveTopRecord(r);if(r?.detail&&photo.isConnected)await loadPhotoInto(photo,r);else photo.remove()};if(observer)observer.observe(photo);else photo.loadPhoto()}}
 b.append(thumb,el("span",(rank?rank+". ":"")+name));b.onclick=async()=>{if(!r)return;const editor=topEditor,request=Symbol();if(!editor?.open)return;editor.previewRequest=request;r=await resolveTopRecord(r);if(editor.open&&topEditor===editor&&editor.previewRequest===request)detail(r,"top10")};return b
}
function openMyTop10(){
 if(!sharedReady||!sharedUser)return;
 if(topEditor?.open)return;
 const user=sharedUser,token=sessionEpoch,dialog=el("dialog","");topEditor=dialog;dialog.id="myTop10Dialog";dialog.setAttribute("aria-label","Mon Top 10");
 let thumbObserver=null;document.body.append(dialog);dialog.addEventListener("close",()=>{thumbObserver?.disconnect();dialog.remove();if(topEditor===dialog)topEditor=null},{once:true});
 const title=el("h3","Mon Top 10"),status=el("p",""),ranked=el("div",""),available=el("div",""),list=el("div",""),actions=el("div","");status.setAttribute("role","status");list.className="top10-scroll";list.tabIndex=0;list.setAttribute("role","region");list.setAttribute("aria-label","Classement et autres favoris");actions.className="top10-actions";
 const button=(label,fn)=>{const b=el("button",label);b.type="button";b.onclick=fn;return b};
 const close=button("Fermer",()=>dialog.close());
 list.append(ranked,available);dialog.append(title,status,list,actions);actions.append(close);dialog.showModal();
 if(!topReady||!topCore){status.textContent="Le classement n’est pas encore disponible. Tes favoris habituels restent accessibles.";return}
 let candidates=topCore.ownCandidates(sharedEntries,user.uid),byId=new Map(candidates.map(x=>[x.id,x]));
 let keys=topCore.normalizedRanking(topRankings.find(x=>x.uid===user.uid)?.keys||[],sharedEntries,user.uid);
 // Canonicalize duplicates to the candidate representing the same place.
 keys=keys.map(id=>{const place=sharedEntries.find(x=>x.id===id)?.placeId;return candidates.find(x=>x.placeId===place)?.id}).filter(Boolean);
 let busy=false,committed=false;
 const known=new Map(sharedRecords().map(r=>[r.id,r]));
 if(typeof IntersectionObserver!=="undefined")thumbObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){thumbObserver.unobserve(e.target);e.target.loadPhoto()}},{root:list,rootMargin:"80px"});
 function visualize(){dialog.close();activatePersonalTop(user.uid);setView("map")}
 const save=button("Enregistrer mon Top 10",()=>persist(false)),visual=button("Visualiser mon Top 10",()=>persist(true));visual.className="top10-visualize";
 async function persist(show){
  if(committed){if(show&&currentSession(user,token))visualize();return}

  if(busy||!currentSession(user,token))return;busy=true;draw();
  try{await topApi.saveTop10(user,keys,sharedEntries);if(currentSession(user,token)&&dialog.open){topRankings=[...topRankings.filter(x=>x.uid!==user.uid),{uid:user.uid,keys:[...keys]}];committed=true;if(show){visualize();return}render();status.textContent="Ton classement est enregistré.";ranked.replaceChildren();available.replaceChildren();save.remove();visual.disabled=false;close.disabled=false;close.textContent="Fermer"}}
  catch{if(currentSession(user,token)&&dialog.open){busy=false;draw();status.textContent="Enregistrement impossible. Vérifie ta connexion et réessaie."}}
 }actions.prepend(save);actions.append(visual);close.textContent="Annuler";
 function draw(){
  const scrollTop=list.scrollTop;thumbObserver?.disconnect();ranked.replaceChildren(el("h4","Mon classement · "+keys.length+"/10"));available.replaceChildren(el("h4","Mes autres favoris"));
  status.textContent=busy?"Enregistrement…":"Choisis jusqu’à dix lieux et classe-les avec les flèches.";
  save.disabled=busy;close.disabled=busy;visual.disabled=busy;
  keys.forEach((id,i)=>{const row=el("div",""),name=top10PlaceButton(byId.get(id),i+1,thumbObserver,known);name.disabled=busy;row.className="top10-row";
   const up=button("↑",()=>{keys=topCore.moveRank(keys,i,-1);draw()}),down=button("↓",()=>{keys=topCore.moveRank(keys,i,1);draw()}),remove=button("×",()=>{keys=keys.filter(x=>x!==id);draw()});
   up.setAttribute("aria-label","Monter "+name.textContent);down.setAttribute("aria-label","Descendre "+name.textContent);remove.setAttribute("aria-label","Retirer du classement "+name.textContent);
   up.disabled=busy||!i;down.disabled=busy||i===keys.length-1;remove.disabled=busy;row.append(name,up,down,remove);ranked.append(row)
  });
  const others=candidates.filter(x=>!keys.includes(x.id));
  if(!candidates.length)available.append(el("p","Ajoute d’abord des lieux à tes favoris avec le cœur."));
  else if(!others.length)available.append(el("p","Tous tes favoris sont classés."));
  for(const entry of others){const row=el("div",""),add=button("+",()=>{if(keys.length<10){keys.push(entry.id);draw()}});row.className="top10-row";add.disabled=busy||keys.length>=10;add.setAttribute("aria-label","Classer "+entry.snapshot?.label);const name=top10PlaceButton(entry,0,thumbObserver,known);name.disabled=busy;row.append(name,add);available.append(row)}list.scrollTop=scrollTop;
 }
 dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});draw();
}
function collectiveScores(){return topReady&&topCore?topCore.topScores(topRankings,sharedEntries):new Map()}

let sessionEpoch=0,retryTimer=null,retryCount=0;
function currentSession(user,token){return sharedUser===user&&sessionEpoch===token}
function stopFamilySession(){sessionEpoch++;clearTimeout(retryTimer);retryTimer=null;stopShared();stopPlaces();resetTop10()}
function retryFamily(user,token,error){
 if(!currentSession(user,token))return;
 if(["permission-denied","unauthenticated"].includes(error?.code)||retryCount>=5)return;
 if(retryTimer!==null)return;
 retryTimer=setTimeout(()=>{retryTimer=null;if(currentSession(user,token))connectFamily(user)},Math.min(30000,2000*2**retryCount++));
}
async function connectFamily(user){
 stopFamilySession();const token=sessionEpoch;
 sharedUser=user;sharedReady=false;placesReady=false;sharedEntries=[];remotePlaces=[];sharedProfiles=[];sharedPalette={};sharedBusy=false;
 refreshPlacesView();updateFamilyControls();
 if(!user)return;
 try{
 await refreshShared(user,token);if(!currentSession(user,token))return;connectTop10(user,token);
 stopPlaces=placesApi.observeFamilyPlaces(user,rows=>{if(!currentSession(user,token))return;remotePlaces=rows;placesReady=true;if(sharedReady)retryCount=0;refreshPlacesView()},error=>{if(!currentSession(user,token))return;placesReady=false;remotePlaces=[];refreshPlacesView();$("status").textContent="Lieux familiaux indisponibles : "+error.message;retryFamily(user,token,error)});
 stopShared=sharedApi.observeFamilyFavorites(user,entries=>{if(!currentSession(user,token))return;sharedEntries=entries;sharedReady=true;if(placesReady)retryCount=0;refreshPlacesView();updateFamilyControls()},error=>{if(!currentSession(user,token))return;sharedReady=false;sharedEntries=[];refreshPlacesView();updateFamilyControls();$("status").textContent="Synchronisation interrompue : "+error.message;retryFamily(user,token,error)});
 }catch(error){if(!currentSession(user,token))return;$("status").textContent="Favoris familiaux indisponibles : "+error.message;retryFamily(user,token,error)}
}
async function initShared(){if(!collaborative())return;try{sharedApi=await import("../js/firebase-family-favorites.js?v=1158");placesApi=await import("../js/firebase-family-places.js?v=1161");const auth=await import("../js/firebase-auth.js");auth.observeIdentity(user=>{retryCount=0;connectFamily(user)})}catch(e){$("status").textContent="Favoris familiaux indisponibles : "+e.message}}
let familyMemberFilter="",familyTop="",familyControls=null;
function compactIcon(button,name){const img=document.createElement("img");img.src="assets/icons/"+name+".svg";img.alt="";button.replaceChildren(img)}
function updateFamilyControls(){
 if(!collaborative())return;
 if(!familyControls){
  const member=el("button",""),trophy=el("button",""),menu=el("dialog",""),myTop=el("button",""),row=el("div","");
  member.id="familyMemberToggle";trophy.id="familyTopToggle";menu.id="familyFilterMenu";myTop.id="myTop10";row.id="familyRankingTools";row.hidden=true;row.setAttribute("role","group");row.setAttribute("aria-label","Classements et recommandations de la famille");
  for(const [button,name,label] of [[myTop,"top10","Mon Top 10"],[trophy,"trophy","Top famille"],[member,"members","Membres"]]){button.type="button";button.setAttribute("aria-label",label);compactIcon(button,name);button.append(el("span",label))}
  myTop.onclick=openMyTop10;row.append(myTop,trophy,member);document.body.append(menu);$("explorerSources").after(row);
  function choose(title,options,selected,apply){menu.replaceChildren(el("h3",title));menu.setAttribute("aria-label",title);for(const [value,label] of options){const button=el("button",(value===selected?"✓  ":"")+label);button.type="button";button.setAttribute("aria-pressed",String(value===selected));button.onclick=()=>{if(apply(value)===false)return;menu.close();updateFamilyControls();limit=40;render()};menu.append(button)}const close=el("button","Fermer");close.type="button";close.onclick=()=>menu.close();menu.append(close);if(!menu.open)menu.showModal()}
  member.onclick=()=>choose("Recommandations par membre",[["","Tous les membres"],...sharedProfiles.slice().sort((a,b)=>a.firstName.localeCompare(b.firstName,"fr")).map(p=>[p.uid,p.firstName])],familyMemberFilter,v=>{if(!v){familyMemberFilter="";personalTopUid="";mapInitialized=false;return}const name=sharedProfiles.find(p=>p.uid===v)?.firstName||"Membre";choose(name,[["favorites","Tous ses favoris"],["top","Son Top 10"]],personalTopUid===v?"top":familyMemberFilter===v?"favorites":"",mode=>{if(mode==="top"){activatePersonalTop(v)}else{familyMemberFilter=v;personalTopUid="";mapInitialized=false}});return false});
  trophy.onclick=()=>choose(topReady?"Les incontournables · points des Top 10":"Les incontournables · recommandations",[["","Désactiver le classement"],["5","Top 5"],["10","Top 10"],["20","Top 20"],["all","Tous"]],familyTop,v=>{familyTop=v;if(personalTopUid)familyMemberFilter="";personalTopUid="";mapInitialized=false});
  familyControls={member,trophy,menu,myTop,row};
 }
 const {member,trophy,menu,row}=familyControls;const hidden=!sharedReady||explorerSource!=="family";row.hidden=hidden;if(hidden&&menu.open)menu.close();
 if(!sharedProfiles.some(p=>p.uid===familyMemberFilter)){familyMemberFilter="";personalTopUid="";}
 member.title="Membres : "+(sharedProfiles.find(p=>p.uid===familyMemberFilter)?.firstName||"Tous")+(personalTopUid?" · Top 10":"");member.setAttribute("aria-label",member.title);member.setAttribute("aria-pressed",String(!!familyMemberFilter));
 trophy.title="Incontournables : "+(familyTop==="all"?"Tous":familyTop?"Top "+familyTop:"Désactivé");trophy.setAttribute("aria-label",trophy.title);trophy.setAttribute("aria-pressed",String(!!familyTop));
}
function familySelection(rows){
 if(!collaborative()||!sharedReady||explorerSource!=="family")return rows;
 if(personalRankingActive()){const ranks=personalRanks(personalTopUid);return rows.filter(r=>ranks.has(r.id)).sort((a,b)=>ranks.get(a.id)-ranks.get(b.id))}
 let result=familyMemberFilter?rows.filter(r=>favoriteMembers(r.id).includes(familyMemberFilter)):rows;
 if(familyTop){const scores=collectiveScores();result=result.filter(r=>favoriteMembers(r.id).length).sort((a,b)=>(scores.get(b.id)||0)-(scores.get(a.id)||0)||favoriteMembers(b.id).length-favoriteMembers(a.id).length||a.label.localeCompare(b.label,"fr")||a.id.localeCompare(b.id));if(familyTop!=="all")result=result.slice(0,Number(familyTop))}
 return result;
}
const lodgingPreferenceKey="ispagnac:explorer:lodging";
function lodgingScope(){return explorerMode&&!agendaMode&&explorerSource==="tour"}
function lodgingEnabled(){try{return localStorage.getItem(lodgingPreferenceKey)==="1"}catch{return false}}
function initialGroups(groups){return new Set([...groups].filter(g=>g!=="hebergements"||!lodgingScope()||lodgingEnabled()))}
function saveLodging(){if(lodgingScope()&&enabled.has("hebergements"))try{localStorage.setItem(lodgingPreferenceKey,activeGroups.has("hebergements")?"1":"0")}catch{}}
function applyExplorerSource(){updateFamilyControls();records=explorerSource==="family"?sharedRecords().filter(r=>!r.location||r.location.distanceKm<=Number($("radius").value)):tourRecords;enabled=new Set(records.flatMap(r=>r.taxonomy.groups));activeGroups=initialGroups(enabled);excludedTypes.clear();expandedGroups.clear();for(const id of ["sub","theme","audience","pets","internet"])$(id).value="";$("favorites").checked=false;categories();refreshFacets();paintShortcuts();limit=40;render()}
function selectExplorerSource(source){if(source!==explorerSource){mapInitialized=false;$("query").value="";$("category").value="";familyMemberFilter="";familyTop="";personalTopUid="";}explorerSource=source;$("favoriteToggle").hidden=source==="family";$("sourceTour").setAttribute("aria-pressed",String(source==="tour"));$("sourceFamily").setAttribute("aria-pressed",String(source==="family"));applyExplorerSource();if(source==="tour")expand()}

const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
let originMarker, originZone, map,markers,visibleRecords=[],mapZone="";let photoObserver,photoCache=new Map();
async function loadPhotoInto(box,r){try{const url=new URL(r.detail,base).href;let p=photoCache.get(url);if(!p){p=getJSON(url).catch(()=>getJSON(new URL(r.detail,localRoot)));photoCache.set(url,p);p.catch(()=>{if(photoCache.get(url)===p)photoCache.delete(url)})}const data=await p;if(!box.isConnected)return;window.TourismGallery.mountThumbnail(box,data.normalized,r.label)}catch{if(box.isConnected)box.textContent="Photo indisponible"}}
function observePhoto(box,r){if(!photoObserver)photoObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){photoObserver.unobserve(e.target);e.target.loadPhoto()}},{rootMargin:"100px"});const root=base;box.loadPhoto=async()=>{try{const url=new URL(r.detail,root).href;let p=photoCache.get(url);if(!p){p=getJSON(url);photoCache.set(url,p)}const data=await p;if(!box.isConnected)return;window.TourismGallery.mountThumbnail(box,data.normalized,r.label)}catch{box.textContent="Photo indisponible"}};photoObserver.observe(box)}
const origins={ispagnac:{coords:[44.371538,3.534206],name:"Ispagnac"},savignac:{coords:[43.48883,1.00875],name:"Château de Savignac-Mona — 51 rue de l’Église, 32130 Savignac-Mona"},jalberterie:{coords:[44.16,1.89],name:"Varen — Jalberterie"}};
function recenterOrigin(){const o=origins[$("zone").value];if(map&&o){map.setView(o.coords,14)}}
function drawMap(){
 if($("map").hidden||!window.L)return;
 if(!map){map=L.map("map",{preferCanvas:true}).setView(origins[$("zone").value].coords,10);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);markers=L.layerGroup().addTo(map);map.on("zoomend",drawMap);const control=L.control({position:"bottomright"});control.onAdd=()=>{const b=el("button","");b.id="recenterOrigin";b.className="origin-recenter";b.title="Recentrer sur le territoire";b.setAttribute("aria-label",b.title);const img=document.createElement("img");img.src="assets/icons/recenter.svg";img.alt="";b.append(img);L.DomEvent.disableClickPropagation(b);b.onclick=recenterOrigin;return b};control.addTo(map)}
 const o=origins[$("zone").value];if(!originMarker||originZone!==$("zone").value){if(originMarker){originMarker.unbindTooltip();originMarker.remove()}originZone=$("zone").value;const pin=el("span","");pin.className="origin-pin";const img=document.createElement("img");img.src="assets/icons/origin.svg";img.alt="";pin.append(img);originMarker=L.marker(o.coords,{icon:L.divIcon({className:"origin-marker",html:pin,iconSize:[40,40],iconAnchor:[20,40]}),zIndexOffset:1000}).addTo(map).bindTooltip(o.name,{permanent:true,direction:"top",className:"origin-label",offset:[0,-35]});}
 markers.clearLayers();
 const fav=ownFavorites(),bounds=[],ranks=personalRankingActive()?personalRanks(personalTopUid):new Map();
 const colors={restaurants:"#b45309",lieux:"#2563eb",itineraires:"#15803d",evenements:"#9333ea"};
 const buckets=new Map();const zoom=map.getZoom()||10;for(const r of visibleRecords){if(!r.location)continue;const p=[r.location.lat,r.location.lon];bounds.push(p);const xy=map.project(p,zoom),key=ranks.size||zoom>=17?r.id:Math.floor(xy.x/48)+":"+Math.floor(xy.y/48);const group=buckets.get(key)||[];group.push(r);buckets.set(key,group)}
 for(const group of buckets.values()){const r=group[0];const p=[r.location.lat,r.location.lon];if(group.length>1){const center=[group.reduce((s,x)=>s+x.location.lat,0)/group.length,group.reduce((s,x)=>s+x.location.lon,0)/group.length];const marker=L.marker(center,{icon:L.divIcon({className:"tourism-cluster",html:String(group.length),iconSize:[36,36]})}).addTo(markers);marker.on("click",()=>map.setView(center,Math.min(17,zoom+2)));continue;}
 const g=groupOf(r),pin=el("span","");pin.className="category-pin"+(fav.has(r.id)?" is-favorite":"");pin.style.backgroundColor=groupColors[g];pin.append(pictogram(g));const members=collaborative()&&sharedReady?favoriteMembers(r.id):[];if(members.length){pin.className="family-favorite-pin";pin.style.backgroundColor=favoriteColor(members);pin.replaceChildren(el("span","♥"));if(members.length>1)pin.append(el("small",String(members.length)));pin.title=favoriteNames(members)}
 if(ranks.has(r.id)){pin.className="personal-rank-pin";pin.style.backgroundColor=favoriteColor([personalTopUid]);pin.replaceChildren(el("span",String(ranks.get(r.id))))}
 const marker=L.marker(p,{icon:L.divIcon({className:"category-marker",html:pin,iconSize:[30,30],iconAnchor:members.length?[15,30]:[15,15]})}).addTo(markers);
 marker.bindTooltip(el("span",(ranks.has(r.id)?ranks.get(r.id)+". ":"")+r.label+(members.length?" — "+favoriteNames(members):"")));marker.on("click",()=>detail(r));
 }
 map.invalidateSize();
 if(bounds.length&&!mapInitialized){mapInitialized=true;map.fitBounds([...bounds,o.coords],{padding:[20,20],maxZoom:15});}
 else if(!mapInitialized){mapInitialized=true;map.setView(o.coords,10)}
}
$("mapToggle").onclick=()=>{if(!window.L){$("status").textContent="Carte indisponible : bibliothèque non chargée.";return}const show=$("map").hidden;$("map").hidden=!show;$("mapToggle").textContent=show?"Masquer la carte":"Afficher la carte";$("mapToggle").setAttribute("aria-expanded",String(show));if(show)drawMap()};
const sortLabels={near:"Du plus proche au plus éloigné",far:"Du plus éloigné au plus proche",az:"Ordre alphabétique A → Z",za:"Ordre alphabétique Z → A",fav:"Mes favoris en premier",popular:"Les plus recommandés"};
let sortButton=null,sortMenu=null;
function sortKey(){return "tourisme:sort:v1:"+$("zone").value+":"+explorerSource}
function selectedSort(){try{const v=localStorage.getItem(sortKey());if(Object.hasOwn(sortLabels,v))return v}catch{}return explorerSource==="family"?"az":"near"}
function sortExplorerRows(rows,mode,fav,counts){
 const alpha=(a,b)=>a.label.localeCompare(b.label,"fr",{sensitivity:"base",numeric:true})||String(a.id).localeCompare(String(b.id));
 const distance=(a,b,dir)=>{const x=a.location?.distanceKm,y=b.location?.distanceKm,ax=Number.isFinite(x),by=Number.isFinite(y);return ax&&by?dir*(x-y):ax?-1:by?1:0};
 return [...rows].sort((a,b)=>{switch(mode){case "near":return distance(a,b,1)||alpha(a,b);case "far":return distance(a,b,-1)||alpha(a,b);case "za":return -alpha(a,b);case "fav":return Number(fav.has(b.id))-Number(fav.has(a.id))||alpha(a,b);case "popular":return (counts.get(b.id)||0)-(counts.get(a.id)||0)||alpha(a,b);default:return alpha(a,b)}});
}
function updateSortControl(){if(!sortButton)return;sortButton.hidden=view==="map";if(view==="map"&&sortMenu.open)sortMenu.close();sortButton.title="Tri : "+sortLabels[selectedSort()]}
function setupSortControl(){
 if(!explorerMode||agendaMode)return;
 sortButton=el("button","");sortButton.type="button";sortButton.id="sortToggle";sortButton.setAttribute("aria-label","Trier les résultats");const img=document.createElement("img");img.src="assets/icons/sort.svg";img.alt="";sortButton.append(img);document.querySelector(".quick-search").append(sortButton);
 sortMenu=el("dialog","");sortMenu.id="sortMenu";sortMenu.setAttribute("aria-label","Trier les résultats");document.body.append(sortMenu);
 sortButton.onclick=()=>{sortMenu.replaceChildren(el("h3","Trier les résultats"));for(const [mode,label] of Object.entries(sortLabels)){const b=el("button",(mode===selectedSort()?"✓  ":"")+label);b.type="button";b.setAttribute("aria-pressed",String(mode===selectedSort()));b.onclick=()=>{try{localStorage.setItem(sortKey(),mode)}catch{}sortMenu.close();limit=40;render()};sortMenu.append(b)}const close=el("button","Fermer");close.onclick=()=>sortMenu.close();sortMenu.append(close);sortMenu.showModal()};updateSortControl();
}
function render(){
 updateSortControl();refreshFavoriteDetail();
 const personal=personalRankingActive(),ranks=personal?personalRanks(personalTopUid):new Map();document.body.dataset.personalRanking=String(personal);
 const fav=ownFavorites(),topPoints=familyTop?collectiveScores():new Map();
 $("dates").hidden=true;if($("dates").hidden){$("from").value="";$("to").value="";}
 const options={query:$("query").value,category:$("category").value,radius:Number($("radius").value),favoritesOnly:explorerSource!=="family"&&$("favorites").checked,favorites:fav};
 if(!$("dates").hidden){options.from=$("from").value;options.to=$("to").value}
 const sourceRows=personal?sharedRecords():explorerMode&&!agendaMode?(explorerSource==="family"?sharedRecords().filter(r=>!r.location||r.location.distanceKm<=options.radius):tourRecords):records;
 let list=personal?familySelection(sourceRows):familySelection(filterRecords(sourceRows,options).filter(r=>!agendaMode||eventDate(r,agendaFrom,agendaTo)).sort((a,b)=>agendaMode?eventDate(a,agendaFrom,agendaTo).localeCompare(eventDate(b,agendaFrom,agendaTo)):0));if(explorerMode&&!agendaMode&&view!=="map"&&!personal&&!(explorerSource==="family"&&familyTop)){const counts=new Map();for(const e of sharedEntries){if(!counts.has(e.placeId))counts.set(e.placeId,new Set());counts.get(e.placeId).add(e.ownerUid)}list=sortExplorerRows(list,selectedSort(),fav,new Map([...counts].map(([id,uids])=>[id,uids.size])))}visibleRecords=list;drawMap();
 $("count").textContent=(explorerSource==="family"&&familyTop?"Les incontournables de la famille · ":"")+list.length+(agendaMode?" événement(s)":" résultat(s)");
 if(personal){$("count").textContent="Top 10 de "+(sharedProfiles.find(p=>p.uid===personalTopUid)?.firstName||"moi")+" · "+list.length+" lieu(x)"+(!topReady?" · indisponible":view==="map"&&list.some(r=>!r.location)?" · "+list.filter(r=>!r.location).length+" sans coordonnées":"");const leave=el("button","Quitter le Top 10");leave.type="button";leave.className="exit-personal-top";leave.onclick=()=>{personalTopUid="";familyMemberFilter="";mapInitialized=false;updateFamilyControls();render()};$("count").append(leave)}
 photoObserver?.disconnect();$("results").replaceChildren();
 for(const r of list.slice(0,limit)){
  const row=el("div","");row.className="item";
  const name=el("button",r.label);name.className="name";if(ranks.has(r.id)){const badge=el("span",String(ranks.get(r.id)));badge.className="personal-rank-badge";badge.style.backgroundColor=favoriteColor([personalTopUid]);name.prepend(badge)}
  const tag=el("span",r.taxonomy.groups.map(c=>labels[c]||c).join(" · "));tag.className="category-tag";tag.prepend(pictogram(groupOf(r)));name.append(tag);if(agendaMode){const date=el("span",eventDate(r,agendaFrom,agendaTo).split("-").reverse().join("/"));date.className="event-date";name.prepend(date)}
  const dist=el("span",r.location?r.location.distanceKm+" km à vol d’oiseau":"Lieu non géolocalisé");dist.className="distance";name.append(dist);const members=collaborative()&&sharedReady?favoriteMembers(r.id):[];if(members.length){const info=el("span","♥ "+members.length+" · "+favoriteNames(members));info.className="family-favorite-info";info.style.color=favoriteColor(members);if(familyTop&&topReady){const points=topPoints.get(r.id)||0;info.textContent+=" · "+points+" pts Top 10"}name.append(info)}
  name.onclick=()=>detail(r);
  const star=el("button",fav.has(r.id)?"♥":"♡");star.className="star";star.setAttribute("aria-label","Basculer le favori "+r.label);star.setAttribute("aria-pressed",String(fav.has(r.id)));
  star.onclick=async()=>{try{await toggleFavorite(r);render()}catch(e){$("status").textContent=e.message||"Impossible d’enregistrer le favori."}};
  if(view==="list"&&explorerMode){row.classList.add("with-list-thumbnail");const thumb=el("button","");thumb.type="button";thumb.className="list-thumbnail";thumb.setAttribute("aria-label","Voir "+r.label);thumb.onclick=()=>detail(r);const fallback=()=>{thumb.replaceChildren(pictogram(groupOf(r)));thumb.classList.add("thumbnail-fallback");};fallback();if(r.detail){const photo=el("span","");photo.className="list-photo";thumb.append(photo);const observer=new MutationObserver(()=>{const img=photo.querySelector("img");if(img){img.addEventListener("load",()=>{thumb.classList.remove("thumbnail-fallback");},{once:true});if(img.complete&&img.naturalWidth)thumb.classList.remove("thumbnail-fallback");}else if(photo.textContent){thumb.classList.add("thumbnail-fallback");}});observer.observe(photo,{childList:true});observePhoto(photo,r);}row.append(thumb);}
  if(view==="grid"){const placeholder=el("div","Photo en attente");placeholder.className="photo-placeholder";row.append(placeholder);if(r.family){placeholder.textContent="Lieu familial";placeholder.classList.add("family-placeholder")}else observePhoto(placeholder,r)}row.onclick=()=>detail(r);name.onclick=e=>{e.stopPropagation();detail(r)};star.addEventListener("click",e=>e.stopPropagation());row.append(name);if(!r.family||collaborative())row.append(star);$("results").append(row);
 }
 $("more").hidden=list.length<=limit; $("resultScroll").hidden=view==="map"; paintActiveFilters();
}
let bandCache=new Map(),manifest=null,requestId=0,localRoot=null;
async function getJSON(url){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{const response=await fetch(url,{cache:"no-cache",signal:controller.signal});if(!response.ok)throw Error("HTTP "+response.status);return await response.json()}finally{clearTimeout(timer)}}
// Savignac: recalcul géodésique à partir du château (51 rue de l'Église).
// Les bandes sources ont été construites depuis une ancienne origine : charger
// l'ensemble des bandes avant de filtrer pour ne pas perdre les lieux proches.
function distanceFromSavignac(r){
 const loc=r.location||{},lat=Number(loc.lat),lon=Number(loc.lon);
 if(!Number.isFinite(lat)||!Number.isFinite(lon))return Infinity;
 const rad=Math.PI/180,dLat=(lat-43.48883)*rad,dLon=(lon-1.00875)*rad;
 const a=Math.sin(dLat/2)**2+Math.cos(43.48883*rad)*Math.cos(lat*rad)*Math.sin(dLon/2)**2;
 return 12742*Math.asin(Math.min(1,Math.sqrt(a)));
}
async function expand(){
 const token=epoch,request=++requestId,radius=Number($("radius").value),root=base;
 if(!manifest)return;
 $("status").textContent="Chargement…";
 try{
  const correctedSavignac=$("zone").value==="savignac";
  const wanted=correctedSavignac?manifest.bands:manifest.bands.filter(b=>b.maxKm<=radius);
  for(const b of wanted){
   if(!bandCache.has(b.maxKm)){
    const rows=await getJSON(new URL(b.file,root));
    if(token!==epoch||request!==requestId)return;
    if(!Array.isArray(rows)||rows.length!==b.count)throw Error("Segment incomplet");
    bandCache.set(b.maxKm,rows);
   }
  }
  if(token!==epoch||request!==requestId)return;
  tourRecords=wanted.flatMap(b=>bandCache.get(b.maxKm)).map(r=>correctedSavignac?{...r,location:{...r.location,distanceKm:distanceFromSavignac(r)}}:r).filter(r=>(!correctedSavignac||r.location.distanceKm<=radius)&&(!explorerMode||(agendaMode?isEvent(r):!isEvent(r))));records=explorerSource==="family"?sharedRecords().filter(r=>!r.location||r.location.distanceKm<=radius):tourRecords;if(explorerSource==="family"){applyExplorerSource();$("status").textContent="";return;}
  if(explorerMode){const available=new Set(records.flatMap(r=>r.taxonomy.groups));for(const g of available)if(!enabled.has(g)&&(g!=="hebergements"||!lodgingScope()||lodgingEnabled()))activeGroups.add(g);enabled=available;activeGroups=new Set([...activeGroups].filter(g=>available.has(g)))}
  const oldSub=$("sub").value,oldTheme=$("theme").value,oldAudience=$("audience").value,oldPets=$("pets").value,oldInternet=$("internet").value;
  categories();refreshFacets();paintShortcuts();
  for(const [id,value] of [["theme",oldTheme],["audience",oldAudience],["pets",oldPets],["internet",oldInternet]])if(!$(id).disabled&&[...$(id).options].some(o=>o.value===value))$(id).value=value;
  limit=40;render();$("status").textContent="";
 }catch(e){if(token===epoch&&request===requestId){if(root.href!==localRoot.href){await load(true);return}$("status").textContent="Erreur de chargement : "+e.message}}
}
async function load(forceLocal=false){
 mapInitialized=false;const token=++epoch,zone=$("zone").value;records=[];excludedTypes.clear();expandedGroups.clear();activeGroups=initialGroups(Object.keys(labels));for(const id of ["sub","theme","audience","pets","internet","from","to"])$(id).value="";limit=40;manifest=null;bandCache=new Map();document.body.dataset.zone=zone;
 let storage;try{storage=window.localStorage}catch{storage={getItem:()=>null,setItem:()=>{throw Error("Stockage indisponible")}}}
 store=favoritesStore(storage,zone);localRoot=new URL("../data/tourisme-index-60/"+zone+"/",document.baseURI);base=forceLocal===true?localRoot:new URL("https://didoun31770-ui.github.io/tourisme-mutualise/data/tourisme-index-60/"+zone+"/");render();$("status").textContent="Chargement…";
 try{const data=await getJSON(new URL("manifest.json",base));if(token!==epoch)return;if(!Array.isArray(data.bands)||data.bands.length!==7)throw Error("Manifest invalide");manifest=data;configure();refreshFacets();paintShortcuts();await expand()}catch(e){if(token===epoch){if(base.href!==localRoot.href){await load(true);return}$("status").textContent="Erreur de chargement : "+e.message}}
}
function refreshFavoriteDetail(){
 const state=activeFavoriteDetail;if(!state||!$("detail").open||!state.box.isConnected)return;
 const {r,box,button,info}=state,active=ownFavorites().has(r.id),members=sharedReady?favoriteMembers(r.id):[];
 button.replaceChildren();const img=document.createElement("img");img.src="assets/icons/"+(active?"heart-filled":"heart")+".svg";img.alt="";button.append(img,el("span",active?"Mon favori":"Ajouter aux favoris"));button.setAttribute("aria-pressed",String(active));button.disabled=!sharedReady||sharedBusy;
 info.textContent=sharedReady?(members.length?members.length+" recommandation(s) · "+favoriteNames(members):"Aucune recommandation familiale"):"Connexion familiale requise";
 info.style.color=members.length?favoriteColor(members):"";
}
function mountFavoriteDetail(body,r){
 if(!collaborative())return;
 const box=el("section",""),button=el("button",""),info=el("p","");box.className="family-detail-favorites";button.type="button";button.className="family-detail-heart";info.className="family-favorite-info";box.append(button,info);body.insertBefore(box,body.children[1]||null);activeFavoriteDetail={r,box,button,info};refreshFavoriteDetail();
 button.onclick=async()=>{button.disabled=true;try{await toggleFavorite(r);refreshFavoriteDetail()}catch(e){info.textContent=e.message||"Enregistrement impossible"}finally{button.disabled=!sharedReady||sharedBusy}};
}
// Fiche dans une iframe : ne jamais charger Google ou un site tiers dans cette iframe.
function detailCoordinates(record){
 const {lat,lon}=record?.location||{};
 return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?[lat,lon]:null;
}
function detailWebsite(value){
 if(typeof value!=="string")return null;
 try{const u=new URL(value);return (u.protocol==="https:"||u.protocol==="http:")&&!u.username&&!u.password?u.href:null}catch{return null}
}
function detailPhone(value){
 if(typeof value!=="string")return null;
 const n=value.trim().replace(/[\s().-]/g,"");
 return /^\+?\d{5,15}$/.test(n)?n:null;
}
function detailActionIcon(node,key,label){
 node.replaceChildren();const img=document.createElement("img");img.src="assets/icons/"+key+".svg";img.alt="";node.append(img,el("span",label));node.setAttribute("aria-label",label);return node;
}
function detailExternalLink(title,url,key){
 const a=el("a","");a.href=url;a.className="action";
 if(url.startsWith("tel:"))a.target="_top";else{a.target="_blank";a.rel="noopener noreferrer"}
 return key?detailActionIcon(a,key,title):(a.textContent=title,a);
}
function centerDetailOnMap(record){
 const coords=detailCoordinates(record);
 if(!coords||!window.L){const body=$("body");let notice=body.querySelector(".detail-map-notice");if(!notice){notice=el("p","");notice.className="detail-map-notice";notice.setAttribute("role","status");body.append(notice)}notice.textContent="Carte indisponible pour le moment. Réessaie plus tard.";return}
 $("detail").close();setView("map");
 if(map){map.invalidateSize();map.setView(coords,17,{animate:false});}
}
function appendDetailLocation(actions,record,openedFrom){
 const coords=detailCoordinates(record);if(!coords)return;
 actions.append(detailExternalLink("Itinéraire","https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(coords.join(",")),"navigation"));
 if(openedFrom!=="grid"&&openedFrom!=="list")return;
 const center=detailActionIcon(el("button",""),"location","Localiser");center.type="button";center.className="action";center.title="Recentrer la carte Ispagnac sur ce lieu";center.onclick=()=>centerDetailOnMap(record);actions.append(center);
}
let detailRevision=0;
async function detail(r,openedFrom=view){
 const rev=++detailRevision;const stillOpen=()=>rev===detailRevision&&$("detail").open;
 activeFavoriteDetail=null;
 if(r.family){const body=$("body");body.replaceChildren(el("h2",r.label),el("p",r.detail?"Recommandations familiales":"Informations conservées dans les recommandations familiales"));for(const n of r.notes||[])body.append(el("p",String(n.by||"Membre")+" : "+String(n.text||"")));if(!$("detail").open)$("detail").showModal();$("detail").scrollTop=0;const actions=el("div","");actions.className="actions detail-actions";appendDetailLocation(actions,r,openedFrom);if(actions.children.length)body.insertBefore(actions,body.children[1]||null);if(openedFrom!=="top10")mountFavoriteDetail(body,r);return;}
 const body=$("body");body.replaceChildren(el("h2",r.label),el("p","Chargement…"));if(!$("detail").open)$("detail").showModal();$("detail").scrollTop=0;
 try{let data;try{data=await getJSON(new URL(r.detail,base))}catch(e){if(!stillOpen()||base.href===localRoot.href)throw e;data=await getJSON(new URL(r.detail,localRoot))}if(!stillOpen())return;const f=data.normalized;body.replaceChildren(el("h2",r.label),el("p",f.description||f.shortDescription||"Description indisponible"));
 for(const p of f.periods||[])body.append(el("p",p.start+" – "+p.end));
 const dateText=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v.split("-").reverse().join("/"): "";
 const periods=(f.openingHoursRaw||[]).map(h=>[dateText(h.validFrom),dateText(h.validThrough)]).filter(p=>p.some(Boolean));
 if(periods.length){body.append(el("h3","Périodes d’ouverture"));for(const [start,end] of periods)body.append(el("p",[start?"Du "+start:"",end?"au "+end:""].filter(Boolean).join(" ")));body.append(el("small","Les heures quotidiennes restent à confirmer auprès de l’établissement."))}
 const values=v=>Array.isArray(v)?v.flatMap(values):typeof v==="number"||typeof v==="string"?[String(v)]:[];
 const prices=[];
 for(const offer of f.offersRaw||[])for(const p of offer.priceSpecification||[]){
 const min=values(p.minPrice).filter(x=>/^\d+(?:[.,]\d+)?$/.test(x)),max=values(p.maxPrice).filter(x=>/^\d+(?:[.,]\d+)?$/.test(x));
 if(!min.length&&!max.length)continue;
 const currency=p.priceCurrency==="EUR"?"€":typeof p.priceCurrency==="string"?p.priceCurrency:"";
 const name=typeof p.name?.["@fr"]==="string"?p.name["@fr"]:"Tarif indicatif";
 const fmt=x=>x.replace(".",",");prices.push([name,(min.length&&max.length&&min.join()===max.join()?min.map(fmt).join(" / "):[min.length?(max.length?"":"Dès ")+min.map(fmt).join(" / "):"",max.length?(min.length?"":"Jusqu’à ")+max.map(fmt).join(" / "):""].filter(Boolean).join(" – "))+" "+currency]);
 }
 if(prices.length){body.append(el("h3","Tarifs communiqués"));for(const [name,value] of new Map(prices.map(p=>[p.join("|"),p])).values()){const line=el("div","");line.className="price-line";line.append(el("span",name),el("strong",value));body.append(line)}body.append(el("small","Tarifs indicatifs, à confirmer auprès du prestataire."))}

 const categoryLine=el("p",r.taxonomy.groups.map(g=>labels[g]||g).join(" · "));categoryLine.prepend(pictogram(groupOf(r)));body.append(categoryLine);
 const actions=el("div","");actions.className="actions detail-actions";
 const favorite=el("button","");const updateFavorite=active=>{detailActionIcon(favorite,active?"heart-filled":"heart","Favori");favorite.setAttribute("aria-pressed",String(active));favorite.setAttribute("aria-label",active?"Retirer des favoris":"Ajouter aux favoris")};
 favorite.onclick=async()=>{try{const values=await toggleFavorite(r);updateFavorite(values.has(r.id));render()}catch(e){favorite.textContent=e.message||"Enregistrement impossible"}};
 updateFavorite(ownFavorites().has(r.id));if(!collaborative())actions.append(favorite);
 appendDetailLocation(actions,r,openedFrom);
 const phones=new Map();for(const phone of Array.isArray(f.phones)?f.phones:[]){const number=detailPhone(phone);if(number&&!phones.has(number))phones.set(number,phone);else if(!number&&typeof phone==="string")body.append(el("p",phone))}
 if(phones.size===1){const [number,label]=phones.entries().next().value;actions.append(detailExternalLink("Appeler","tel:"+number,"phone"));const contact=el("p","Téléphone : ");contact.append(detailExternalLink(label,"tel:"+number));body.append(contact)}
 if(phones.size>1){const call=detailActionIcon(el("button",""),"phone","Appeler"),choices=el("section","");call.type="button";choices.className="phone-choices";choices.hidden=true;choices.append(el("h3","Choisir un numéro"));for(const [number,label] of phones)choices.append(detailExternalLink(label,"tel:"+number));call.setAttribute("aria-expanded","false");call.onclick=()=>{choices.hidden=!choices.hidden;call.setAttribute("aria-expanded",String(!choices.hidden))};actions.append(call);body.insertBefore(choices,body.children[1]||null)}
 body.insertBefore(actions,body.children[1]||null);if(openedFrom!=="top10")mountFavoriteDetail(body,r);
 for(const address of f.addresses||[]){const line=[address.postalCode,address.addressLocality].filter(x=>typeof x==="string").join(" ");if(line)body.append(el("p",line))}

 const websites=[...new Set((Array.isArray(f.websites)?f.websites:[]).map(detailWebsite).filter(Boolean))];
 for(const url of websites){actions.append(detailExternalLink("Site web",url,"globe"));body.append(el("p",""),detailExternalLink(url,url))}
 try{window.TourismGallery?.mount(body,f,r.label)}catch(e){console.warn("Galerie",e)}
 }catch(e){if(!stillOpen())return;body.append(el("p","Chargement incomplet : "+e.message));if(openedFrom!=="top10"&&collaborative()&&!body.querySelector(".family-detail-favorites"))mountFavoriteDetail(body,r)}
}
for(const id of ["query","favorites","from","to","sub"])$(id).addEventListener("input",()=>{limit=40;render()});
$("radius").onchange=()=>{if(explorerSource==="family")applyExplorerSource();else expand()};$("zone").onchange=load;$("more").onclick=()=>{limit+=40;render()};$("close").onclick=()=>$("detail").close();
function refreshFacets(){for(const [id,key] of [["theme","themes"],["audience","audiences"]]){const s=$(id),previous=s.value;s.replaceChildren(new Option("Toutes",""));for(const t of facets(records.filter(r=>r.taxonomy.groups.some(g=>activeGroups.has(g))),key))s.add(new Option(t.label+" ("+t.count+")",t.key));s.value=[...s.options].some(o=>o.value===previous)?previous:""}}
for(const id of ["pets","internet","theme","audience"])$(id).onchange=()=>{limit=40;render()};

const advancedLabels={theme:"Thématique",audience:"Clientèle",pets:"Animaux acceptés",internet:"Accès Internet"};
function configureAdvanced(){
 const key="tourisme:advanced:v1:"+$("zone").value;
 let hidden=[];try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v))hidden=v.filter(x=>Object.hasOwn(advancedLabels,x))}catch{}
 const panel=$("settings");
 
 panel.append(el("h3","Filtres avancés"));
 const checks=[];
 function apply(){
  for(const id of Object.keys(advancedLabels)){
   const control=$(id),off=hidden.includes(id);
   control.closest("label").hidden=off;
   control.disabled=off;
   if(off)control.value="";
  }
  $("advancedPanel").hidden=hidden.length===Object.keys(advancedLabels).length;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(hidden))}catch{$("status").textContent="Paramètres non enregistrés"}apply();limit=40;render()}
 for(const [id,name] of Object.entries(advancedLabels)){
  const label=el("label",""),check=document.createElement("input");check.type="checkbox";check.checked=!hidden.includes(id);checks.push(check);
  check.onchange=()=>{hidden=hidden.filter(x=>x!==id);if(!check.checked)hidden.push(id);save()};
  label.append(check,document.createTextNode(name));panel.append(label);
 }
 const reset=el("button","Réactiver tous les filtres");reset.type="button";reset.onclick=()=>{hidden=[];for(const c of checks)c.checked=true;enabled=new Set(Object.keys(labels));try{localStorage.setItem("tourisme:categories:v1:"+$("zone").value,JSON.stringify([...enabled]))}catch{}save();configure();paintShortcuts();render()};panel.append(reset);apply();
}

function setupShortcuts(){shortcuts=["patrimoine","sports","restaurants"];try{const s=JSON.parse(localStorage.getItem("tourisme:shortcuts:v93:"+$("zone").value));if(Array.isArray(s))shortcuts=[...new Set(s.filter(g=>Object.hasOwn(labels,g)))]}catch{};paintShortcuts();const panel=$("settings");const section=el("section","");section.id="shortcutSettings";panel.append(section);function save(){try{localStorage.setItem("tourisme:shortcuts:v93:"+$("zone").value,JSON.stringify(shortcuts))}catch{}paintShortcuts();draw()}function draw(){section.replaceChildren(el("h3","Raccourcis permanents"));for(const g of [...shortcuts,...Object.keys(labels).filter(g=>!shortcuts.includes(g))]){const row=el("div",""),l=el("label",""),c=document.createElement("input");row.className="shortcut-setting";c.type="checkbox";c.checked=shortcuts.includes(g);c.onchange=()=>{shortcuts=c.checked?[...shortcuts,g]:shortcuts.filter(x=>x!==g);save()};l.append(c,document.createTextNode(labels[g]));row.append(l);if(c.checked){for(const [delta,label] of [[-1,"Monter"],[1,"Descendre"]]){const b=el("button",delta<0?"↑":"↓");b.type="button";b.setAttribute("aria-label",label+" "+labels[g]);const i=shortcuts.indexOf(g);b.disabled=i+delta<0||i+delta>=shortcuts.length;b.onclick=()=>{[shortcuts[i],shortcuts[i+delta]]=[shortcuts[i+delta],shortcuts[i]];save()};row.append(b)}}section.append(row)}}draw()}
function paintShortcuts(){
 const panel=$("others");panel.replaceChildren();
 const update=()=>{paintShortcuts();refreshFacets();limit=40;render()};
 const actions=el("div","");actions.className="tree-actions";
 for(const [name,on] of [["Tout cocher",true],["Tout décocher",false]]){const b=el("button",name);b.onclick=()=>{activeGroups=new Set(on?enabled:[]);saveLodging();excludedTypes.clear();expandedGroups.clear();update()};actions.append(b)}panel.append(actions);
 for(const [g,name] of Object.entries(labels)){
 if(agendaMode&&g!=="evenements")continue;
 if(explorerMode&&!records.some(r=>r.taxonomy.groups.includes(g)))continue;
 const types=[...new Set(records.filter(r=>r.taxonomy.groups.includes(g)&&(!agendaMode||eventDate(r,agendaFrom,agendaTo))).flatMap(recordTypes))].filter(t=>!agendaMode||["Concert","Festival","CulturalEvent","MusicEvent","ShowEvent","SportsEvent","SaleEvent","SocialEvent","TraditionalCelebration","Exhibition","Market","Theater","Cinema","Opera"].includes(t)).sort((a,b)=>(typeLabels[a]||a).localeCompare(typeLabels[b]||b,"fr"));
 const off=excludedTypes.get(g)||new Set(),row=el("div",""),l=el("label",""),c=document.createElement("input");row.className="tree-row";c.type="checkbox";c.checked=activeGroups.has(g);c.indeterminate=c.checked&&types.some(t=>off.has(t));c.onchange=()=>{if(c.checked)activeGroups.add(g);else{activeGroups.delete(g);expandedGroups.delete(g)}excludedTypes.delete(g);saveLodging();update()};l.append(c,pictogram(g),document.createTextNode(name));row.append(l);
 if(activeGroups.has(g)&&types.length){const toggle=el("button",expandedGroups.has(g)?"⌃":"⌄");toggle.setAttribute("aria-label","Sous-catégories "+name);toggle.setAttribute("aria-expanded",String(expandedGroups.has(g)));toggle.onclick=()=>{if(expandedGroups.has(g))expandedGroups.delete(g);else expandedGroups.add(g);paintShortcuts()};row.append(toggle)}panel.append(row);
 if(activeGroups.has(g)&&expandedGroups.has(g)){const children=el("div","");children.className="tree-children";for(const t of types){const l=el("label",""),c=document.createElement("input");c.type="checkbox";c.checked=!off.has(t);c.onchange=()=>{if(c.checked)off.delete(t);else off.add(t);excludedTypes.set(g,off);update()};l.append(c,document.createTextNode(typeLabels[t]||t));children.append(l)}panel.append(children)}
 }
 const close=el("button","Afficher les résultats");close.className="tree-close";close.onclick=()=>{$("others").hidden=true;$("otherToggle").setAttribute("aria-expanded","false");if(map)requestAnimationFrame(()=>map.invalidateSize())};panel.append(close);
 const categoryButton=$("otherToggle"),categoryActive=activeGroups.size!==enabled.size||!!excludedTypes.size;const categoryLabel="Catégories ("+(categoryActive?activeGroups.size:"Toutes")+")";if(explorerMode&&!agendaMode){compactIcon(categoryButton,"categories");categoryButton.title=categoryLabel;categoryButton.setAttribute("aria-label",categoryLabel);categoryButton.setAttribute("aria-pressed",String(categoryActive))}else categoryButton.textContent=categoryLabel;subtypes();
}
$("otherToggle").onclick=()=>{$("others").hidden=!$("others").hidden};
function setView(v){view=v;document.body.dataset.view=v;$("map").hidden=v!=="map";$("results").hidden=v==="map";document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===v)));render()}
document.querySelectorAll("button[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));document.body.dataset.view="map";$("results").hidden=true;const requestedZone=new URLSearchParams(location.search).get("zone");if(["ispagnac","savignac","jalberterie"].includes(requestedZone))$("zone").value=requestedZone;$("zone").closest("label").hidden=true;const siteTitle={ispagnac:"ISPAGNAC",savignac:"CHÂTEAU DE SAVIGNAC-MONA",jalberterie:"DOMAINE DE LA JALBERTERIE"}[$("zone").value];document.querySelector(".hero h1").textContent=siteTitle;document.title=siteTitle+" — Découvrir les environs";load();

function showFilterPanel(show){$("filterPanel").hidden=!show;$("filterToggle").setAttribute("aria-expanded",String(show));if(show){$("others").hidden=true;$("otherToggle").setAttribute("aria-expanded","false");$("settings").hidden=true;}if(map&&!$("map").hidden)requestAnimationFrame(()=>map.invalidateSize())}
$("filterToggle").onclick=()=>showFilterPanel($("filterPanel").hidden);$("filterClose").onclick=()=>showFilterPanel(false);$("headerSettings").onclick=()=>{const show=$("filterPanel").hidden;showFilterPanel(show);$("others").hidden=true;$("searchPanel").hidden=true;$("otherToggle").setAttribute("aria-expanded","false");$("searchToggle").setAttribute("aria-expanded","false")};$("otherToggle").onclick=()=>{const show=$("others").hidden;if(show&&agendaMode){expandedGroups.add("evenements");paintShortcuts()}$("searchPanel").hidden=true;showFilterPanel(false);$("others").hidden=!show;$("settings").hidden=true;$("otherToggle").setAttribute("aria-expanded",String(show));if(map&&!$("map").hidden)requestAnimationFrame(()=>map.invalidateSize())};

$("favoriteToggle").onclick=()=>{$("favorites").checked=!$("favorites").checked;limit=40;render()};
function paintActiveFilters(){const bar=$("activeFilters");bar.replaceChildren();const f=$("favoriteToggle");f.textContent=$("favorites").checked?"♥":"♡";f.setAttribute("aria-pressed",String($("favorites").checked));const chip=(label,clear)=>{const b=el("button",label+" ×");b.type="button";b.onclick=()=>{clear();limit=40;render()};bar.append(b)};if(activeGroups.size!==enabled.size)for(const g of activeGroups)chip(labels[g],()=>{activeGroups.delete(g);if(!activeGroups.size)activeGroups=initialGroups(enabled);saveLodging();paintShortcuts();refreshFacets()});for(const id of ["sub","theme","audience","pets","internet","from","to","query"]){const n=$(id);if(n.value&&(!["from","to"].includes(id)||!$("dates").hidden))chip(n.selectedOptions?.[0]?.textContent||n.value,()=>n.value="")}if($("favorites").checked)chip("Favoris",()=>$("favorites").checked=false);if(bar.children.length){const b=el("button","Réinitialiser");b.onclick=()=>{if(lodgingScope())try{localStorage.removeItem(lodgingPreferenceKey)}catch{}activeGroups=initialGroups(enabled);for(const id of ["sub","theme","audience","pets","internet","from","to","query"])$(id).value="";$("favorites").checked=false;paintShortcuts();refreshFacets();limit=40;render()};bar.append(b)}}

$("searchToggle").onclick=()=>{const show=$("searchPanel").hidden;showFilterPanel(false);$("others").hidden=true;$("otherToggle").setAttribute("aria-expanded","false");$("searchPanel").hidden=!show;$("searchToggle").setAttribute("aria-expanded",String(show));if(show)$("query").focus()};$("searchClose").onclick=()=>{$("searchPanel").hidden=true;$("searchToggle").setAttribute("aria-expanded","false");if(map)requestAnimationFrame(()=>map.invalidateSize())};$("query").addEventListener("input",()=>$("searchToggle").setAttribute("aria-pressed",String(!!$("query").value)));

if(explorerMode){document.body.classList.add("embedded-explorer");try{const p=parent.document.documentElement;const cs=parent.getComputedStyle(p);for(const [a,b] of [["--explorer-main","--main"],["--explorer-bg","--bg"],["--explorer-surface","--surface"],["--explorer-ink","--ink"],["--explorer-on-main","--on-main"]]){const v=cs.getPropertyValue(b).trim();if(v)document.documentElement.style.setProperty(a,v)}document.documentElement.dataset.hostPalette=p.dataset.palette||""}catch{}$("explorerSources").hidden=false;$("sourceTour").onclick=()=>selectExplorerSource("tour");$("sourceFamily").onclick=()=>selectExplorerSource("family");if(new URLSearchParams(location.search).get("source")==="family")selectExplorerSource("family");}

function addExplorerPlace(){
 const dialog=document.createElement("dialog");const form=document.createElement("form");form.method="dialog";
 const name=document.createElement("input");name.required=true;name.placeholder="Nom du lieu";name.setAttribute("aria-label","Nom du lieu");
 const cat=document.createElement("select");for(const c of Object.keys(familyTaxonomy))cat.add(new Option(c,c));
 const note=document.createElement("textarea");note.required=true;note.placeholder="Votre recommandation";note.setAttribute("aria-label","Votre recommandation");
 const position=el("p","Sans coordonnées pour le moment");let coords=null;
 const gps=el("button","Utiliser ma position");gps.type="button";gps.onclick=()=>{if(!navigator.geolocation){position.textContent="GPS indisponible";return}navigator.geolocation.getCurrentPosition(p=>{coords={lat:p.coords.latitude,lng:p.coords.longitude};position.textContent="Position enregistrée"},()=>position.textContent="Position indisponible")};
 const center=el("button","Utiliser le centre de la carte");center.type="button";center.onclick=()=>{if(!map)return;const p=map.getCenter();coords={lat:p.lat,lng:p.lng};position.textContent="Centre de la carte sélectionné"};
 const save=el("button","Enregistrer");save.type="submit";const cancel=el("button","Annuler");cancel.type="button";cancel.onclick=()=>dialog.close();
 form.append(el("h2","Ajouter un lieu"),name,cat,note,gps,center,position,save,cancel);dialog.append(form);document.body.append(dialog);
 dialog.addEventListener("close",()=>dialog.remove());form.onsubmit=async e=>{e.preventDefault();if(form.dataset.saving)return;form.dataset.saving="1";try{const d=JSON.parse(localStorage.getItem("ispagnac")||"null");if(!collaborative()&&(!d||!Array.isArray(d.places)))throw Error("Ouvrez d’abord le portail");if(!name.value.trim()||!note.value.trim())throw Error("Nom et recommandation requis");if((collaborative()?remotePlaces.filter(p=>p.id!==form.dataset.familyId).map(p=>({name:p.label})):d.places).some(p=>String(p.name).trim().toLowerCase()===name.value.trim().toLowerCase()))throw Error("Ce lieu existe déjà");const familyId=form.dataset.familyId||(form.dataset.familyId=crypto.randomUUID());const newPlace={...coords,familyId,name:name.value.trim(),cat:cat.value,notes:[{by:d?.name||"Membre",text:note.value.trim(),date:new Date().toLocaleDateString("fr")}]};if(collaborative()){if(!sharedReady||!sharedUser||!placesReady)throw Error("Connexion aux lieux familiaux indisponible");const user=sharedUser;await placesApi.createFamilyPlace(user,{...newPlace,note:note.value.trim()});if(sharedUser!==user)throw Error("Session modifiée");const [g,t]=familyTaxonomy[newPlace.cat]||["autres","PlaceOfInterest"];try{await sharedApi.setFamilyFavorite(user,{id:"family:"+familyId,label:newPlace.name,taxonomy:{groups:[g],sourceTypes:[t]},location:{lat:newPlace.lat,lon:newPlace.lng}},true)}catch(err){if(sharedUser!==user)throw Error("Session modifiée");position.textContent="Lieu enregistré. Favori non enregistré : "+err.message;return}}if(!collaborative()){d.places.push(newPlace);localStorage.setItem("ispagnac",JSON.stringify(d));parent.postMessage({type:"ispagnac-places-updated"},location.origin)}else await refreshShared();selectExplorerSource("family");dialog.close()}catch(err){position.textContent=err.message}finally{delete form.dataset.saving}};dialog.showModal();
}
if(explorerMode&&!agendaMode){const add=el("button","＋");add.id="explorerAdd";add.type="button";add.setAttribute("aria-label","Ajouter un lieu");add.title="Ajouter un lieu";add.onclick=addExplorerPlace;$("otherToggle").after(add)}

if(agendaMode){
 $("explorerSources").hidden=true;
 const bar=el("div","");bar.id="agendaPeriods";
 const preset=document.createElement("select");preset.setAttribute("aria-label","Période");for(const [v,t] of [["0","Aujourd’hui"],["1","Demain"],["weekend","Ce week-end"],["7","7 prochains jours"],["15","15 prochains jours"],["21","3 prochaines semaines"],["30","30 prochains jours"],["custom","Dates personnalisées"]])preset.add(new Option(t,v));preset.value="7";
 const from=document.createElement("input"),to=document.createElement("input");for(const [n,t] of [[from,"Du"],[to,"Au"]]){n.type="date";n.min=localDay(new Date());n.setAttribute("aria-label",t)}from.value=agendaFrom;to.value=agendaTo;
 function apply(){to.min=from.value||localDay(new Date());if(!from.value||!to.value||from.value<localDay(new Date())||to.value<from.value){to.setCustomValidity("Choisissez une période future valide");to.reportValidity();return}to.setCustomValidity("");agendaFrom=from.value;agendaTo=to.value;limit=40;paintShortcuts();render()}
 preset.onchange=()=>{if(preset.value==="custom")return;const a=new Date(),b=new Date(a);if(preset.value==="weekend"){a.setDate(a.getDate()+(a.getDay()===0?0:(6-a.getDay()+7)%7));b.setTime(a.getTime());if(a.getDay()===6)b.setDate(b.getDate()+1)}else if(preset.value==="1"){a.setDate(a.getDate()+1);b.setTime(a.getTime())}else b.setDate(b.getDate()+Math.max(0,Number(preset.value)-1));from.value=localDay(a);to.value=localDay(b);apply()};
 from.onchange=()=>{preset.value="custom";to.min=from.value;if(to.value<from.value)to.value=from.value;apply()};to.onchange=()=>{preset.value="custom";apply()};const stay=document.createElement("select");stay.setAttribute("aria-label","Pendant mon séjour");stay.add(new Option("Pendant mon séjour",""));try{const d=JSON.parse(localStorage.getItem("ispagnac")||"{}");for(const b of list(d.bookings)){if(b.by!==d.name||b.end<localDay(new Date())||!b.start||!b.end||/annul|refus/i.test(b.status||""))continue;stay.add(new Option(b.start+" → "+b.end+" · "+(b.status||""),JSON.stringify([b.start,b.end])))}}catch{}stay.onchange=()=>{if(!stay.value)return;const [a,b]=JSON.parse(stay.value);from.value=a<localDay(new Date())?localDay(new Date()):a;to.value=b;preset.value="custom";apply()};const summary=el("button","");summary.type="button";summary.className="agenda-summary";
 const cal=document.createElement("dialog");cal.className="agenda-calendar";let cursor=new Date(agendaFrom+"T12:00:00"),first="",last="";
 const display=v=>new Date(v+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
 function syncSummary(){const a=new Date(agendaFrom+"T12:00:00"),b=new Date(agendaTo+"T12:00:00");summary.textContent=(agendaFrom===agendaTo?display(agendaFrom):a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()?a.getDate()+" – "+display(agendaTo):display(agendaFrom)+" – "+display(agendaTo))+" ▾"}
 function drawCalendar(){cal.replaceChildren();const head=el("div","");head.className="calendar-head";const prev=el("button","‹"),next=el("button","›");prev.onclick=()=>{cursor.setMonth(cursor.getMonth()-1);drawCalendar()};next.onclick=()=>{cursor.setMonth(cursor.getMonth()+1);drawCalendar()};head.append(prev,el("strong",cursor.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})),next);cal.append(head);const grid=el("div","");grid.className="calendar-days";for(const w of ["L","M","M","J","V","S","D"])grid.append(el("span",w));const y=cursor.getFullYear(),m=cursor.getMonth();for(let i=0;i<(new Date(y,m,1).getDay()+6)%7;i++)grid.append(el("span",""));for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const v=localDay(new Date(y,m,i)),b=el("button",String(i));b.disabled=v<localDay(new Date());b.className=v===first||v===last?"endpoint":first&&last&&v>first&&v<last?"in-range":"";b.onclick=()=>{if(!first||last){first=v;last=""}else{last=v;if(last<first)[first,last]=[last,first]}drawCalendar()};grid.append(b)}cal.append(grid);const footer=el("div","");footer.className="calendar-head";const cancel=el("button","Annuler"),ok=el("button","Valider");cancel.onclick=()=>cal.close();ok.disabled=!first;ok.onclick=()=>{from.value=first;to.value=last||first;preset.value="custom";stay.value="";apply();syncSummary();cal.close()};footer.append(cancel,ok);cal.append(footer)}
 function openCalendar(){cursor=new Date(agendaFrom+"T12:00:00");cursor.setDate(1);first=agendaFrom;last=agendaTo;drawCalendar();cal.showModal()}
 summary.onclick=()=>openPeriods();const oldPreset=preset.onchange;preset.onchange=()=>{if(preset.value==="custom")openCalendar();else{oldPreset();stay.value="";syncSummary()}};const oldStay=stay.onchange;stay.onchange=()=>{oldStay();syncSummary()};syncSummary();const periods=document.createElement("dialog");periods.className="agenda-calendar agenda-period-picker";summary.setAttribute("aria-haspopup","dialog");
 async function openPeriods(){periods.replaceChildren();periods.append(el("strong","Choisir une période"));for(const opt of preset.options){const b=el("button",opt.text);b.type="button";b.onclick=()=>{periods.close();preset.value=opt.value;preset.onchange()};periods.append(b)}periods.append(el("strong","Séjours familiaux"));const section=el("div","Chargement des séjours…");periods.append(section);const close=el("button","Fermer");close.onclick=()=>periods.close();periods.append(close);periods.showModal();const token=Symbol();periods.loadToken=token;try{let rows=[];if(collaborative()){if(!sharedUser)throw Error("Connectez-vous pour consulter les séjours");const user=sharedUser;const api=await import("../js/firebase-family-stays.js");const profiles=await import("../js/firebase-family-profiles.js");const [entries,names]=await Promise.all([api.readCalendar(user),profiles.readFamilyNames(user)]);if(sharedUser!==user)return;rows=entries.map(e=>({start:e.start,end:e.end,label:(names[e.ownerUid]||"Membre")+" · "+(e.status==="project"?"Projet":"Confirmé")}))}else{rows=Array.from(stay.options).slice(1).map(o=>{const [start,end]=JSON.parse(o.value);return {start,end,label:o.text}})}if(periods.loadToken!==token||!periods.open)return;section.replaceChildren();if(!rows.length)section.textContent="Aucun séjour à venir";for(const e of rows){const b=el("button",e.label+" · "+display(e.start)+" – "+display(e.end));b.onclick=()=>{from.value=e.start<localDay(new Date())?localDay(new Date()):e.start;to.value=e.end;preset.value="custom";apply();syncSummary();periods.close()};section.append(b)}}catch(e){if(periods.loadToken===token&&periods.open)section.textContent="Séjours indisponibles : "+e.message}}
 bar.append(summary);document.body.append(cal,periods);$("explorerSources").after(bar);setView("grid");
}

setupSortControl();initShared();
window.addEventListener('pagehide',()=>stopFamilySession());
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

