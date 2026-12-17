import test from 'node:test';
import assert from 'node:assert/strict';
import {recipeKey,validPhoto,packRecipePhoto,createRecipePhotoApi} from '../js/recipe-photos-api.mjs';
const id='a'.repeat(64),recipe='family-'+'Z'.repeat(20),photo={id,recipe,title:'Tarte',size:18,mine:true,complete:true,deleting:false};
const jpg=new Blob([new Uint8Array(18)],{type:'image/jpeg'}),pair={photo:jpg,thumbnail:jpg};
const json=x=>Response.json(x);
test('recipe keys and paired transfer packet',async()=>{
 assert.equal(recipeKey({family:true,id:'Z'.repeat(20)}),recipe);
 assert.equal(recipeKey({id:'decouverte-150'}),'discovery-decouverte-150');
 assert.equal(recipeKey({id:'decouverte-151'}),null);
 assert.equal(recipeKey({family:true,id:'../escape'}),null);
 assert.equal(validPhoto(photo),true);assert.equal(validPhoto({...photo,size:2000001}),false);
 const packed=await packRecipePhoto(pair).arrayBuffer();assert.equal(packed.byteLength,40);assert.equal(new DataView(packed).getUint32(0),18);
 assert.throws(()=>packRecipePhoto({...pair,thumbnail:new Blob([new Uint8Array(50001)],{type:'image/jpeg'})}));
});
test('list/upload/read/thumbnail/delete enforce responses and authorization',async()=>{
 const signal=new AbortController().signal,calls=[];
 const api=createRecipePhotoApi({user:{getIdToken:async()=> 'token'},signal,fetcher:async(url,opts)=>{
  calls.push([url,opts]);assert.equal(opts.headers.Authorization,'Bearer token');assert.equal(opts.credentials,'omit');assert.equal(opts.cache,'no-store');
  if(url.endsWith('-list'))return json({recipePhotoVersion:1,photos:[photo]});
  if(url.includes('-upload?staged=1')){assert.equal(opts.headers['X-Recipe-Key'],recipe);assert.equal(opts.body.size,40);return json({verified:true,photo})}
  if(url.endsWith('-delete'))return json({deleted:true,id});
  return new Response(jpg,{headers:{'Content-Type':'image/jpeg'}});
 }});
 assert.deepEqual(await api.list(),[photo]);assert.equal((await api.upload(recipe,pair)).verified,true);assert.equal((await api.read(photo,true)).size,18);assert.equal((await api.read(photo)).size,18);await api.remove(photo);
 await assert.rejects(api.remove({...photo,mine:false}));await assert.rejects(api.read({...photo,deleting:true}));assert.equal(calls.length,5);
});
test('old worker, invalid data and switched session fail closed',async()=>{
 let active=true,n=0;const controller=new AbortController();const make=fetcher=>createRecipePhotoApi({user:{getIdToken:async()=> 'token'},signal:controller.signal,current:()=>active,fetcher});
 await assert.rejects(make(async()=>new Response(null,{status:404})).list());
 await assert.rejects(make(async()=>json({receiptVersion:1,receipts:[]})).list());
 await assert.rejects(make(async()=>json({verified:true,photo:{...photo,recipe:'discovery-decouverte-1'}})).upload(recipe,pair));
 await assert.rejects(make(async()=>new Response(new Uint8Array(20),{headers:{'Content-Type':'image/jpeg'}})).read(photo));
 await assert.rejects(make(async()=>{active=false;return json({recipePhotoVersion:1,photos:[photo]})}).list(),{name:'AbortError'});
 active=true;controller.abort();await assert.rejects(make(async()=>{n++;return json({})}).list(),{name:'AbortError'});assert.equal(n,0);
});

test('guestbook adapter uses its own key, route, validation and author rights',async()=>{
 const {createGuestbookPhotoApi,validGuestbookPhoto}=await import('../js/recipe-photos-api.mjs');
 const entry='G'.repeat(20),record={...photo,entry,title:'Souvenir'};delete record.recipe;
 assert.equal(validGuestbookPhoto(record),true);
 assert.equal(validGuestbookPhoto({...record,entry:'../evil'}),false);
 const calls=[];const api=createGuestbookPhotoApi({user:{getIdToken:async()=> 'token'},signal:new AbortController().signal,fetcher:async(url,opts)=>{
  assert.match(url,/\/family\/guestbook-photo-/);calls.push(url);
  if(url.endsWith('-list'))return json({guestbookPhotoVersion:1,photos:[record]});
  if(url.includes('-upload?staged=1')){assert.equal(opts.headers['X-Guestbook-Key'],entry);return json({verified:true,photo:record})}
  assert.equal(opts.headers['X-Guestbook-Photo-Id'],id);
  if(url.endsWith('-delete'))return json({deleted:true,id});
  return new Response(jpg,{headers:{'Content-Type':'image/jpeg'}});
 }});
 assert.deepEqual(await api.list(),[record]);await api.upload(entry,pair);await api.read(record,true);await api.remove(record);
 await assert.rejects(api.remove({...record,mine:false}));await assert.rejects(api.upload(recipe,pair));assert.equal(calls.length,4);
});

