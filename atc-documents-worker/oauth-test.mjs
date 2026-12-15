import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {OAuthStore} from './oauth-worker.mjs';

const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev';
const ORIGIN='https://ispagnac.latelierdescuriosites.fr';
const SCOPE='https://www.googleapis.com/auth/drive.file';
const now=Math.floor(Date.now()/1000);
const claims={sub:'owner-test',aud:'ispagnac-famille',iss:'https://securetoken.google.com/ispagnac-famille',auth_time:now-120,iat:now-60,exp:now+3600};
const authorization='Bearer '+Buffer.from('{}').toString('base64url')+'.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.fictional';
const env={GOOGLE_CLIENT_ID:'fake-client',GOOGLE_CLIENT_SECRET:'fake-secret',ATC_OWNER_FIREBASE_UID:'owner-test',ATC_OWNER_GOOGLE_EMAIL:'owner@example.invalid',ATC_LAB_FOLDER_ID:'fake-folder',ATC_TOKEN_KEY:'ab'.repeat(32),FIREBASE_WEB_API_KEY:'fake-key'};
function lab(){
 const data=new Map();
 let queue=Promise.resolve();
 const storage={
  async get(k){return structuredClone(data.get(k));},
  async put(k,v){data.set(k,structuredClone(v));},
  async delete(k){data.delete(k);},
  async setAlarm(){},
  transaction(fn){const p=queue.then(async()=>{const snapshot=structuredClone(data);try{return await fn(storage);}catch(e){data.clear();for(const [k,v] of snapshot)data.set(k,v);throw e;}});queue=p.catch(()=>{});return p;}
 };
 const store=new OAuthStore({storage},env);
 const call=(path,p={})=>store.fetch(new Request('https://internal/'+path,{method:'POST',body:JSON.stringify(path==='start'?{authorization,...p}:p)}));
 const pilot=(bytes,auth=authorization,type="application/pdf")=>store.fetch(new Request('https://internal/pilot',{method:'POST',headers:{Authorization:auth,"Content-Type":type},body:bytes}));
 return {data,call,pilot,store};
}
async function start(l){const res=await l.call('start');assert.equal(res.status,200);return new URL((await res.json()).authorizationUrl);}
let refreshStatus=200, accountStatus=200, folderStatus=200;
let pilotMode=false,pilotFile=null,pilotCreates=0,pilotLost=false,pilotCorrupt=false,pilotShared=false;
let folderCreates=0, generatedIds=0, createdFolder=null, lostCreateResponse=false;
let revoked=false, revokeOnGoogle=false, identity='owner@example.invalid', shared=false, wrongScope=false, calls=0, refreshSeen=false;
const originalFetch=globalThis.fetch;
globalThis.fetch=async (input,opts={})=>{
 const u=new URL(String(input));calls++;
 assert.equal(opts.redirect,'manual');
 if(u.hostname==='identitytoolkit.googleapis.com')return Response.json({users:[{localId:'owner-test',emailVerified:true,disabled:false,validSince:String(revoked?now-10:now-200)}]});
 if(u.hostname==='firestore.googleapis.com')return Response.json({fields:{active:{booleanValue:true}}});
 if(u.hostname==='oauth2.googleapis.com' && u.pathname==='/token'){
  const p=new URLSearchParams(opts.body);
  if(p.get('grant_type')==='refresh_token'){assert.equal(p.get('refresh_token'),'fake-refresh');refreshSeen=true;if(refreshStatus!==200)return Response.json({private:'not returned'},{status:refreshStatus});}
  else {assert.equal(p.get('grant_type'),'authorization_code');assert.match(p.get('code_verifier'),/^[a-f0-9]{64}$/);}
  return Response.json({access_token:'fake-access',refresh_token:'fake-refresh',scope:wrongScope?'wrong-scope':SCOPE,token_type:'Bearer'});
 }
 assert.equal(opts.headers.Authorization,'Bearer fake-access');
 if(u.hostname==='www.googleapis.com' && u.pathname==='/drive/v3/about'){if(revokeOnGoogle)revoked=true;if(accountStatus!==200)return Response.json({private:'not returned'},{status:accountStatus});return Response.json({user:{emailAddress:identity}});}
 if(u.hostname==='www.googleapis.com' && u.pathname==='/drive/v3/files/generateIds'){generatedIds++;return Response.json({ids:[(pilotMode?'new-file-':'new-folder-')+generatedIds]});}
 if(u.hostname==='www.googleapis.com' && u.pathname==='/drive/v3/files' && opts.method==='POST'){
  const body=JSON.parse(opts.body);assert.equal(body.name,'ATC Documents – Ispagnac');assert.equal(body.mimeType,'application/vnd.google-apps.folder');assert.match(body.id,/^new-folder-/);
  if(createdFolder===body.id)return Response.json({}, {status:409});
  folderCreates++;createdFolder=body.id;if(lostCreateResponse){lostCreateResponse=false;throw Error('response lost');}return Response.json({id:body.id});
 }
 if(u.hostname==='www.googleapis.com' && u.pathname==='/upload/drive/v3/files' && opts.method==='POST'){
  assert.equal(u.searchParams.get('uploadType'),'multipart');
  const raw=Buffer.from(await opts.body.arrayBuffer());
  const boundary=opts.headers['Content-Type'].split('boundary=')[1];
  const parts=raw.toString('latin1').split('--'+boundary);
  const meta=JSON.parse(parts[1].split('\r\n\r\n')[1].trim());
  const bytes=Buffer.from(parts[2].split('\r\n\r\n')[1].slice(0,-2),'latin1');
  assert.equal(meta.name,'Document-pilote-Ispagnac.pdf');assert.equal(meta.mimeType,'application/pdf');
  if(pilotFile?.meta.id===meta.id)return Response.json({}, {status:409});
  pilotCreates++;pilotFile={meta,bytes};
  if(pilotLost){pilotLost=false;throw Error('response lost');}
  return Response.json({id:meta.id});
 }
 if(u.hostname==='www.googleapis.com' && u.pathname.startsWith('/drive/v3/files/new-file-')){
  if(!pilotFile||u.pathname.split('/').pop()!==pilotFile.meta.id)return Response.json({}, {status:404});
  if(u.searchParams.get('alt')==='media')return new Response(pilotCorrupt?Buffer.from('%PDF-9.9 damaged'):pilotFile.bytes);
  const {meta,bytes}=pilotFile;
  return Response.json({...meta,trashed:false,ownedByMe:true,shared:pilotShared,size:String(bytes.length),capabilities:{canDownload:true}});
 }
 if(u.hostname==='www.googleapis.com' && u.pathname.startsWith('/drive/v3/files/new-folder-'))return u.pathname.endsWith('/'+createdFolder)?Response.json({mimeType:'application/vnd.google-apps.folder',trashed:false,ownedByMe:true,shared:false}):Response.json({}, {status:404});
 if(u.hostname==='www.googleapis.com' && u.pathname==='/drive/v3/files/fake-folder')return folderStatus!==200?Response.json({private:'not returned'},{status:folderStatus}):Response.json({mimeType:'application/vnd.google-apps.folder',trashed:false,ownedByMe:true,shared});
 throw Error('Unexpected mocked upstream');
};
test.after(()=>{globalThis.fetch=originalFetch;});
test('HTTP: session origin, token, method; OAuth host and missing config',async()=>{
 const call=(url,method='GET',origin)=>worker.fetch(new Request(url,{method,headers:origin?{Origin:origin}:{}}),{});
 assert.equal((await call(HOST+'/v1/session')).status,403);
 assert.equal((await call(HOST+'/v1/session','POST',ORIGIN)).status,401);
 assert.equal((await call(HOST+'/v1/session','GET',ORIGIN)).status,405);
 assert.equal((await call('http://127.0.0.1:8787/oauth/start','POST',ORIGIN)).status,403);
 assert.equal((await call(HOST+'/oauth/start','POST',ORIGIN)).status,503);
});
test('PKCE S256, state unique, concurrent start rejected',async()=>{
 const l=lab(),u=await start(l),p=l.data.get('pending');
 assert.match(u.searchParams.get('state'),/^[a-f0-9]{64}$/);
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.verifier));
 assert.equal(u.searchParams.get('code_challenge'),Buffer.from(digest).toString('base64url'));
 assert.equal(p.hash,Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(u.searchParams.get('state')))).toString('hex'));
 assert.equal((await l.call('start')).status,409);
});
test('wrong and expired state rejected before network',async()=>{
 const l=lab(),u=await start(l),n=calls;
 assert.equal((await l.call('callback',{state:'00'.repeat(32),code:'fake'})).status,400);
 l.data.get('pending').expires=Date.now()-1;
 assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,400);
 assert.equal(calls,n);
});
test('valid callback consumed once; encrypted credential and successful probe',async()=>{
 const l=lab(),u=await start(l),p={state:u.searchParams.get('state'),code:'fake'};
 assert.equal((await l.call('callback',p)).status,200);
 const saved=l.data.get('credential');
 assert.match(saved.iv,/^[a-f0-9]{24}$/);
 assert.ok(!JSON.stringify(saved).includes('fake-refresh'));
 assert.equal((await l.call('callback',p)).status,400);
 assert.equal((await l.call('probe')).status,200);
 assert.equal(refreshSeen,true);
 shared=true;try{assert.equal((await l.call('probe')).status,403);}finally{shared=false;}
 saved.cipher=(saved.cipher[0]==='0'?'1':'0')+saved.cipher.slice(1);
 assert.equal((await l.call('probe')).status,503);
});
test('wrong Google identity and wrong scope cannot store credentials',async()=>{
 const l=lab(),u=await start(l);
 identity='other@example.invalid';try{assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,503);assert.equal(l.data.has('credential'),false);}finally{identity=env.ATC_OWNER_GOOGLE_EMAIL;}
 const m=lab(),v=await start(m);wrongScope=true;
 try{assert.equal((await m.call('callback',{state:v.searchParams.get('state'),code:'fake'})).status,403);assert.equal(m.data.has('credential'),false);}finally{wrongScope=false;}
});
test('no credential, no probe',async()=>{assert.equal((await lab().call('probe')).status,409);});

