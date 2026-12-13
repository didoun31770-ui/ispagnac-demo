import {url,esc,btn,options,download,link} from './ui.js'
import {analyze,align,snap,usable,ports} from './geometry.js'
import {validBoard} from './storage.js'
const now=()=>new Date().toISOString()
const uid=()=>crypto.randomUUID()
const fmt=x=>(x/1000).toFixed(3).replace('.',',')
const cm=x=>+(x/10).toFixed(2)
const status={nominal:'Nominale',estimated:'Indicative',partial:'Partielle',documentary:'Documentaire'}

function stats(r){
 const [a,b]=r.lengths
 return `${r.components>1?'Cumuls · ':''}V1 ${fmt(a)} m · V2 ${fmt(b)} m · Δ ${fmt(Math.abs(a-b))} m`
}
const box=([x,y,X,Y],p=120)=>[x-p,-Y-p,X-x+2*p,Y-y+2*p]
const path=points=>'M'+points.map(([x,y])=>x.toFixed(3)+','+(-y).toFixed(3)).join('L')
function rails(r,sel=-1){
 return r.shapes.map((s,i)=>`<g data-index="${i}"><path d="${path(s.polygon)}Z" fill="${r.bad.has(i)||r.outside.includes(i)?'var(--danger,#a63c36)':sel===i?'var(--accent,#b97036)':'var(--main,#213d55)'}" stroke="white" stroke-width="3"/>${s.lanes.map(l=>`<path d="${path(l)}" stroke="white" stroke-width="6" fill="none"/>`).join('')}</g>`).join('')
}
function svg(b,r,view,sel,chosen,mesh='mesh'){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" aria-label="Plan du circuit">
 <defs><pattern id="${mesh}" width="${b.grid}" height="${b.grid}" patternUnits="userSpaceOnUse"><path d="M0 ${b.grid}V0H${b.grid}" fill="none" stroke="var(--border,#b3c2ce)" stroke-width="4"/></pattern></defs>
 <rect x="0" y="-${b.h}" width="${b.w}" height="${b.h}" fill="url(#${mesh})" stroke="var(--muted,#658092)" stroke-width="5"/>
 ${rails(r,sel)}${sel==null?'':r.free.map((f,i)=>`<circle data-end="${i}" cx="${f.xy[0]}" cy="${-f.xy[1]}" r="${chosen===i?53:38}" fill="${chosen===i?'var(--accent)':'var(--surface)'}" stroke="var(--main)" stroke-width="12"/>`).join('')}</svg>`
}
const boardBox=b=>box([0,0,b.w,b.h])
export function circuits(ctx){
 const {main,$,state,db,tracks,save,toast,modal,confirm,back,editable,push,integrated,pushLibrary}=ctx
 let libraryOpen=false,b,r,view,sel=-1,chosen=-1,reverse=false,undo=[],redo=[],allow=false,drag
 const boards=state.boards
 const enabled=editable?'':'disabled'
 const edit=(a,t,cl='')=>btn(a,t,cl,enabled)
 const file=b=>download('circuit-'+b.id+'.json',{format:'scalextric-circuit-v1',board:b})
 function library(){
  main.innerHTML=`<section class="summary"><h1>Mes circuits</h1><span>${boards.length} plan${boards.length===1?'':'s'}</span></section>
  <div class="row">${edit('new','＋ Nouveau circuit','primary')}${integrated?'':edit('import','Importer')}${btn('docs',integrated?'Bibliothèque de rails ('+tracks.items.length+')':tracks.items.length+' rails')}${integrated?'':'<input type="file" id="import" accept=".json" hidden>'}</div>
  <div class="plans">${boards.map((v,i)=>{
   const m=analyze(v,db)
   return `<article class="plan">${btn('open:'+i,svg(v,m,v.pieces.length?box(m.box):boardBox(v),null,null,"plan"+i)+`<strong>${esc(v.name)}</strong>`,'preview')}
   <p>${cm(v.w)} × ${cm(v.h)} cm · ${v.pieces.length} rails · ${m.closed?'Fermé':'Ouvert'} ${m.estimated?'· Indicatif':''}</p>
   <p>${stats(m)}</p><small>Créé le ${new Date(v.created).toLocaleDateString('fr')} · Modifié le ${new Date(v.modified).toLocaleDateString('fr')}</small>
   <div class="row">${btn('open:'+i,'Ouvrir','primary')+edit('rename:'+i,'Renommer')+edit('copy:'+i,'Dupliquer')+btn('export:'+i,'JSON')+edit('delete:'+i,'Supprimer')}</div></article>`
  }).join('')||'<p>Créez un plateau vide ou essayez un ovale Sport pour découvrir les outils.</p>'}</div>`
  if($('#import'))$('#import').onchange=async e=>{
   try{
    const v=JSON.parse(await e.target.files[0].text())
    if(v.format!=='scalextric-circuit-v1'||!validBoard(v.board,db,usable))throw Error()
    add(v.board)
   }catch{toast('Circuit invalide ou incompatible.')}
  }
 }
 function add(v){boards.unshift({...structuredClone(v),id:uid(),modified:now()});save();library()}
 function settings(v,mode){
  const fresh=!v
  v=v||{name:'Mon circuit',w:4000,h:3000,grid:250,created:now(),pieces:[]}
  modal(fresh?'Nouveau circuit':'Plateau',`<label>Nom<input id="name" maxlength="80" value="${esc(v.name)}"></label><div class="fields">${[['w','Longueur'],['h','Largeur'],['grid','Quadrillage']].map(([k,l])=>`<label>${l} (cm)<input id="${k}" type="number" value="${v[k]/10}" step="0.1" min="${k==='grid'?1:30}" max="3000"></label>`).join('')}</div>
  ${fresh?'<label>Départ<select id="template"><option>Plateau vide</option><option>Ovale Sport · 12 rails</option></select></label>':''}<p id="issue"></p>${edit('apply',fresh?'Créer':'Appliquer','primary')}`,a=>{
   if(a!=='apply')return
   if(!$('#name').value.trim()||['w','h','grid'].some(k=>!$('#'+k).value||!$('#'+k).checkValidity())){$('#issue').textContent='Nom requis, dimensions de 30 à 3 000 cm, maille de 1 à 3 000 cm.';return}
   if(mode==='editor')remember()
   v.name=$('#name').value.trim()
   for(const k of ['w','h','grid'])v[k]=+$('#'+k).value*10
   if(fresh&&$('#template').selectedIndex){
    let target={type:'sport',xy:[v.w/2-350,v.h/2-292],yaw:0}
    for(const n of [5,5,6,6,6,6,5,5,6,6,6,6]){
     const t=db.get('sport-c820'+n),p=align(t,target,0);v.pieces.push(p);target=ports(p,t)[1]
    }
   }
   v.modified=now()
   if(fresh)add(v)
   else if(mode==='editor'){view=boardBox(b);commit()}
   else{save();library()}
   back()
  })
 }
 function editor(v){
  push();b=v;view=boardBox(b);allow=b.pieces.some(p=>!db.get(p.id).autoAssembly)
  main.innerHTML=`<div class="editor"><div class="row"><button data-do="back">‹ Plans</button><strong id="title"></strong>${edit('settings','Plateau')}${btn('outputs','Exports')}</div>
  <div class="studio"><section><div class="row controls">${btn('plus','＋')+btn('minus','−')+btn('center','Centrer')+btn('fit','Tracé')+btn('full','⛶','', 'aria-label="Plein écran"')+btn('help','?')}</div>
  <div id="canvas"></div><div class="row controls">${edit('undo','↶ Annuler')+edit('redo','↷ Rétablir')+edit('turn','↻ 22,5°')+edit('dup','Copier')+edit('remove','Retirer')}</div>
  <div id="metrics"></div></section>
  <aside><div class="row"><select id="target" aria-label="Extrémité"></select>${edit('reverse','Sens A → B')}</div><div class="row"><input type="search" id="query" placeholder="Rail ou référence">${btn('docs','Fiches')}</div>
  <label class="check"><input type="checkbox" id="est" ${allow?'checked':''}> Inclure les tracés indicatifs</label><div id="palette"></div></aside></div></div>`
  $('#target').onchange=e=>{chosen=+e.target.value;paint()}
  $('#query').oninput=palette
  $('#est').onchange=e=>{allow=e.target.checked;palette()}
  palette();draw();gestures();main.scrollIntoView()
 }
 function palette(){
  const q=$('#query').value.toLowerCase()
  $('#palette').innerHTML=[...db.values()].filter(t=>usable(t)&&(allow||t.autoAssembly)&&(t.ref+' '+t.name+' '+t.generation).toLowerCase().includes(q)).sort((a,b)=>Number(b.autoAssembly)-Number(a.autoAssembly)||['C8205','C8206'].indexOf(b.ref)-['C8205','C8206'].indexOf(a.ref)).map(t=>edit('add:'+t.id,`<i style="mask-image:url('${url(t.icon)}')"></i><b>${t.ref}${t.autoAssembly?'':' *'}</b><small>${esc(t.name)}</small>`)).join('')||'Aucun tracé disponible. Voir Fiches.'
 }
 function railLibrary(){
  libraryOpen=true;pushLibrary();
  const values=k=>[...new Set(tracks.items.map(t=>t[k]).filter(v=>v!=null&&v!==''))].sort((a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'fr',{numeric:true}));
  const select=(id,label,vals)=>'<label>'+label+'<select id="'+id+'"><option value="">Tous</option>'+vals.map(v=>'<option value="'+esc(String(v))+'">'+esc(String(v))+'</option>').join('')+'</select></label>';
  main.innerHTML='<div class="rail-library-head"><div class="row"><button data-do="back">‹ Circuits</button><strong>Bibliothèque de rails</strong></div><div class="rail-search"><input id="railFind" type="search" aria-label="Rechercher un rail" placeholder="Rechercher un rail…"><button id="railFilterToggle" type="button" aria-expanded="false" aria-label="Filtres">Filtres</button><select id="railSort" aria-label="Classement"><option value="ref">Référence</option><option value="category">Catégorie</option><option value="generation">Génération</option></select></div><div class="rail-generations">'+['Tous','Classic','Sport','Digital'].map((g,i)=>'<button type="button" data-generation="'+g+'" aria-pressed="'+(i===0)+'">'+g+'</button>').join('')+'</div><div id="railFilters" hidden>'+select('railCategory','Type',values('category'))+select('railRadius','Rayon (mm)',values('centerRadiusMm'))+select('railAngle','Angle (°)',values('angleDeg'))+select('railAnalog','Analogique',[...new Set(tracks.items.map(t=>t.compatibility.analog).filter(Boolean))])+select('railDigital','Digital',[...new Set(tracks.items.map(t=>t.compatibility.digital).filter(Boolean))])+'<button id="railReset" type="button">Réinitialiser</button></div><small id="railCount"></small></div><div id="railResults"></div>';
  let generation='Tous';
  const geometry=t=>[t.lengthMm!=null?t.lengthMm+' mm':'',t.centerRadiusMm!=null?'R '+t.centerRadiusMm+' mm':'',t.angleDeg!=null?t.angleDeg+'°':''].filter(Boolean).join(' · ');
  const image=t=>t.icon?'<img loading="lazy" src="'+esc(url(t.icon))+'" alt="'+esc(t.name)+'">':'<small>Visuel non disponible</small>';
  const update=()=>{const q=$('#railFind').value.trim().toLowerCase(),sort=$('#railSort').value;
   const filters=[['railCategory','category'],['railRadius','centerRadiusMm'],['railAngle','angleDeg']];
   const items=tracks.items.filter(t=>[t.ref,t.name,t.generation,t.category,t.range].join(' ').toLowerCase().includes(q)&&(generation==='Tous'||String(t.generation).toLowerCase().includes(generation.toLowerCase()))&&filters.every(([id,k])=>!$('#'+id).value||String(t[k])===$('#'+id).value)&&['analog','digital'].every(k=>{const v=$('#rail'+(k==='analog'?'Analog':'Digital')).value;return !v||String(t.compatibility[k])===v})).sort((a,b)=>String(a[sort]??'').localeCompare(String(b[sort]??''),'fr',{numeric:true})||String(a.ref).localeCompare(String(b.ref),'fr',{numeric:true}));
   $('#railCount').textContent=items.length+' référence'+(items.length===1?'':'s');
   $('#railResults').innerHTML=items.map(t=>`<article class="rail-card"><div class="rail-thumb">${image(t)}</div><div class="rail-info"><small class="rail-ref">${esc(t.ref)} · ${esc(t.generation)}</small><strong>${esc(t.name)}</strong><small>${esc(geometry(t)||'Dimensions non renseignées')}</small><small>Géométrie : ${esc(status[t.geometryStatus]||'Non renseignée')}</small><details class="rail-detail"><summary>Fiche technique</summary><div class="rail-detail-image">${image(t)}</div><p>${esc(geometry(t)||'Dimensions non renseignées')}</p><p>Analogique : ${esc(t.compatibility.analog)} · Digital : ${esc(t.compatibility.digital)}</p><p>${esc(t.notes)} · ${esc(t.compatibility.connectorFamilies.join(' / '))}</p>${t.sources.map(k=>link(tracks.sourceIndex[k]?.url,k)).join(' ')}</details></div></article>`).join('')||'<p>Aucun rail trouvé.</p>';
  };
  $('#railFind').oninput=update;for(const id of ['railSort','railCategory','railRadius','railAngle','railAnalog','railDigital'])$('#'+id).onchange=update;
  const setGeneration=g=>{generation=g;main.querySelectorAll('[data-generation]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.generation===g)));update()};
  main.querySelectorAll('[data-generation]').forEach(el=>el.onclick=()=>setGeneration(el.dataset.generation));
  $('#railFilterToggle').onclick=()=>{const el=$('#railFilters');el.hidden=!el.hidden;$('#railFilterToggle').setAttribute('aria-expanded',String(!el.hidden))};
  $('#railReset').onclick=()=>{for(const id of ['railFind','railCategory','railRadius','railAngle','railAnalog','railDigital'])$('#'+id).value='';setGeneration('Tous')};update();
 }
 function docs(){
  modal('Bibliothèque technique',`<input id="find" type="search" placeholder="C8222, Classic, Digital…"><div id="docs"></div><details><summary>Photos documentaires</summary>${tracks.media.map(m=>`<img loading="lazy" width="100%" src="${url(m.path)}"><p>${link(m.source,m.author)} · ${link(m.licenseUrl,m.license)}</p>`).join('')}</details>`)
  const update=()=>{
   const q=$('#find').value.toLowerCase()
   $('#docs').innerHTML=tracks.items.filter(t=>[t.ref,t.name,t.generation,t.category,t.range].join(' ').toLowerCase().includes(q)).map(t=>`<details><summary>${esc(t.ref+' · '+t.name)} <small>${status[t.geometryStatus]}</small></summary>
   ${t.icon?`<img width="100" src="${url(t.icon)}">`:''}<p>${esc(t.generation)} · ${t.lengthMm??'—'} mm · R ${t.centerRadiusMm??'—'} mm · ${t.angleDeg??'—'}°</p>
   <p>${esc(t.notes)} · ${esc(t.compatibility.connectorFamilies.join(' / '))} · Analogique ${esc(t.compatibility.analog)} · Digital ${esc(t.compatibility.digital)}</p>
   ${t.sources.map(k=>link(tracks.sourceIndex[k]?.url,k)).join(' ')}</details>`).join('')
  }
  $('#find').oninput=update;update()
 }
 function paint(){$('#canvas').innerHTML=svg(b,r,view,sel,chosen)}
 function draw(prefer){
  r=analyze(b,db)
  const [x,y,X,Y]=r.box
  if(prefer!=null)chosen=r.free.findIndex(f=>f.i===sel&&f.k===prefer)
  if(chosen>=r.free.length)chosen=-1
  $('#title').textContent=b.name+' · '+cm(b.w)+' × '+cm(b.h)+' cm'
  $('#target').innerHTML=options([[-1,'Position libre'],...r.free.map((f,i)=>[i,'#'+(f.i+1)+' · '+(f.k?'B':'A')+' '+f.type])],chosen)
  $('#metrics').innerHTML=`<b>${r.closed?'Fermé · deux voies continues':'Non fermé'}${r.estimated?' · Indicatif':''}</b> · ${b.pieces.length} rails · ${r.free.length} bouts libres · ${cm(X-x)} × ${cm(Y-y)} cm<br>${stats(r)}
  <div class="warnings">${[r.errors&&r.errors+' raccord(s) incorrect(s)',r.bad.size&&r.bad.size+' rails superposés',r.outside.length&&r.outside.length+' hors plateau',r.components>1&&r.components+' ensembles séparés'].filter(Boolean).join(' · ')}</div>
  <details><summary>Rails nécessaires${sel>=0?' · Sélection #'+(sel+1)+' '+db.get(b.pieces[sel].id).ref:''}</summary>${Object.entries(r.bom).map(([k,n])=>esc(k)+' × '+n).join(' · ')}</details>`
  for(const a of ['turn','dup','remove','undo','redo'])$('[data-do="'+a+'"]').disabled=!editable||(a==='undo'?!undo.length:a==='redo'?!redo.length:sel<0)
  paint()
 }
 function remember(){undo.push(structuredClone(b));if(undo.length>80)undo.shift();redo=[]}
 function commit(k){b.modified=now();save();draw(k)}
 function insert(t){
  if(b.pieces.length>=1000)return toast('Limite de 1 000 rails.')
  const target=r.free[chosen],k=Number(reverse)
  const p=target?align(t,target,k):align(t,{xy:[view[0]+view[2]/2,-view[1]-view[3]/2],type:t.connectors[k].type,yaw:0},k)
  remember();sel=b.pieces.push(p)-1;commit(1-k)
 }
 function gestures(){
  const el=$('#canvas')
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(el.firstElementChild.getScreenCTM().inverse())
  el.onpointerdown=e=>{
   if(drag)return
   const end=e.target.closest('[data-end]'),rail=e.target.closest('[data-index]')
   if(end){chosen=+end.dataset.end;sel=r.free[chosen].i;draw();return}
   sel=rail?+rail.dataset.index:-1
   const pos=point(e)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,pos,view:[...view],scale:el.firstElementChild.getScreenCTM().a,p:sel>=0?{...b.pieces[sel]}:null}
   el.setPointerCapture(e.pointerId)
   if(sel>=0)chosen=r.free.findIndex(f=>f.i===sel)
   draw()
  }
  el.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<5)return
   drag.moved=true
   if(!drag.p||!editable){view[0]=drag.view[0]-dx/drag.scale;view[1]=drag.view[1]-dy/drag.scale;paint();return}
   const group=el.querySelector('[data-index="'+sel+'"]')
   group.setAttribute('transform','translate('+dx/drag.scale+' '+dy/drag.scale+')')
   drag.candidate={...drag.p,x:drag.p.x+dx/drag.scale,y:drag.p.y-dy/drag.scale}
  }
  el.onpointercancel=()=>{drag=null;paint()}
  el.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {candidate}=drag;drag=null
   if(candidate){
    const others=analyze({...b,pieces:b.pieces.filter((_,i)=>i!==sel)},db)
    remember();b.pieces[sel]=snap(candidate,db.get(candidate.id),others.free,100);commit(reverse?0:1)
   }
  }
  el.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.84:1.19)}
 }
 function zoom(f){
  if(view[2]*f<180||view[2]*f>100000)return
  view=[view[0]+view[2]*(1-f)/2,view[1]+view[3]*(1-f)/2,view[2]*f,view[3]*f];paint()
 }
 function action(a){
  const [op,n]=a.split(':'),v=boards[+n]
  if(a==='docs')return integrated&&!b?railLibrary():docs()
  if(a==='new')return settings()
  if(a==='import')return $('#import').click()
  if(op==='open')return editor(v)
  if(op==='copy')return add({...v,name:v.name+' · copie',created:now()})
  if(op==='rename')return settings(v)
  if(op==='delete')return confirm('Supprimer ce circuit ?',v.name,()=>{boards.splice(+n,1);save();library()})
  if(op==='export')return file(v)
  if(a==='settings')return settings(b,'editor')
  if(a==='outputs')return modal('Exporter le circuit',btn('json','Plan JSON')+btn('svg','Dessin SVG')+btn('csv','Rails CSV'),k=>{
   if(k==='json')file(b)
   if(k==='svg'){const [x,y,X,Y]=r.box;download('plan.svg',svg(b,r,box([Math.min(0,x),Math.min(0,y),Math.max(b.w,X),Math.max(b.h,Y)])),'image/svg+xml')}
   if(k==='csv')download('rails.csv','\ufeffRéférence;Quantité;Géométrie\n'+Object.entries(r.bom).map(([k,v])=>k+';'+v+';'+status[db.get(b.pieces.find(p=>db.get(p.id).ref===k).id).geometryStatus]).join('\n'),'text/csv')
  })
  if(a==='help')return modal('Construire un tracé','<p>Touchez un pictogramme pour poser un rail. La pastille pleine indique le prochain raccord. Touchez une autre extrémité pour repartir de ce côté. Inversez le sens pour tourner à droite ou retourner un adaptateur.</p><p>Choisissez Position libre pour commencer au centre de la vue. Glissez un rail pour le déplacer et le raccorder, ou le fond pour déplacer la vue. Les rails rouges se chevauchent ou dépassent. * indique un tracé approximatif. La fermeture est géométrique, sans contrôle électrique.</p>')
  if(a==='full')return $('.editor').classList.toggle('full')
  if(a==='fit'){view=r.shapes.length?box(r.box):boardBox(b);return paint()}
  if(a==='center'){view=boardBox(b);return paint()}
  if(a==='plus'||a==='minus')return zoom(a==='plus'?.75:4/3)
  if(!editable)return
  if(a==='reverse'){reverse=!reverse;$('[data-do="reverse"]').textContent=reverse?'Sens B → A':'Sens A → B';return}
  if(op==='add')return insert(db.get(n))
  if(a==='undo'||a==='redo'){
   const [src,dest]=a==='undo'?[undo,redo]:[redo,undo]
   if(!src.length)return
   dest.push(structuredClone(b));Object.assign(b,src.pop());sel=chosen=-1;return commit()
  }
  if(sel<0)return
  const p=b.pieces[sel]
  if(a==='dup'&&b.pieces.length>=1000)return
  remember()
  if(a==='turn')p.a=(p.a-22.5)%360
  if(a==='dup')sel=b.pieces.push({...p,x:p.x+180,y:p.y+180})-1
  if(a==='remove'){b.pieces.splice(sel,1);sel=-1}
  chosen=-1;commit(1)
 }
 library()
 return {action,editing:()=>!!b||libraryOpen,destroy(){drag=null}}
}
