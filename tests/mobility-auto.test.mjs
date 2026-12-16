import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../js/mobility.js',import.meta.url),'utf8');
class Node{
 constructor(value=''){this.value=value;this.children=[];this.hidden=false;this.options=[{disabled:false},{disabled:false},{disabled:false}];this.textContent='';}
 get selectedOptions(){return [this.options[{distance:0,price:1,power:2}[this.value]||0]];}
 setAttribute(){}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(){this.children=[];}
 click(){return this.onclick?.();}
}
const flush=()=>new Promise(r=>setImmediate(r));
function mount({origin='home',preset='fuel',gpsFail=false,detached=false}={}){
 const nodes=Object.fromEntries(['mode','origin','fuel','radius','power','sort','fuelbox','powerbox','address','fuelTab','evTab','count','results','map','mapTab','listTab','priceSort','distanceSort','search','status'].map(k=>[k,new Node()]));
 Object.assign(nodes.mode,{value:'fuel'});nodes.origin.value='gps';nodes.fuel.value='Gazole';nodes.radius.value='20';nodes.power.value='0';nodes.sort.value='distance';
 const root={isConnected:!detached,querySelector:s=>nodes[s.match(/"([^"]+)"/)[1]]};
 const requests=[];const ctx=vm.createContext({window:{},document:{createElement:()=>new Node()},localStorage:{getItem:()=>JSON.stringify({origin}),setItem(){}},navigator:{geolocation:{getCurrentPosition:(ok,no)=>gpsFail?no({code:1}):ok({coords:{latitude:44.37,longitude:3.53}})}},URLSearchParams,AbortSignal,setTimeout,fetch:async u=>{requests.push(u);const ev=u.includes('bornes-irve');return {ok:true,json:async()=>({total_count:1,results:[ev?{consolidated_latitude:44.37,consolidated_longitude:3.53,nom_station:'Borne',puissance_nominale:50}:{geom:{lat:44.37,lon:3.53},gazole_prix:1.75,adresse:'Station'}]})}}});
 vm.runInContext(code,ctx);vm.runInContext("mobilityRouteRequest=async()=>({code:'Ok',distances:[[2000]],durations:[[180]]})",ctx);
 ctx.mountMobility(root,[44.371538,3.534206],preset);return {nodes,requests,root};
}
test('recherche initiale automatique, bascule recharge, repli et abandon si vue fermée',async()=>{
 const a=mount();await flush();assert.match(a.requests[0],/prix-des-carburants/);assert.match(a.nodes.count.textContent,/1 station/);
 a.nodes.evTab.click();await flush();assert.match(a.requests.at(-1),/bornes-irve/);assert.match(a.nodes.count.textContent,/1 borne/);
 const b=mount({origin:'gps',gpsFail:true});await flush();assert.match(b.nodes.status.textContent,/Position indisponible : recherche autour d’Ispagnac/);assert.equal(b.nodes.origin.value,'home');
 const c=mount({origin:'address',preset:'ev'});await flush();assert.match(c.nodes.status.textContent,/Adresse non renseignée/);assert.match(c.requests[0],/bornes-irve/);
 const d=mount({detached:true});await flush();assert.equal(d.requests.length,0);
});