test('revoked owner before callback: no credential and no Google request',async()=>{
 const l=lab(),u=await start(l);revoked=true;
 try{const before=calls;assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,403);assert.equal(calls,before+1);assert.equal(l.data.has('credential'),false);assert.equal(l.data.get('pending').session,undefined);}finally{revoked=false;}
});
test('revoked during Google exchange: credential not committed',async()=>{
 const l=lab(),u=await start(l);revokeOnGoogle=true;
 try{assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,403);assert.equal(l.data.has('credential'),false);}finally{revoked=false;revokeOnGoogle=false;}
});
test('temporary Firebase session encrypted and distinct from refresh credential',async()=>{
 const l=lab();await start(l);const p=l.data.get('pending');
 assert.ok(p.session.cipher);assert.ok(!JSON.stringify(p).includes(authorization));
 p.session.cipher=(p.session.cipher[0]==='0'?'1':'0')+p.session.cipher.slice(1);
});

 test('probe diagnostic bounded, upstream body never exposed',async()=>{
 const l=lab(),u=await start(l);assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,200);
 try{
 refreshStatus=400;let res=await l.call('probe');assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'Operation OAuth indisponible',stage:'refresh-token',upstreamStatus:400});refreshStatus=200;
 accountStatus=403;res=await l.call('probe');assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'Operation OAuth indisponible',stage:'account-check',upstreamStatus:403});accountStatus=200;
 folderStatus=404;res=await l.call('probe');assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'Operation OAuth indisponible',stage:'folder-check',upstreamStatus:404});folderStatus=200;
 const c=l.data.get('credential');c.cipher=(c.cipher[0]==='0'?'1':'0')+c.cipher.slice(1);res=await l.call('probe');assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'Operation OAuth indisponible',stage:'credential-decrypt'});
 }finally{refreshStatus=accountStatus=folderStatus=200;}
});

