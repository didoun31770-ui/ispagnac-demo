import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../prototype-tourisme-v92/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../prototype-tourisme-v92/explorer.css',import.meta.url),'utf8');
const start=source.indexOf('function updateFamilyControls(){'),end=source.indexOf('const lodgingPreferenceKey',start);assert.ok(start>=0&&end>start);
class Node{
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.hidden=false;this.open=false;this.attrs={}}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 after(node){const i=this.parent.children.indexOf(this);this.parent.children.splice(i+1,0,node);node.parent=this.parent}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=v} showModal(){this.open=true} close(){this.open=false} click(){this.onclick?.()}
}
const body=new Node('body'),toolbar=new Node('div'),sources=new Node('div'),filters=new Node('div');body.append(toolbar);toolbar.append(sources,filters);
let opened=0,rendered=0;
const ctx={collaborative:()=>true,familyControls:null,sharedReady:true,explorerSource:'family',sharedProfiles:[{uid:'u',firstName:'Sylvain'},{uid:'v',firstName:'Test'}],familyMemberFilter:'',familyTop:'',personalTopUid:'',mapInitialized:true,personalRanks:()=>new Map([['b',1],['a',2]]),personalRankingActive:()=>!!ctx.personalTopUid,activatePersonalTop:uid=>{ctx.familyMemberFilter=uid;ctx.personalTopUid=uid;ctx.familyTop='';},topReady:true,document:{body,querySelector:()=>filters},el:(tag,text)=>new Node(tag,text),compactIcon:(b,name)=>{const i=new Node('img');i.src='assets/icons/'+name+'.svg';b.replaceChildren(i)},$:id=>{assert.equal(id,'explorerSources');return sources},openMyTop10:()=>opened++,render:()=>rendered++,limit:40,favoriteMembers:id=>id==='a'?['u']:['v'],collectiveScores:()=>new Map([['a',10],['b',5]])};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);ctx.updateFamilyControls();
const {row,myTop,trophy,member,menu}=ctx.familyControls;
assert.equal(toolbar.children[1],row);assert.equal(toolbar.children[2],filters);assert.equal(filters.children.length,0);assert.equal(row.hidden,false);
assert.deepEqual(row.children.map(b=>b.id),['myTop10','familyTopToggle','familyMemberToggle']);
assert.deepEqual(row.children.map(b=>b.children[1].textContent),['Mon Top 10','Top famille','Membres']);
for(const icon of row.children.map(b=>b.children[0].src))assert.ok(fs.existsSync(new URL('../prototype-tourisme-v92/'+icon,import.meta.url)));
myTop.click();assert.equal(opened,1);
trophy.click();assert.equal(menu.open,true);menu.children.find(b=>b.textContent==='Top 10').click();assert.equal(ctx.familyTop,'10');assert.equal(trophy.attrs['aria-pressed'],'true');assert.equal(menu.open,false);
member.click();menu.children.find(b=>b.textContent==='Sylvain').click();assert.equal(menu.open,true);menu.children.find(b=>b.textContent==='Tous ses favoris').click();assert.equal(ctx.familyMemberFilter,'u');assert.equal(member.attrs['aria-pressed'],'true');
assert.equal(ctx.familySelection([{id:'b',label:'B'},{id:'a',label:'A'}]).map(x=>x.id).join(','),'a');
member.click();menu.children.find(b=>b.textContent.includes('Sylvain')).click();menu.children.find(b=>b.textContent.includes('Son Top 10')).click();assert.equal(ctx.personalTopUid,'u');assert.equal(ctx.familyTop,'');assert.equal(ctx.familySelection([{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}]).map(x=>x.id).join(','),'b,a');member.click();ctx.explorerSource='tour';ctx.updateFamilyControls();assert.equal(row.hidden,true);assert.equal(menu.open,false);
ctx.explorerSource='family';ctx.sharedReady=false;ctx.updateFamilyControls();assert.equal(row.hidden,true);
ctx.sharedReady=true;ctx.familyMemberFilter='removed';ctx.updateFamilyControls();assert.equal(row.hidden,false);assert.equal(ctx.familyMemberFilter,'');assert.equal(toolbar.children.length,3);assert.equal(rendered,3);
assert.match(css,/#familyRankingTools\[hidden\]\{display:none!important\}/);
assert.match(css,/#familyRankingTools:not\(\[hidden\]\)\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
assert.match(css,/#familyRankingTools button\{[^}]*min-height:44px/);
console.log('Explorer : ligne famille compacte, libellés, icônes, menus, filtres, classement et masquage DATAtourisme OK.');
