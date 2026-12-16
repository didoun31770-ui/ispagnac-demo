import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../js/mobility.js',import.meta.url),'utf8');
class Node{
 constructor(value=''){this.value=value;this.children=[];this.hidden=false;this.options=[{disabled:false},{disabled:false},{disabled:false}];this.textContent='';this.attrs={};}
 get selectedOptions(){return [this.options[{distance:0,price:1,power:2}[this.value]||0]];}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]??null}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(){this.children=[];}
 click(){return this.onclick?.();}
}
const flush=()=>new Promise(r=>setImmediate(r));
function mount({origin='home',preset='fuel',gpsFail=false,detached=false,fetchHook=null,routeHook=null}={}){
 const nodes=Object.fromEntries(['mode','origin','fuel','radius','power','sort','fuelbox','powerbox','address','fuelTab','evTab','count','loading','results','map','mapTab','listTab','priceSort','distanceSort','search','status'].map(k=>[k,new Node()]));
 Object.assign(nodes.mode,{value:'fuel'});nodes.origin.value='gps';nodes.fuel.value='Gazole';nodes.radius.value='20';nodes.power.value='0';nodes.sort.value='distance';
 const root={isConnected:!detached,querySelector:s=>nodes[s.match(/"([^"]+)"/)[1]]};
 nodes.loading.hidden=true;nodes.loading.setAttribute('data-phase','idle');const timers=new Map();let timerId=0;const requests=[];const ctx=vm.createContext({window:{},document:{createElement:()=>new Node()},localStorage:{getItem:()=>JSON.stringify({origin}),setItem(){}},navigator:{geolocation:{getCurrentPosition:(ok,no)=>gpsFail?no({code:1}):ok({coords:{latitude:44.37,longitude:3.53}})}},URLSearchParams,AbortSignal,setTimeout:(fn)=>{const id=++timerId;timers.set(id,fn);return id},clearTimeout:id=>timers.delete(id),fetch:async u=>{requests.push(u);if(fetchHook)await fetchHook(u);const ev=u.includes('bornes-irve');return {ok:true,json:async()=>({total_count:1,results:[ev?{consolidated_latitude:44.37,consolidated_longitude:3.53,nom_station:'Borne',puissance_nominale:50}:{geom:{lat:44.37,lon:3.53},gazole_prix:1.75,adresse:'Station'}]})}}});
 vm.runInContext(code,ctx);ctx.routeHook=routeHook;vm.runInContext("mobilityRouteRequest=async()=>{if(routeHook)await routeHook();return {code:'Ok',distances:[[2000]],durations:[[180]]}}",ctx);
 ctx.mountMobility(root,[44.371538,3.534206],preset);return {nodes,requests,root,finishTimers:()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn()}}};
}
test('recherche initiale automatique, bascule recharge, repli et abandon si vue fermée',async()=>{
 const a=mount();await flush();assert.match(a.requests[0],/prix-des-carburants/);assert.match(a.nodes.count.textContent,/1 station/);
 a.nodes.evTab.click();await flush();assert.match(a.requests.at(-1),/bornes-irve/);assert.match(a.nodes.count.textContent,/1 borne/);
 const b=mount({origin:'gps',gpsFail:true});await flush();assert.match(b.nodes.status.textContent,/Position indisponible : recherche autour d’Ispagnac/);assert.equal(b.nodes.origin.value,'home');
 const c=mount({origin:'address',preset:'ev'});await flush();assert.match(c.nodes.status.textContent,/Adresse non renseignée/);assert.match(c.requests[0],/bornes-irve/);
 const d=mount({detached:true});await flush();assert.equal(d.requests.length,0);
});

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
test('jauges actives pendant les données et le routage, fin réelle et bascule électrique',async()=>{
 const data=deferred(),route=deferred();const a=mount({fetchHook:()=>data.promise,routeHook:()=>route.promise});const loading=a.nodes.loading;
 assert.equal(loading.hidden,false);assert.equal(loading.getAttribute('data-kind'),'fuel');assert.equal(loading.getAttribute('data-phase'),'active');assert.equal(a.nodes.count.textContent,'Recherche…');assert.equal(a.nodes.results.getAttribute('aria-busy'),'true');
 data.resolve();await flush();assert.equal(loading.getAttribute('data-phase'),'active');assert.match(a.nodes.status.textContent,/Calcul/);
 route.resolve();await flush();assert.equal(loading.getAttribute('data-phase'),'done');assert.equal(a.nodes.count.textContent,'1 station');assert.equal(a.nodes.results.getAttribute('aria-busy'),'false');a.finishTimers();assert.equal(loading.hidden,true);
 a.nodes.evTab.click();assert.equal(loading.getAttribute('data-kind'),'ev');assert.equal(loading.getAttribute('data-phase'),'active');await flush();assert.equal(a.nodes.count.textContent,'1 borne');a.finishTimers();assert.equal(loading.hidden,true);
});
test('recherche remplacée, changement de critère et erreur : pas de jauge obsolète',async()=>{
 const first=deferred(),second=deferred(),third=deferred();let n=0;const a=mount({fetchHook:()=>[first,second,third][n++].promise});const l=a.nodes.loading;
 a.nodes.radius.value='30';a.nodes.radius.onchange();assert.equal(l.hidden,true);assert.match(a.nodes.status.textContent,/Critères modifiés/);a.nodes.search.click();assert.equal(l.hidden,false);first.resolve();await flush();assert.equal(l.getAttribute('data-phase'),'active');
 second.resolve();await flush();assert.equal(l.getAttribute('data-phase'),'done');
 a.nodes.search.click();a.finishTimers();assert.equal(l.getAttribute('data-phase'),'active');third.reject(Error('hors ligne'));await flush();assert.equal(l.hidden,true);assert.equal(a.nodes.results.getAttribute('aria-busy'),'false');assert.match(a.nodes.status.textContent,/hors ligne/);
});
test('adresse en cours de saisie annule une recherche et nouveau navigateur démarre Ispagnac',async()=>{
 const data=deferred();const a=mount({origin:null,fetchHook:()=>data.promise});assert.equal(a.nodes.origin.value,'home');assert.equal(a.nodes.radius.value,'20');a.nodes.address.oninput();assert.equal(a.nodes.loading.hidden,true);data.resolve();await flush();assert.equal(a.nodes.loading.hidden,true);assert.equal(a.nodes.count.textContent,'0 stations');
});
test('animation CSS à cinq compartiments et jauge avec réduction de mouvement',()=>{
 const css=fs.readFileSync(new URL('../css/mobility-loading.css',import.meta.url),'utf8');assert.match(code,/<span class="mob-loading-battery"><i><\/i><i><\/i><i><\/i><i><\/i><i><\/i>/);assert.match(css,/mob-gauge-sweep/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/data-phase="done"/);assert.match(css,/mob-battery-4/);
});
