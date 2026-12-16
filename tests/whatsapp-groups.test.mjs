import test from 'node:test';
import assert from 'node:assert/strict';
import {groupUrl,groupStore,normalizeGroups} from '../js/whatsapp-groups.mjs';
import {readFileSync} from 'node:fs';
const a='https://chat.whatsapp.com/ExampleGroup123',b='https://chat.whatsapp.com/SecondGroup123';
test('URL HTTPS exacte et sans redirection ou identifiants',()=>{
 assert.equal(groupUrl(a+'?mode=ac_t'),a);
 for(const u of ['http://chat.whatsapp.com/ExampleGroup123','https://chat.whatsapp.com.evil.example/ExampleGroup123','https://chat.whatsapp.com@evil.example/ExampleGroup123','javascript:alert(1)','https://chat.whatsapp.com/../abc','https://user@chat.whatsapp.com/ExampleGroup123','https://chat.whatsapp.com:444/ExampleGroup123'])assert.equal(groupUrl(u),'');
});
test('préférences persistantes propres à chaque UID, sans import automatique du lien historique',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 const first=groupStore(storage,'first'),second=groupStore(storage,'second');
 assert.deepEqual(first.read(),{groups:[],preferred:''});
 first.write({groups:[{name:'Famille',url:a}],preferred:''});
 assert.equal(first.read().preferred,a);
 first.write({groups:[{name:'Famille',url:a},{name:'Séjour',url:b}],preferred:b});
 assert.equal(first.read().preferred,b);assert.equal(second.read().groups.length,0);
 first.write({groups:[{name:'Famille',url:a}],preferred:b});assert.equal(first.read().preferred,a);
 assert.throws(()=>groupStore(storage,''));
});
test('doublons et entrées incorrectes écartés',()=>assert.deepEqual(normalizeGroups({groups:[{name:'A',url:a},{name:'B',url:a},{name:'',url:b}],preferred:b}),{groups:[{name:'A',url:a}],preferred:a}));
test('accueil, chevron et compte raccordés, groupe distinct des invitations',()=>{
 const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8'),ui=readFileSync(new URL('../js/family-account.js',import.meta.url),'utf8'),index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(app,/class="wa-split"/);assert.match(app,/onclick="whatsapp\(\)"/);assert.match(app,/onclick="whatsappGroups\(\)"/);assert.match(ui,/if\(data.preferred\)openGroup/);assert.match(ui,/checkMembership\(user\)/);assert.match(ui,/epoch!==rev\)return;authorized=permitted/);assert.match(ui,/noopener,noreferrer/);assert.match(index,/family-account.js\?v=1/);assert.doesNotMatch(ui,/d\.wa|inviteGroup|firebase-firestore/);
});