test('folder provision requires owner, probe never creates, retries recover same folder',async()=>{
 const l=lab(),u=await start(l);assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,200);
 const n=folderCreates;folderStatus=404;
 try{
 assert.equal((await l.call('probe')).status,503);assert.equal(folderCreates,n);
 assert.equal((await l.call('folder')).status,403);assert.equal(folderCreates,n);
 revoked=true;assert.equal((await l.call('folder',{authorization})).status,403);revoked=false;
 lostCreateResponse=true;
 assert.equal((await l.call('folder',{authorization})).status,503);assert.equal(folderCreates,n+1);
 const id=l.data.get('managedFolderCandidate');assert.equal(id,createdFolder);assert.equal(l.data.has('managedFolderId'),false);
 const res=await l.call('folder',{authorization});assert.equal(res.status,200);assert.deepEqual(await res.json(),{authorized:true,folderVerified:true,folderReady:true});assert.equal(l.data.get('managedFolderId'),id);
 assert.equal((await l.call('folder',{authorization})).status,200);assert.equal(folderCreates,n+1);
 assert.equal((await l.call('probe')).status,200);
 }finally{folderStatus=200;revoked=false;lostCreateResponse=false;}
});
test('concurrent folder provisioning reserves one ID and creates once',async()=>{
 const l=lab(),u=await start(l);assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,200);
 const n=folderCreates;const rs=await Promise.all([l.call('folder',{authorization}),l.call('folder',{authorization})]);assert.deepEqual(rs.map(r=>r.status),[200,200]);assert.equal(folderCreates,n+1);assert.equal(l.data.get('managedFolderId'),l.data.get('managedFolderCandidate'));
});