test('issue adapter uses isolated routes and rejects other owners',async()=>{
 const {createIssuePhotoApi}=await import('../js/recipe-photos-api.mjs');
 const entry='I'.repeat(20),record={...photo,entry,title:'Photo de signalement'};delete record.recipe;
 const calls=[];const api=createIssuePhotoApi({user:{getIdToken:async()=> 'token'},signal:new AbortController().signal,fetcher:async(url,opts)=>{
  assert.match(url,/\/family\/issue-photo-/);calls.push(url);
  if(url.endsWith('-list'))return json({issuePhotoVersion:1,photos:[record]});
  if(url.includes('-upload?staged=1')){assert.equal(opts.headers['X-Issue-Key'],entry);return json({verified:true,photo:record})}
  assert.equal(opts.headers['X-Issue-Photo-Id'],id);
  if(url.endsWith('-delete'))return json({deleted:true,id});
  return new Response(jpg,{headers:{'Content-Type':'image/jpeg'}});
 }});
 assert.deepEqual(await api.list(),[record]);await api.upload(entry,pair);await api.read(record,true);await api.remove(record);
 await assert.rejects(api.remove({...record,mine:false}));await assert.rejects(api.upload(recipe,pair));assert.equal(calls.length,4);
});

test('preparation and transient failure resume the exact same pair, bounded, and never retry denial',async()=>{
 const calls=[];let n=0;
 const make=fetcher=>createRecipePhotoApi({user:{getIdToken:async()=> 'token'},signal:new AbortController().signal,fetcher});
 const api=make(async(url,opts)=>{calls.push(opts.body);n++;return n===1?Response.json({prepared:true},{status:202}):n===2?Response.json({},{status:503}):json({verified:true,photo})});
 assert.equal((await api.upload(recipe,pair)).verified,true);assert.equal(calls.length,3);assert.ok(calls.every(x=>x===calls[0]));
 n=0;await assert.rejects(make(async()=>{n++;return Response.json({},{status:403})}).upload(recipe,pair));assert.equal(n,1);
 n=0;await assert.rejects(make(async()=>{n++;return Response.json({prepared:true},{status:202})}).upload(recipe,pair));assert.equal(n,2);
 n=0;await assert.rejects(make(async()=>{n++;return Response.json({},{status:503})}).upload(recipe,pair));assert.equal(n,2);
});

test('paired thumbnail batches validate packet, isolate routes and retain old worker compatibility',async()=>{
 const {createIssuePhotoApi,createGuestbookPhotoApi}=await import('../js/recipe-photos-api.mjs');
 for(const [kind,make] of [['recipe',createRecipePhotoApi],['issue',createIssuePhotoApi],['guestbook',createGuestbookPhotoApi]]){
  const p={...photo},q={...photo,id:'b'.repeat(64)};if(kind!=='recipe'){p.entry=q.entry='I'.repeat(20);delete p.recipe;delete q.recipe}
  const bytes=new Uint8Array(4+18+4);new DataView(bytes.buffer).setUint32(0,18);
  let mode='batch',calls=[];
  const api=make({user:{getIdToken:async()=> 'token'},signal:new AbortController().signal,fetcher:async(url,opts)=>{
   calls.push(url);assert.ok(url.includes('/family/'+kind+'-photo-'));
   if(url.endsWith('-list'))return json({[kind+'PhotoVersion']:1,thumbnailVersion:mode==='old'?1:2,photos:[p,q]});
   if(url.endsWith('-thumb-batch')){assert.equal(opts.headers['X-Photo-Ids'],p.id+','+q.id);return new Response(mode==='bad'?bytes.slice(0,-1):bytes,{headers:{'Content-Type':'application/octet-stream'}})}
   assert.ok(url.endsWith('-thumb'));return new Response(jpg,{headers:{'Content-Type':'image/jpeg'}});
  }});
  await api.list();const rows=await api.readThumbnails([p,q]);assert.equal(rows[0].size,18);assert.equal(rows[1],null);assert.equal(calls.length,2);
  await assert.rejects(api.readThumbnails([p,p]));await assert.rejects(api.readThumbnails([{...p,deleting:true}]));
  mode='bad';await assert.rejects(api.readThumbnails([p,q]));
  mode='old';await api.list();const legacy=await api.readThumbnails([p,q]);assert.equal(legacy[0].size,18);assert.equal(legacy[1].size,18);
 }
});
