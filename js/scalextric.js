async function scalextricCatalogue(el){el.innerHTML='<div class="slot-module"><div class="slot-tabs"><button class="primary" id="slotCollectionTab">Ma collection</button><button id="slotCircuitsTab">Mes circuits</button></div><div id="slotCatalogue">Chargement…</div><div id="slotCircuits" hidden></div></div>';const host=el.querySelector('#slotCatalogue');const circuits=el.querySelector('#slotCircuits');scalextricLibrary(circuits);const tabs=[el.querySelector('#slotCollectionTab'),el.querySelector('#slotCircuitsTab')];tabs.forEach((b,i)=>b.onclick=()=>{host.hidden=!!i;circuits.hidden=!i;tabs.forEach((t,j)=>t.classList.toggle('primary',i===j))});try{const response=await fetch('data/scalextric-catalogue.json');if(!response.ok)throw Error('catalogue');const cars=await response.json();let state={};try{state=JSON.parse(localStorage.getItem('ispagnac-slot-collection-v1')||'{}')}catch{};let filter='all',query='',mode='grid';host.innerHTML='<div class="slot-filters"><input type="search" placeholder="Modèle ou référence" aria-label="Rechercher une voiture"><select aria-label="Filtrer"><option value="all">Toutes</option><option value="owned">Possédées</option><option value="wanted">Recherchées</option><option value="unknown">Non renseignées</option></select></div><div class="slot-view"><button type="button" aria-pressed="true">Mosaïque</button><button type="button" aria-pressed="false">Liste</button></div><p class="slot-count"></p><div class="slot-list"></div><details class="slot-note"><summary>À propos du catalogue</summary>Essai local, non partagé. Années de présence documentée, pas nécessairement de lancement.</details>';const list=host.querySelector('.slot-list');const view=host.querySelectorAll('.slot-view button');view.forEach((b,i)=>b.onclick=()=>{mode=i?'list':'grid';view.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)));draw()});function picture(c){const img=document.createElement('img');img.loading='lazy';img.referrerPolicy='no-referrer';img.src=c.image||'images/icones/nav-jeux.svg';img.alt=c.image?c.model+' (visuel indicatif)':'Photographie non disponible';img.loading='lazy';img.onerror=()=>{img.onerror=null;img.src='images/icones/nav-jeux.svg';img.alt='Photographie non disponible'};return img}function openDetail(c){const d=document.createElement('dialog');d.className='slot-detail';const close=document.createElement('button');close.textContent='Fermer';close.onclick=()=>d.close();const title=document.createElement('h3');title.textContent=c.model;const info=document.createElement('p');info.textContent=c.ref+' · Documentée en '+c.year;const note=document.createElement('p');note.textContent=c.image?'Visuel documentaire':'Photographie de référence non disponible';const link=document.createElement('a');link.href=c.source;link.target='_blank';link.rel='noopener';link.textContent='Consulter la documentation';d.append(close,title,picture(c),info,note,link);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal()}function draw(){list.classList.toggle('slot-grid',mode==='grid');host.querySelector('.slot-count').textContent=cars.length+' références · '+cars.filter(c=>state[c.ref]==='owned').length+' possédées · '+cars.filter(c=>state[c.ref]==='wanted').length+' recherchées';list.replaceChildren();for(const c of cars.filter(c=>(filter==='all'||(state[c.ref]||'unknown')===filter)&&(c.ref+' '+c.model).toLowerCase().includes(query))){const card=document.createElement('article');card.className='slot-car';const title=document.createElement('button');title.type='button';title.className='slot-open';title.onclick=()=>openDetail(c);if(mode==='grid')title.append(picture(c));const name=document.createElement('strong');name.textContent=c.model+' · '+c.ref;title.append(name);card.append(title);const detail=document.createElement('p');detail.textContent='Documentée en '+c.year;card.append(detail);const options=document.createElement('div');options.className='slot-options';card.append(options);for(const [value,label] of [['owned','Je possède'],['wanted','Je recherche']]){const l=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=state[c.ref]===value;check.onchange=()=>{const next={...state};if(check.checked)next[c.ref]=value;else delete next[c.ref];try{localStorage.setItem('ispagnac-slot-collection-v1',JSON.stringify(next));state=next;draw()}catch{check.checked=!check.checked;alert('Sauvegarde locale impossible.')}};l.append(check,document.createTextNode(' '+label+' '));options.append(l)}const link=document.createElement('a');link.href=c.source;link.target='_blank';link.rel='noopener';link.textContent='Source';card.append(link);list.append(card)}}host.querySelector('input').oninput=e=>{query=e.target.value.toLowerCase();draw()};host.querySelector('select').onchange=e=>{filter=e.target.value;draw()};draw()}catch{host.textContent='Catalogue indisponible. Réessayez en ligne.'}}
function scalextricBoard(host, initial, persist, back){
 const key='ispagnac-slot-board-v1', defaults={name:'Mon circuit',length:400,width:300,grid:50,zoom:100};
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 let board={...defaults,...(initial||saved)};
 let pieces=Array.isArray(board.pieces)?board.pieces.filter(p=>p&&['straight','curve'].includes(p.type)&&[p.x,p.y,p.angle].every(Number.isFinite)):[];let undo=[],redo=[],selected=-1,tool='straight';
 for(const k of ['length','width'])if(!valid(board[k],30,3000))board[k]=defaults[k];
 if(![10,25,50,100].includes(board.grid))board.grid=50;
 if(!valid(board.zoom,50,300))board.zoom=100;
 host.innerHTML='<section class="slot-board"><button type="button" data-library>‹ Mes circuits</button><h3>Mon circuit</h3><details class="slot-board-settings"><summary>Paramètres du plateau</summary><label>Nom du circuit<input type="text" maxlength="80" data-board="name"></label><div class="slot-board-fields"><label>Longueur (cm)<input type="number" min="30" max="3000" step="1" data-board="length"></label><label>Largeur (cm)<input type="number" min="30" max="3000" step="1" data-board="width"></label></div><div class="slot-board-fields"><label>Quadrillage<select data-board="grid"><option value="10">10 cm</option><option value="25">25 cm</option><option value="50">50 cm</option><option value="100">100 cm</option></select></label><label>Zoom <output></output><input type="range" min="50" max="300" step="25" data-board="zoom"></label></div><p class="slot-board-area"></p></details><div class="slot-board-tools"><button type="button" data-tool="straight">Droite</button><button type="button" data-tool="curve">Courbe</button><button type="button" data-tool="select">Sélection</button><button type="button" data-tool="move">Déplacer</button></div><div class="slot-board-scroll" tabindex="0" aria-label="Plan du plateau"><div class="slot-board-plan"></div></div><div class="slot-board-fields"><button type="button" class="primary" data-save>Enregistrer</button><button type="button" data-reset>Réinitialiser le zoom</button></div><p role="status" class="slot-board-status"></p><div class="slot-board-tools"><button type="button" data-edit="undo">Annuler</button><button type="button" data-edit="redo">Rétablir</button><button type="button" data-edit="rotate">Tourner</button><button type="button" data-edit="delete">Supprimer</button></div><p class="slot-board-count"></p><p class="slot-note">Éléments géométriques génériques provisoires, non homologués Scalextric.</p></section>';
 const fields=[...host.querySelectorAll('[data-board]')], plan=host.querySelector('.slot-board-plan'), status=host.querySelector('.slot-board-status');
 fields.forEach(e=>e.value=board[e.dataset.board]);
 function draw(){const ratio=board.length/board.width, z=board.zoom/100;plan.style.width=(Math.min(1,ratio)*100*z)+'%';plan.style.aspectRatio=String(ratio);plan.style.backgroundSize=(100*board.grid/board.length)+'% '+(100*board.grid/board.width)+'%';renderPieces();host.querySelector('output').textContent=board.zoom+' %';host.querySelector('.slot-board-area').textContent='Surface : '+(board.length*board.width/10000).toLocaleString('fr-FR',{maximumFractionDigits:4})+' m²';}
 fields.forEach(e=>e.addEventListener('input',()=>{const k=e.dataset.board;const n=k==='name'?e.value:Number(e.value);if((k==='length'||k==='width')&&!valid(n,30,3000)){status.textContent='Dimensions autorisées : 30 à 3 000 cm.';return}board[k]=n;draw();autoSave()}));
 host.querySelector('[data-save]').onclick=()=>{if(fields.some(e=>!e.checkValidity())){status.textContent='Vérifiez les dimensions.';return}try{persist({...board,pieces});status.textContent='Plateau enregistré sur cet appareil.'}catch{status.textContent='Enregistrement impossible.'}};
 host.querySelector('[data-reset]').onclick=()=>{board.zoom=100;host.querySelector('[data-board="zoom"]').value=100;status.textContent='Modifications non enregistrées';draw()};

 const ns='http://www.w3.org/2000/svg';
 function svg(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
 function snapshot(){undo.push(JSON.stringify(pieces));if(undo.length>100)undo.shift();redo=[]}
 function autoSave(){try{persist({...board,pieces});status.textContent='Enregistré automatiquement.'}catch{status.textContent='Sauvegarde impossible.'}} function dirty(){draw();autoSave()}

 function transform(p,x,y){const a=p.angle*Math.PI/180;return {x:p.x+x*Math.cos(a)-y*Math.sin(a),y:p.y+x*Math.sin(a)+y*Math.cos(a)}}
 function ends(p){return [{...transform(p,0,0),a:p.angle+180},{...transform(p,p.type==='straight'?350:300,p.type==='straight'?0:300),a:p.angle+(p.type==='straight'?0:90)}]}
 function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
 function compatible(a,b){return dist(a,b)<1&&Math.abs(((a.a-b.a)%360+360)%360-180)<1}
 function freeEnds(skip){const all=pieces.flatMap((p,i)=>i===skip?[]:ends(p).map(e=>({...e,i})));return all.filter(a=>!all.some(b=>a.i!==b.i&&compatible(a,b)))}
 function snap(p,skip){let best=null;for(const e of freeEnds(skip)){const d=dist(p,e);if(d<=150&&(!best||d<best.d))best={e,d}}return best?{...p,x:best.e.x,y:best.e.y,angle:(best.e.a+360)%360}:p}
 function outside(p){const samples=p.type==='straight'?[[0,0],[350,0]]:Array.from({length:91},(_,i)=>{const a=i*Math.PI/180;return [300*Math.sin(a),300*(1-Math.cos(a))]});return samples.some(([x,y])=>{const q=transform(p,x,y);return q.x<75||q.y<75||q.x>board.length*10-75||q.y>board.width*10-75})}
 function renderPieces(){
  const scene=svg('svg',{viewBox:'0 0 '+board.length*10+' '+board.width*10,'aria-label':'Plan du circuit'});
  scene.classList.add('slot-board-scene');
  pieces.forEach((p,i)=>{
   const group=svg('g',{transform:'translate('+p.x+' '+p.y+') rotate('+p.angle+')'});
   const d=p.type==='straight'?'M0 0 H350':'M0 0 A300 300 0 0 1 300 300';
   group.append(svg('path',{d,fill:'none',stroke:outside(p)?'#b45309':i===selected?'#568bc1':'#41464b','stroke-width':150}),svg('path',{d,fill:'none',stroke:'#ddd','stroke-width':3,'stroke-dasharray':'20 15'}));
   group.addEventListener('click',e=>{if(tool==='select'||(tool==='move'&&selected<0)){e.stopPropagation();selected=i;draw()}});
   scene.append(group);
  });
  scene.addEventListener('click',e=>{
   if(tool==='select'){selected=-1;draw();return}
   const matrix=scene.getScreenCTM();if(!matrix)return;
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
   if(tool==='move'){if(selected<0)return;snapshot();pieces[selected]=snap({...pieces[selected],x:Math.round(pt.x),y:Math.round(pt.y)},selected);dirty();return} snapshot();pieces.push(snap({type:tool,x:Math.round(pt.x),y:Math.round(pt.y),angle:0},-1));selected=pieces.length-1;dirty();
  });
  for(const e of freeEnds(-1))scene.append(svg('circle',{cx:e.x,cy:e.y,r:25,fill:'#b45309','pointer-events':'none'}));
  plan.replaceChildren(scene);
  host.querySelector('.slot-board-count').textContent=pieces.length+' éléments · '+freeEnds(-1).length+' extrémités libres · '+pieces.filter(outside).length+' dépassements potentiels';
  host.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
  host.querySelectorAll('[data-edit]').forEach(b=>b.disabled=b.dataset.edit==='undo'?!undo.length:b.dataset.edit==='redo'?!redo.length:selected<0);
 }
 host.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;if(tool==='move')selected=-1;draw()});
 host.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
  const action=b.dataset.edit;
  if(action==='undo'&&undo.length){redo.push(JSON.stringify(pieces));pieces=JSON.parse(undo.pop());selected=-1}
  else if(action==='redo'&&redo.length){undo.push(JSON.stringify(pieces));pieces=JSON.parse(redo.pop());selected=-1}
  else if(selected>=0&&action==='rotate'){snapshot();pieces[selected].angle=(pieces[selected].angle+45)%360}
  else if(selected>=0&&action==='delete'){snapshot();pieces.splice(selected,1);selected=-1}
  dirty();
 });
 host.querySelector('[data-library]').onclick=()=>{try{persist({...board,pieces});back()}catch{status.textContent='Sauvegarde impossible.'}};
 draw();
}