async function pilotLab(){
 pilotMode=false;pilotFile=null;pilotLost=false;pilotCorrupt=false;pilotShared=false;
 const l=lab(),u=await start(l);
 assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,200);
 assert.equal((await l.call('folder',{authorization})).status,200);
 pilotMode=true;
 return l;
}
const pdf=Buffer.from('%PDF-1.7\nexample bytes\n%%EOF');
test('pilot route: owner-only, correct origin, type and size; managed folder required',async()=>{
 const l=lab(),u=await start(l);assert.equal((await l.call('callback',{state:u.searchParams.get('state'),code:'fake'})).status,200);
 const n=pilotCreates;
 assert.equal((await l.pilot(pdf)).status,409);
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const req=(auth=authorization,origin=ORIGIN,type='application/pdf',body=pdf)=>worker.fetch(new Request(HOST+'/oauth/pilot',{method:'POST',headers:{Authorization:auth,Origin:origin,'Content-Type':type},body}),e);
 assert.equal((await req('no token')).status,403);
 assert.equal((await req(authorization,'https://other.invalid')).status,403);
 assert.equal((await req(authorization,ORIGIN,'text/plain')).status,415);
 assert.equal((await req(authorization,ORIGIN,'application/pdf',Buffer.alloc(5000001))).status,413);
 assert.equal((await req(authorization,ORIGIN,'application/pdf',Buffer.from('bad file'))).status,415);
 assert.equal(pilotCreates,n);
});
test('pilot upload readback verifies bytes, retries same ID, refuses another document',async()=>{
 const l=await pilotLab(),n=pilotCreates;
 try{
  pilotLost=true;
  assert.equal((await l.pilot(pdf)).status,503);
  assert.equal(pilotCreates,n+1);
  assert.equal(l.data.get('documentPilotV1').complete,false);
  const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
  const res=await worker.fetch(new Request(HOST+'/oauth/pilot',{method:'POST',headers:{Authorization:authorization,Origin:ORIGIN,'Content-Type':'application/pdf'},body:pdf}),e);
  assert.equal(res.status,200);assert.equal(res.headers.get('Access-Control-Allow-Origin'),ORIGIN);
  assert.equal(res.headers.get('Cache-Control'),'no-store');assert.deepEqual(await res.json(),{uploaded:true,verified:true,bytes:pdf.length});
  assert.equal(l.data.get('documentPilotV1').complete,true);
  assert.deepEqual(pilotFile.bytes,pdf);
  assert.equal(pilotCreates,n+1);
  assert.equal((await l.pilot(Buffer.from('%PDF-1.7 different'))).status,409);
  assert.equal(pilotCreates,n+1);
  assert.equal((await l.pilot(pdf,'no token')).status,403);
  pilotCorrupt=true;assert.notEqual((await l.pilot(pdf)).status,200);pilotCorrupt=false;
  pilotShared=true;assert.equal((await l.pilot(pdf)).status,409);pilotShared=false;
 }finally{pilotMode=false;pilotLost=false;pilotCorrupt=false;pilotShared=false;}
});
test('pilot concurrent retries cannot create two files',async()=>{
 const l=await pilotLab(),n=pilotCreates;
 try{
  const results=await Promise.all([l.pilot(pdf),l.pilot(pdf)]);
  assert.deepEqual(results.map(r=>r.status),[200,200]);
  assert.equal(pilotCreates,n+1);
 }finally{pilotMode=false;}
});
test('pilot fails closed if owner revoked during Google exchange',async()=>{
 const l=await pilotLab(),n=pilotCreates;
 try{
  revokeOnGoogle=true;
  assert.equal((await l.pilot(pdf)).status,403);
  assert.equal(pilotCreates,n);
  assert.equal(l.data.has('documentPilotV1'),false);
 }finally{revoked=false;revokeOnGoogle=false;pilotMode=false;}
});
