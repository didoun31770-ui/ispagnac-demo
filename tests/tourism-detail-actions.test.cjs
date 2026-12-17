const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../prototype-tourisme-v92/app.js'),'utf8');
const code=src.slice(src.indexOf('function detailCoordinates('),src.indexOf('for(const id of ["query","favorites"'));
class Node{
 constructor(tag,text=''){this.tagName=tag;this.textContent=text;this.children=[];this.attrs={};this.open=false;this.hidden=false;}
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 insertBefore(node,ref){const i=this.children.indexOf(ref);if(i<0)this.children.push(node);else this.children.splice(i,0,node)}
 setAttribute(name,value){this.attrs[name]=value}
 showModal(){this.open=true}
 close(){this.open=false}
 querySelector(selector){return all(this).find(n=>'.'+n.className===selector)||null}
}
function all(node){return [node,...node.children.flatMap(all)]}
function mock(normalized,initialView='grid'){
 const body=new Node('article'),dialog=new Node('dialog'),calls=[];
 const ctx={URL,console,window:{L:{},TourismGallery:{mount(){calls.push('gallery')}}},document:{createElement:t=>new Node(t)},el:(t,v)=>new Node(t,v),$:id=>id==='body'?body:dialog,
  setView:v=>calls.push(['view',v]),map:{invalidateSize:()=>calls.push('invalidate'),setView:(...args)=>calls.push(['center',...args])},
  getJSON:async()=>({normalized}),base:new URL('https://data.example/'),localRoot:new URL('https://data.example/'),activeFavoriteDetail:null,ownFavorites:()=>new Set(),collaborative:()=>true,
  mountFavoriteDetail:()=>calls.push('favorites'),pictogram:()=>new Node('img'),groupOf:()=> 'sports',labels:{sports:'Sports'},view:initialView};
 vm.createContext(ctx);vm.runInContext(code,ctx);return {ctx,body,dialog,calls};
}
const record={label:'Lieu de test',detail:'detail.json',location:{lat:44.37,lon:3.53},taxonomy:{groups:['sports']}};
const sample={description:'Texte',phones:['+33 1 23 45 67 89'],websites:['https://example.org/activité','javascript:alert(1)','https://user@example.com/']};
for(const view of ['map','grid','list'])test('fiche '+view+' : action externe, appel et carte interne',async()=>{
 const {ctx,body,dialog,calls}=mock(sample,view);
 await ctx.detail(record);assert.equal(dialog.open,true);const nodes=all(body),action=label=>nodes.find(n=>n.attrs['aria-label']===label);
 const route=action('Itinéraire'),web=action('Site web'),phone=action('Appeler'),map=action('Localiser');
 assert.equal(route.href,'https://www.google.com/maps/dir/?api=1&destination=44.37%2C3.53');assert.equal(route.target,'_blank');assert.equal(route.rel,'noopener noreferrer');
 assert.equal(web.target,'_blank');assert.equal(web.rel,'noopener noreferrer');assert.match(web.href,/^https:\/\/example.org\//);assert.equal(nodes.filter(n=>n.attrs['aria-label']==='Site web').length,1);
 assert.equal(phone.href,'tel:+33123456789');assert.equal(phone.target,'_top');assert.ok(nodes.some(n=>n.textContent==='+33 1 23 45 67 89'&&n.href===phone.href));
 if(view==='map'){assert.equal(map,undefined);assert.equal(dialog.open,true);assert.ok(!calls.some(c=>Array.isArray(c)&&c[0]==='center'));}else{assert.equal(map.tagName,'button');assert.equal(map.children[0].src,'assets/icons/location.svg');assert.equal(map.href,undefined);map.onclick();assert.equal(dialog.open,false);assert.equal(calls.find(c=>Array.isArray(c)&&c[0]==='view')[1],'map');const center=calls.find(c=>Array.isArray(c)&&c[0]==='center');assert.equal(center[1].join(','),'44.37,3.53');assert.equal(center[2],17);}assert.ok(calls.includes('gallery'));assert.ok(calls.includes('favorites'));
});
test('plusieurs numéros : sélection et liens directs, doublon ignoré',async()=>{
 const {ctx,body}=mock({phones:['01 23 45 67 89','0123456789','+33 2 34 56 78 90']});await ctx.detail(record);
 const nodes=all(body),call=nodes.find(n=>n.attrs['aria-label']==='Appeler'),choices=nodes.find(n=>n.className==='phone-choices');
 assert.equal(choices.hidden,true);call.onclick();assert.equal(choices.hidden,false);assert.equal(choices.children.length,3);assert.ok(choices.children.slice(1).every(n=>n.target==='_top'&&n.href.startsWith('tel:')));
});
test('coup de cœur familial : itinéraire et carte disponibles sans inventer de contact',async()=>{
 const {ctx,body,dialog}=mock({});await ctx.detail({...record,family:true,notes:[{by:'Membre',text:'Note'}]});
 const nodes=all(body);assert.ok(nodes.some(n=>n.attrs['aria-label']==='Itinéraire'));const center=nodes.find(n=>n.attrs['aria-label']==='Localiser');assert.ok(center);assert.ok(!nodes.some(n=>n.attrs['aria-label']==='Appeler'));center.onclick();assert.equal(dialog.open,false);
});
test('coordonnées et URL invalides, carte indisponible : pas de navigation externe inappropriée',async()=>{
 const {ctx,body,dialog}=mock({phones:['abc 12345'],websites:['javascript:alert(1)','file:///etc/passwd','https://user:pass@host.example/']});await ctx.detail({...record,location:{lat:999,lon:3}});
 assert.ok(!all(body).some(n=>['Itinéraire','Localiser','Appeler','Site web'].includes(n.attrs['aria-label'])));
 ctx.window.L=null;await ctx.detail(record);const center=all(body).find(n=>n.attrs['aria-label']==='Localiser');center.onclick();assert.equal(dialog.open,true);assert.match(body.querySelector('.detail-map-notice').textContent,/indisponible/);
});
test('versions et branchement du moteur partagé',()=>{
 const portal=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8'),html=fs.readFileSync(path.join(__dirname,'../prototype-tourisme-v92/index.html'),'utf8');
 // The cache-busting version may evolve, but both portal modes must load
 // the same real entry point and the actual version of its script.
 const explorer=portal.match(/prototype-tourisme-v92\/\?explorer=1&v=(\d+)&source=/);
 const agenda=portal.match(/prototype-tourisme-v92\/\?explorer=1&agenda=1&v=(\d+)/);
 const script=html.match(/<script\b[^>]*\bsrc=["'](?:\.\/)?app\.js\?v=(\d+)["']/);
 assert.ok(explorer,'Raccordement Explorer (avec source)');
 assert.ok(agenda,'Raccordement agenda');
 assert.ok(script,'Script versionné chargé par la page Explorer');
 assert.equal(explorer[1],script[1],'La version Explorer doit suivre le script');
 assert.equal(agenda[1],script[1],'La version agenda doit suivre le script');
 assert.match(src,/function setView\(v\).*render\(\)/);
});

test('la vue d’ouverture de la fiche est conservée pendant le chargement',async()=>{
 const {ctx,body}=mock(sample,'list');let resolve;ctx.getJSON=()=>new Promise(r=>resolve=r);const pending=ctx.detail(record);ctx.view='map';resolve({normalized:sample});await pending;assert.ok(all(body).some(n=>n.attrs['aria-label']==='Localiser'));
});
test('coup de cœur ouvert depuis la carte : aucune action Localiser redondante',async()=>{
 const {ctx,body,dialog}=mock({},'map');await ctx.detail({...record,family:true});assert.ok(all(body).some(n=>n.attrs['aria-label']==='Itinéraire'));assert.ok(!all(body).some(n=>n.attrs['aria-label']==='Localiser'));assert.equal(dialog.open,true);
});