function scalextricLibrary(host){
 const key='ispagnac-slot-library-v1',legacy='ispagnac-slot-board-v1';
 let list=[];try{const raw=localStorage.getItem(key);if(raw){list=JSON.parse(raw);if(!Array.isArray(list))throw Error('format')}else{const old=localStorage.getItem(legacy);if(old){list=[{id:crypto.randomUUID(),board:JSON.parse(old)}];localStorage.setItem(key,JSON.stringify(list))}}}catch{host.textContent='Bibliothèque inaccessible. Les sauvegardes existantes sont conservées.';return}
 function save(next){localStorage.setItem(key,JSON.stringify(next));list=next}
 function open(id){const item=list.find(x=>x.id===id);if(!item)return;scalextricBoard(host,item.board,b=>save(list.map(x=>x.id===id?{...x,board:b}:x)),draw)}
 function add(b){const id=crypto.randomUUID();save([...list,{id,board:b}]);return id}
 function action(fn){try{fn()}catch{alert('Opération impossible. Vérifiez le stockage disponible.')}}
 function draw(){
 host.innerHTML='<section class="slot-library"><h3>Mes circuits</h3><div class="slot-board-tools"><button type="button" class="primary" data-new>Nouveau circuit</button><button type="button" data-import>Importer</button></div><input type="file" accept=".json,application/json" hidden><div data-list></div></section>';
 const target=host.querySelector('[data-list]');
 if(!list.length)target.textContent='Aucun circuit enregistré.';
 for(const item of list){const b=item.board, card=document.createElement('article');card.className='slot-library-card';const title=document.createElement('strong');title.textContent=b.name||'Mon circuit';const info=document.createElement('p');info.textContent=(b.length||400)+' × '+(b.width||300)+' cm · '+(b.pieces||[]).length+' éléments';card.append(title,info);const buttons=document.createElement('div');buttons.className='slot-board-tools';
 const controls=[['Ouvrir',()=>open(item.id)],['Renommer',()=>{const name=prompt('Nom du circuit',b.name||'Mon circuit');if(name&&name.trim()){save(list.map(x=>x.id===item.id?{...x,board:{...b,name:name.trim().slice(0,80)}}:x));draw()}}],['Dupliquer',()=>{add({...b,name:((b.name||'Mon circuit')+' — copie').slice(0,80)});draw()}],['Exporter',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:'ispagnac-circuit-v1',board:b},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='circuit-scalextric.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}],['Supprimer',()=>{if(confirm('Supprimer ce circuit ?')){save(list.filter(x=>x.id!==item.id));draw()}}]];
 for(const [label,fn] of controls){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>action(fn);buttons.append(button)}card.append(buttons);target.append(card)}
 host.querySelector('[data-new]').onclick=()=>action(()=>open(add({name:'Nouveau circuit',length:400,width:300,grid:50,zoom:100,pieces:[]})));
 const input=host.querySelector('input[type=file]');host.querySelector('[data-import]').onclick=()=>input.click();input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>5000000)throw Error('taille');const data=JSON.parse(await file.text()),b=data.board;if(data.format!=='ispagnac-circuit-v1'||!b||typeof b.name!=='string'||![b.length,b.width].every(n=>Number.isFinite(n)&&n>=30&&n<=3000)||!Array.isArray(b.pieces)||!b.pieces.every(p=>p&&['straight','curve'].includes(p.type)&&[p.x,p.y,p.angle].every(Number.isFinite)))throw Error('format');add(b);draw()}catch{alert('Fichier circuit invalide ou stockage indisponible.')}};
 }
 draw();
}
