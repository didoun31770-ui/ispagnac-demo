import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {OAuthStore} from './oauth-worker.mjs';

const HOST='https://atc-documents.wispy-dust-cc1c.workers.dev';
const ORIGIN='https://ispagnac.latelierdescuriosites.fr';
const SCOPE='https://www.googleapis.com/auth/drive.file';
const now=Math.floor(Date.now()/1000);
const claims={sub:'owner-test',aud:'ispagnac-famille',iss:'https://securetoken.google.com/ispagnac-famille',auth_time:now-120,iat:now-60,exp:now+3600};
const authorization='Bearer '+Buffer.from('{}').toString('base64url')+'.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.fictional';
const env={GOOGLE_CLIENT_ID:'fake-client',GOOGLE_CLIENT_SECRET:'fake-secret',ATC_OWNER_FIREBASE_UID:'owner-test',ATC_OWNER_GOOGLE_EMAIL:'owner@example.invalid',ATC_LAB_FOLDER_ID:'fake-folder',ATC_TOKEN_KEY:'ab'.repeat(32),FIREBASE_WEB_API_KEY:'fake-key',ATC_FAMILY_PILOT_UID:'family-test'};
function lab(){
 const data=new Map();
 let queue=Promise.resolve(),alarm=null;
 const storage={
  async get(k){return structuredClone(data.get(k));},
  async put(k,v){data.set(k,structuredClone(v));},
  async delete(k){data.delete(k);},
  async setAlarm(v){alarm=v;},
  async getAlarm(){return alarm;},
  async list({prefix="",limit=1000,startAfter=""}={}){return new Map([...data].filter(([k])=>k.startsWith(prefix)&&k>startAfter).sort(([a],[b])=>a<b?-1:a>b?1:0).slice(0,limit).map(([k,v])=>[k,structuredClone(v)]));},
  transaction(fn){const p=queue.then(async()=>{const snapshot=structuredClone(data);try{return await fn(storage);}catch(e){data.clear();for(const [k,v] of snapshot)data.set(k,v);throw e;}});queue=p.catch(()=>{});return p;}
 };
 const store=new OAuthStore({storage},env);
 const call=(path,p={})=>store.fetch(new Request('https://internal/'+path,{method:'POST',body:JSON.stringify(path==='start'?{authorization,...p}:p)}));
 const pilot=(bytes,auth=authorization,type="application/pdf")=>store.fetch(new Request('https://internal/pilot',{method:'POST',headers:{Authorization:auth,"Content-Type":type},body:bytes}));
 return {data,call,pilot,store};
}
async function start(l){const res=await l.call('start');assert.equal(res.status,200);return new URL((await res.json()).authorizationUrl);}
let refreshStatus=200, accountStatus=200, folderStatus=200;
let trashLost=false,trashWrites=0;
let docMode=false,docFiles=new Map(),docCreates=0,docLost=false,mediaReads=[];
let pilotMode=false,pilotFile=null,pilotCreates=0,pilotLost=false,pilotCorrupt=false,pilotShared=false;
let folderCreates=0, generatedIds=0, createdFolder=null, lostCreateResponse=false;
let photoFolders=new Map(),photoFolderCreates=0,photoFolderLost=false, photoMoveLost=false, photoMoves=0;
let receiptExpenses=new Map(),familyRecipes=new Map(),guestbookEntries=new Map(),issueEntries=new Map();
let memberActive=true, revoked=false, revokeOnGoogle=false, identity='owner@example.invalid', shared=false, wrongScope=false, calls=0, refreshSeen=false;
let budgetEnd=Infinity, mediaGate=null;
const callKinds=[];
const originalFetch=globalThis.fetch;
globalThis.fetch=async (input,opts={})=>{
 const u=new URL(String(input));calls++;callKinds.push(u.hostname==='identitytoolkit.googleapis.com'?'identity':u.hostname==='firestore.googleapis.com'?'firestore':u.hostname==='oauth2.googleapis.com'?'oauth':u.searchParams.get('alt')==='media'?'media':u.pathname.endsWith('/about')?'account':u.searchParams.get('fields')==='mimeType,trashed,ownedByMe,shared'?'root':u.searchParams.get('fields')?.includes('capabilities(canDownload)')?'file':'folder');if(calls>budgetEnd)throw Error('simulated subrequest limit');
 assert.equal(opts.redirect,'manual');
 if(u.hostname==='identitytoolkit.googleapis.com'){
  const jwt=JSON.parse(opts.body).idToken;let uid='owner-test';try{const sub=JSON.parse(Buffer.from(jwt.split('.')[1],'base64url').toString()).sub;if(['family-test','other-test'].includes(sub))uid=sub}catch{}
  return Response.json({users:[{localId:uid,emailVerified:true,disabled:false,validSince:String(revoked?now-10:now-200)}]});
 }
 if(u.hostname==='firestore.googleapis.com'){
 if(u.pathname.includes('/familyIssues/')){
 const ownerUid=issueEntries.get(u.pathname.split('/').pop());return ownerUid?Response.json({fields:{ownerUid:{stringValue:ownerUid}}}):Response.json({}, {status:404});
 }
 if(u.pathname.includes('/familyGuestbook/')){
 const ownerUid=guestbookEntries.get(u.pathname.split('/').pop());return ownerUid?Response.json({fields:{ownerUid:{stringValue:ownerUid}}}):Response.json({}, {status:404});
 }
 if(u.pathname.includes('/familyRecipes/')){
 const title=familyRecipes.get(u.pathname.split('/').pop());return title?Response.json({fields:{title:{stringValue:title}}}):Response.json({}, {status:404});
 }
 if(u.pathname.includes('/familyExpenses/')){
  const row=receiptExpenses.get(decodeURIComponent(u.pathname.split('/').pop()));
  return row?Response.json({fields:{ownerUid:{stringValue:row.uid},label:{stringValue:row.label},date:{stringValue:row.date}}}):Response.json({}, {status:404});
 }
 return Response.json({fields:{active:{booleanValue:memberActive}}});
}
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
  const body=JSON.parse(opts.body);
  if(body.parents){
    assert.equal(body.mimeType,'application/vnd.google-apps.folder');assert.equal(body.parents.length,1);
    if(photoFolders.has(body.id))return Response.json({}, {status:409});
    photoFolderCreates++;photoFolders.set(body.id,{...body,trashed:false,ownedByMe:true,shared:false});
    if(photoFolderLost){photoFolderLost=false;throw Error('response lost');}
    return Response.json({id:body.id});
  }
  assert.equal(body.name,'ATC Documents – Ispagnac');assert.equal(body.mimeType,'application/vnd.google-apps.folder');assert.match(body.id,/^new-folder-/);
  if(createdFolder===body.id)return Response.json({}, {status:409});
  folderCreates++;createdFolder=body.id;if(lostCreateResponse){lostCreateResponse=false;throw Error('response lost');}return Response.json({id:body.id});
 }
 if(u.hostname==='www.googleapis.com' && u.pathname==='/upload/drive/v3/files' && opts.method==='POST'){
  assert.equal(u.searchParams.get('uploadType'),'multipart');
  const raw=Buffer.from(await opts.body.arrayBuffer());
  const boundary=opts.headers['Content-Type'].split('boundary=')[1];
  const parts=raw.toString('latin1').split('--'+boundary);
  const meta=JSON.parse(Buffer.from(parts[1].split('\r\n\r\n')[1].trim(),'latin1').toString('utf8'));
  const bytes=Buffer.from(parts[2].split('\r\n\r\n')[1].slice(0,-2),'latin1');
  assert.ok(['application/pdf','image/jpeg','image/png','image/webp'].includes(meta.mimeType));
  assert.ok(parts[2].startsWith('\r\nContent-Type: '+meta.mimeType+'\r\n'));
  if(docMode){
    if(docFiles.has(meta.id))return Response.json({}, {status:409});
    docCreates++;docFiles.set(meta.id,{meta,bytes});
    if(docLost){docLost=false;throw Error('response lost');}
    return Response.json({id:meta.id});
  }
  assert.equal(meta.name,'Document-pilote-Ispagnac.pdf');
  if(pilotFile?.meta.id===meta.id)return Response.json({}, {status:409});
  pilotCreates++;pilotFile={meta,bytes};
  if(pilotLost){pilotLost=false;throw Error('response lost');}
  return Response.json({id:meta.id});
 }
 if(u.hostname==='www.googleapis.com' && u.pathname.startsWith('/drive/v3/files/')&&photoFolders.has(u.pathname.split('/').pop())){
  const folder=photoFolders.get(u.pathname.split('/').pop());
  if(opts.method==='PATCH'){
    assert.deepEqual(folder.parents,[u.searchParams.get('removeParents')]);
    assert.ok(photoFolders.has(u.searchParams.get('addParents')));
    assert.equal(opts.body,'{}');folder.parents=[u.searchParams.get('addParents')];photoMoves++;
    if(photoMoveLost){photoMoveLost=false;throw Error('response lost');}
  }
  return Response.json(folder);
 }
 if(u.hostname==='www.googleapis.com' && u.pathname.startsWith('/drive/v3/files/new-file-')){
  const id=u.pathname.split('/').pop();
  const file=docMode&&docFiles.has(id)?docFiles.get(id):pilotFile?.meta.id===id?pilotFile:null;
  if(!file)return Response.json({}, {status:404});
  if(u.searchParams.get('alt')==='media'){mediaReads.push(id);if(mediaGate)await mediaGate(id);return new Response(pilotCorrupt?Buffer.from('%PDF-9.9 damaged'):file.bytes);}
  if(opts.method==='PATCH'){assert.deepEqual(JSON.parse(opts.body),{trashed:true});file.trashed=true;trashWrites++;if(trashLost){trashLost=false;throw Error('response lost');}}
  const {meta,bytes}=file;
  return Response.json({...meta,trashed:file.trashed===true,ownedByMe:true,shared:pilotShared,size:String(bytes.length),capabilities:{canDownload:true}});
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


async function docLab(){
 const l=await pilotLab();
 docMode=true;docFiles=new Map();docLost=false;
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const req=(action,{auth=authorization,origin=ORIGIN,bytes,name='Notice électrique.pdf',category='notices',id,type='application/pdf'}={})=>{
   const headers={Authorization:auth,Origin:origin};
   if(action==='move')Object.assign(headers,{'X-Album-Id':album??'invalid','X-Album-Year':String(year)});
  if(action==='upload')Object.assign(headers,{'Content-Type':type,'X-Document-Name':encodeURIComponent(name),'X-Document-Category':category});
   if(action==='download')headers['X-Document-Id']=id??'invalid';
   return worker.fetch(new Request(HOST+'/oauth/doc-'+action,{method:'POST',headers,body:bytes}),e);
 };
 return {...l,req};
}
test('multi-doc: filenames, categories, separate files, private verified download, duplicate detection',async()=>{
 const l=await docLab(),n=docCreates;
 try{
  const a=await l.req('upload',{bytes:pdf});
  assert.equal(a.status,200);const first=await a.json();
  assert.equal(first.document.name,'Notice électrique.pdf');assert.equal(first.document.category,'notices');
  assert.equal(first.duplicate,false);assert.equal(first.verified,true);
  const secondBytes=Buffer.from('%PDF-1.6 second document');
  const b=await l.req('upload',{bytes:secondBytes,name:'Facture.pdf',category:'factures'});
  assert.equal(b.status,200);const second=await b.json();
  assert.notEqual(first.document.id,second.document.id);assert.equal(docCreates,n+2);
  const list=await (await l.req('list')).json();assert.equal(list.documents.length,2);
  assert.equal(list.quota.count,2);assert.equal(list.quota.bytes,pdf.length+secondBytes.length);
  assert.ok(!JSON.stringify(list).includes('new-file-'));
  assert.ok(!JSON.stringify(list).includes('hash'));
  const d=await l.req('download',{id:first.document.id});
  assert.equal(d.status,200);assert.equal(d.headers.get('Content-Type'),'application/pdf');assert.equal(d.headers.get('Cache-Control'),'no-store');assert.equal(d.headers.get('Content-Disposition'),'attachment');
  assert.deepEqual(Buffer.from(await d.arrayBuffer()),pdf);
  const dupe=await (await l.req('upload',{bytes:pdf,name:'Autre nom.pdf',category:'maison'})).json();
  assert.equal(dupe.duplicate,true);assert.equal(dupe.document.id,first.document.id);assert.equal(dupe.document.name,first.document.name);assert.equal(docCreates,n+2);
  pilotCorrupt=true;assert.notEqual((await l.req('download',{id:first.document.id})).status,200);pilotCorrupt=false;
  pilotShared=true;assert.equal((await l.req('download',{id:first.document.id})).status,409);pilotShared=false;
  assert.equal((await l.req('download',{id:'ab'.repeat(32)})).status,404);
 }finally{docMode=false;pilotMode=false;pilotCorrupt=false;pilotShared=false;}
});
test('multi-doc: anonymous, wrong origin, wrong category, traversal, quota and invalid file blocked',async()=>{
 const l=await docLab(),n=docCreates;
 try{
  for(const action of ['list','upload','download'])assert.equal((await l.req(action,{auth:'invalid',bytes:action==='upload'?pdf:undefined})).status,403);
  assert.equal((await l.req('list',{origin:'https://other.invalid'})).status,403);
  assert.equal((await l.req('upload',{bytes:pdf,name:'../test.pdf'})).status,400);
  assert.equal((await l.req('upload',{bytes:pdf,category:'x'})).status,400);
  assert.equal((await l.req('upload',{bytes:Buffer.from('bad content')})).status,415);
  assert.equal((await l.req('upload',{bytes:Buffer.alloc(5000001)})).status,413);
  l.data.set('documentIndexV1',Array.from({length:20},(_,i)=>({id:'fake'+i,key:String(i).padStart(64,'0'),folder:l.data.get('managedFolderId'),hash:'hash'+i,size:5,complete:false,name:'Doc.pdf',category:'autres'})));
  assert.equal((await l.req('upload',{bytes:pdf})).status,429);
  l.data.set('documentIndexV1',Array.from({length:10},(_,i)=>({id:'fake'+i,key:String(i).padStart(64,'0'),folder:l.data.get('managedFolderId'),hash:'hash'+i,size:5000000,complete:false,name:'Doc.pdf',category:'autres'})));
  assert.equal((await l.req('upload',{bytes:pdf})).status,429);
  assert.equal(docCreates,n);
 }finally{docMode=false;pilotMode=false;}
});
test('multi-doc: lost response leaves resumable reservation, same PDF concurrency deduplicates',async()=>{
 const l=await docLab(),n=docCreates;
 try{
  docLost=true;assert.equal((await l.req('upload',{bytes:pdf})).status,503);
  assert.equal(docCreates,n+1);
  const pending=await (await l.req('list')).json();assert.equal(pending.documents[0].complete,false);
  assert.equal((await l.req('download',{id:pending.documents[0].id})).status,404);
  const a=await l.req('upload',{bytes:pdf});assert.equal(a.status,200);assert.equal((await a.json()).duplicate,true);
  const second=Buffer.from('%PDF-1.5 another file');
  const both=await Promise.all([l.req('upload',{bytes:second}),l.req('upload',{bytes:second})]);
  assert.deepEqual(both.map(x=>x.status),[200,200]);assert.equal(docCreates,n+2);
  assert.equal(l.data.get('documentIndexV1').length,2);
 }finally{docMode=false;pilotMode=false;docLost=false;}
});
test('multi-doc: existing pilot listed and download verified, duplicate cannot replace pilot',async()=>{
 const l=await pilotLab();
 try{
  assert.equal((await l.pilot(pdf)).status,200);
  const old=structuredClone(l.data.get('documentPilotV1'));
  const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
  const req=(action,body,headers={})=>worker.fetch(new Request(HOST+'/oauth/doc-'+action,{method:'POST',headers:{Authorization:authorization,Origin:ORIGIN,...headers},body}),e);
  const list=await (await req('list')).json();assert.equal(list.documents[0].id,'pilot');
  const d=await req('download',undefined,{'X-Document-Id':'pilot'});assert.equal(d.status,200);assert.deepEqual(Buffer.from(await d.arrayBuffer()),pdf);
  const u=await req('upload',pdf,{'Content-Type':'application/pdf','X-Document-Name':'Duplicate.pdf','X-Document-Category':'autres'});assert.equal(u.status,200);assert.equal((await u.json()).duplicate,true);
  assert.equal(l.data.has('documentIndexV1'),false);assert.deepEqual(l.data.get('documentPilotV1'),old);
 }finally{pilotMode=false;}
});
test('multi-doc: revocation during Google exchange blocks upload and delivery',async()=>{
 const l=await docLab(),n=docCreates;
 try{
  revokeOnGoogle=true;assert.equal((await l.req('upload',{bytes:pdf})).status,403);assert.equal(docCreates,n);
  revokeOnGoogle=false;revoked=false;
  const a=await (await l.req('upload',{bytes:pdf})).json();
  revokeOnGoogle=true;assert.equal((await l.req('download',{id:a.document.id})).status,403);
 }finally{revoked=false;revokeOnGoogle=false;docMode=false;pilotMode=false;}
});


// Synthetic format headers exercising the bounded parser, not real photographs.
function pngHeader(w=24,h=16,tail=0){
 const b=Buffer.alloc(40);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.writeUInt32BE(13,8);b.write('IHDR',12);b.writeUInt32BE(w,16);b.writeUInt32BE(h,20);b[24]=8;b[25]=2;b[39]=tail;return b;
}
const jpegHeader=Buffer.from([255,216,255,192,0,11,8,0,16,0,24,1,1,17,0,255,217]);
function webpHeader(){
 const b=Buffer.alloc(30);b.write('RIFF',0);b.writeUInt32LE(22,4);b.write('WEBPVP8X',8);b.writeUInt32LE(10,16);b[24]=23;b[27]=15;return b;
}
async function photoLab(){
 const l=await docLab();
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const req=(action,{auth=authorization,origin=ORIGIN,bytes,name='Vacances.png',mime='image/png',album,id,ids,year,family=false,start,end}={})=>{
  const headers={Authorization:auth,Origin:origin};
  if(action==='album'){headers['X-Album-Name']=encodeURIComponent(name);if(year!==undefined)headers['X-Album-Year']=String(year);if(start!==undefined)headers['X-Album-Start']=start;if(end!==undefined)headers['X-Album-End']=end;}
  if(action==='move')Object.assign(headers,{'X-Album-Id':album??'invalid','X-Album-Year':String(year)});
  if(action==='upload')Object.assign(headers,{'Content-Type':mime,'X-Photo-Name':encodeURIComponent(name),'X-Album-Id':album??'invalid'});
  if(action==='album-delete')headers['X-Album-Id']=album??'invalid';
  if(['read','thumb-read','thumb-upload','delete'].includes(action))headers['X-Photo-Id']=id??'invalid';
  if(action==='thumb-upload')headers['Content-Type']=mime;
  if(action==='thumb-batch'||action==='read-batch')headers['X-Photo-Ids']=ids;
  return worker.fetch(new Request(HOST+(family?'/family/photo-':'/oauth/photo-')+action,{method:'POST',headers,body:bytes}),e);
 };
 return {...l,photo:req};
}
test('photos: albums, PNG JPEG WebP original bytes, private list and read, duplicate across albums',async()=>{
 const l=await photoLab(),n=docCreates;
 try{
  const a=await l.photo('album',{name:'Noël 2026'});assert.equal(a.status,200);const album=(await a.json()).album;
  const b=await (await l.photo('album',{name:'NOËL 2026'})).json();assert.equal(b.duplicate,true);assert.equal(b.album.id,album.id);
  const c=await (await l.photo('album',{name:'Été 2027'})).json();
  const formats=[{bytes:pngHeader(),name:'Église.png',mime:'image/png'},{bytes:jpegHeader,name:'Maison.jpg',mime:'image/jpeg'},{bytes:webpHeader(),name:'Jardin.webp',mime:'image/webp'}];
  for(const f of formats){
   const u=await l.photo('upload',{...f,album:album.id});assert.equal(u.status,200);
   const p=(await u.json()).photo;assert.equal(p.name,f.name);assert.equal(p.width,24);assert.equal(p.height,16);assert.equal(p.mime,f.mime);
   const r=await l.photo('read',{id:p.id});assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),f.mime);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.deepEqual(Buffer.from(await r.arrayBuffer()),f.bytes);
  }
  const duplicate=await (await l.photo('upload',{...formats[0],album:c.album.id,name:'Autre.png'})).json();assert.equal(duplicate.duplicate,true);assert.equal(duplicate.photo.album,album.id);assert.equal(docCreates,n+3);
  const list=await (await l.photo('list')).json();assert.equal(list.albums.length,2);assert.equal(list.photos.length,3);assert.equal(list.quota.count,3);assert.ok(!JSON.stringify(list).includes('new-file-'));assert.ok(!JSON.stringify(list).includes('hash'));
  assert.equal((await l.photo('read',{id:'ab'.repeat(32)})).status,404);
  pilotShared=true;assert.equal((await l.photo('read',{id:list.photos[0].id})).status,409);pilotShared=false;
  pilotCorrupt=true;assert.notEqual((await l.photo('read',{id:list.photos[0].id})).status,200);pilotCorrupt=false;
 }finally{docMode=false;pilotMode=false;pilotShared=false;pilotCorrupt=false;}
});
test('photos: owner-only, format spoof, pixel limits, quotas and invalid album rejected',async()=>{
 const l=await photoLab(),n=docCreates;
 try{
  for(const action of ['list','album','upload','read'])assert.equal((await l.photo(action,{auth:'invalid'})).status,403);
  assert.equal((await l.photo('list',{origin:'https://other.invalid'})).status,403);
  assert.equal((await l.photo('album',{name:'../album'})).status,400);
  const album=(await (await l.photo('album',{name:'Test'})).json()).album;
  assert.equal((await l.photo('upload',{bytes:pngHeader(),album:'ab'.repeat(32)})).status,400);
  assert.equal((await l.photo('upload',{bytes:pngHeader(),album:album.id,name:'x.jpg',mime:'image/jpeg'})).status,415);
  assert.equal((await l.photo('upload',{bytes:pngHeader(12000,12000),album:album.id})).status,415);
  assert.equal((await l.photo('upload',{bytes:Buffer.alloc(5000001),album:album.id})).status,413);
  const idx=l.data.get('photoIndexV1');
  for(let i=1;i<100;i++)idx.albums.push({key:String(i).padStart(64,'0'),folder:l.data.get('managedFolderId'),name:'Album '+i});
  l.data.set('photoIndexV1',idx);
  assert.equal((await l.photo('album',{name:'Quota'})).status,429);
  idx.photos=Array.from({length:500},(_,i)=>({id:'fake'+i,key:String(i).padStart(64,'0'),folder:l.data.get('managedFolderId'),album:album.id,hash:'fake'+i,size:5000000,complete:false,name:'Image.png',mime:'image/png'}));
  l.data.set('photoIndexV1',idx);
  assert.equal((await l.photo('upload',{bytes:pngHeader(),album:album.id})).status,429);
  assert.equal(docCreates,n);
 }finally{docMode=false;pilotMode=false;}
});
test('photos: response lost, resume same original, concurrency and revoked owner',async()=>{
 const l=await photoLab(),n=docCreates;
 try{
  const album=(await (await l.photo('album',{name:'Test'})).json()).album;
  const f={bytes:pngHeader(),album:album.id};
  docLost=true;assert.equal((await l.photo('upload',f)).status,503);
  const pending=(await (await l.photo('list')).json()).photos[0];assert.equal(pending.complete,false);assert.equal((await l.photo('read',{id:pending.id})).status,404);
  assert.equal((await l.photo('upload',f)).status,200);assert.equal(docCreates,n+1);
  const second={...f,bytes:pngHeader(25,16)};
  const both=await Promise.all([l.photo('upload',second),l.photo('upload',second)]);
  assert.deepEqual(both.map(r=>r.status),[200,200]);assert.equal(docCreates,n+2);
  revokeOnGoogle=true;assert.equal((await l.photo('upload',{...f,bytes:pngHeader(26,16)})).status,403);assert.equal(docCreates,n+2);
  assert.equal((await l.photo('read',{id:pending.id})).status,403);
 }finally{docMode=false;pilotMode=false;docLost=false;revoked=false;revokeOnGoogle=false;}
});


test('dated albums: private physical tree, same name across years, legacy root preserved',async()=>{
 const l=await photoLab(),n=photoFolderCreates;
 try{
  const legacy=(await (await l.photo('album',{name:'Archives'})).json()).album;
  const old=(await (await l.photo('upload',{album:legacy.id,bytes:pngHeader()})).json()).photo;
  const a=await l.photo('album',{name:'Vacances',year:2012});assert.equal(a.status,200);const album=(await a.json()).album;
  assert.equal(album.year,2012);assert.equal(album.folderReady,true);assert.equal(photoFolderCreates,n+3);
  const retry=await (await l.photo('album',{name:'VACANCES',year:2012})).json();assert.equal(retry.duplicate,true);assert.equal(retry.album.id,album.id);assert.equal(photoFolderCreates,n+3);
  const b=await (await l.photo('album',{name:'Vacances',year:2013})).json();assert.notEqual(b.album.id,album.id);assert.equal(photoFolderCreates,n+5);
  const c=await (await l.photo('album',{name:'Noël',year:2012})).json();assert.equal(c.album.year,2012);assert.equal(photoFolderCreates,n+6);
  assert.equal((await l.photo('album',{name:'Invalide',year:1600})).status,400);
  const up=await l.photo('upload',{album:album.id,bytes:pngHeader(25,16)});assert.equal(up.status,200);
  const p=(await up.json()).photo;
  const rec=l.data.get('photoIndexV1').photos.find(x=>x.key===p.id);
  const child=photoFolders.get(rec.parent),year=photoFolders.get(child.parents[0]),parent=photoFolders.get(year.parents[0]);
  assert.equal(child.name,'Vacances');assert.equal(year.name,'2012');assert.equal(parent.name,'Photographies');assert.deepEqual(parent.parents,[l.data.get('managedFolderId')]);
  assert.deepEqual(docFiles.get(rec.id).meta.parents,[rec.parent]);
  assert.equal((await l.photo('read',{id:p.id})).status,200);
  assert.equal((await l.photo('read',{id:old.id})).status,200);
  child.shared=true;assert.notEqual((await l.photo('read',{id:p.id})).status,200);child.shared=false;
  year.parents=['wrong-parent'];assert.notEqual((await l.photo('read',{id:p.id})).status,200);
  const list=await (await l.photo('list')).json();assert.equal(list.albumYearVersion,2);assert.equal(list.albums.find(x=>x.id===legacy.id).year,null);
  assert.ok(!JSON.stringify(list).includes(rec.parent));
 }finally{docMode=false;pilotMode=false;}
});
test('dated albums: lost Drive response and concurrency reuse reservations',async()=>{
 const l=await photoLab(),n=photoFolderCreates;
 try{
  photoFolderLost=true;
  assert.equal((await l.photo('album',{name:'Souvenirs',year:2001})).status,503);
  const pending=(await (await l.photo('list')).json()).albums[0];assert.equal(pending.folderReady,false);
  assert.equal((await l.photo('upload',{album:pending.id,bytes:pngHeader()})).status,409);
  const both=await Promise.all([l.photo('album',{name:'Souvenirs',year:2001}),l.photo('album',{name:'Souvenirs',year:2001})]);
  assert.ok(both.every(x=>x.status===200));const results=await Promise.all(both.map(x=>x.json()));
  assert.ok(results.every(x=>x.album.id===pending.id&&x.album.folderReady));
  assert.equal(photoFolderCreates,n+3);
 }finally{docMode=false;pilotMode=false;photoFolderLost=false;}
});

test('undated album and reclassification retain IDs, bytes and quota; conflicts refused',async()=>{
 const l=await photoLab(),n=photoMoves;
 try{
  const a=(await (await l.photo('album',{name:'Souvenir',year:'undated'})).json()).album;
  assert.equal(a.year,null);assert.equal(a.managed,true);
  const bytes=pngHeader(26,16),up=await l.photo('upload',{album:a.id,bytes});assert.equal(up.status,200);const p=(await up.json()).photo;
  const rec=l.data.get('photoIndexV1').photos.find(x=>x.key===p.id),child=photoFolders.get(rec.parent);
  assert.equal(photoFolders.get(child.parents[0]).name,'Non daté');
  const before=docCreates;
  assert.equal((await l.photo('move',{album:a.id,year:2010,auth:'invalid'})).status,403);
  const other=(await (await l.photo('album',{name:'SOUVENIR',year:2011})).json()).album;
  assert.equal((await l.photo('move',{album:a.id,year:2011})).status,409);
  assert.equal((await l.photo('move',{album:a.id,year:2010})).status,200);
  assert.equal(photoFolders.get(child.parents[0]).name,'2010');
  assert.equal(photoMoves,n+1);
  assert.equal((await l.photo('move',{album:a.id,year:2010})).status,200);assert.equal(photoMoves,n+1);
  assert.equal((await l.photo('move',{album:a.id,year:'undated'})).status,200);
  const list=await (await l.photo('list')).json();assert.equal(list.quota.count,1);assert.equal(list.quota.albums,2);assert.equal(list.albums.find(x=>x.id===a.id).year,null);
  const read=await l.photo('read',{id:p.id});assert.equal(read.status,200);assert.deepEqual(Buffer.from(await read.arrayBuffer()),bytes);
  assert.equal(docCreates,before);assert.equal(l.data.get('photoIndexV1').photos[0].id,rec.id);
 }finally{docMode=false;pilotMode=false;}
});
test('reclassification interruption resumes same move and blocks conflicting writes',async()=>{
 const l=await photoLab(),n=photoMoves;
 try{
  const a=(await (await l.photo('album',{name:'Voyage',year:2009})).json()).album;
  const p=(await (await l.photo('upload',{album:a.id,bytes:pngHeader()})).json()).photo;
  photoMoveLost=true;assert.equal((await l.photo('move',{album:a.id,year:2010})).status,503);
  const pending=(await (await l.photo('list')).json()).albums[0];assert.equal(pending.moving,true);assert.equal(pending.moveTarget,'2010');
  assert.equal((await l.photo('move',{album:a.id,year:2011})).status,409);
  assert.equal((await l.photo('album',{name:'Voyage',year:2010})).status,409);
  assert.equal((await l.photo('read',{id:p.id})).status,409);
  assert.equal((await l.photo('upload',{album:a.id,bytes:pngHeader(25)})).status,409);
  assert.equal((await l.photo('move',{album:a.id,year:2010})).status,200);assert.equal(photoMoves,n+1);
  assert.equal((await l.photo('read',{id:p.id})).status,200);
  const legacy=(await (await l.photo('album',{name:'Ancien'})).json()).album;
  assert.equal((await l.photo('move',{album:legacy.id,year:2010})).status,409);
 }finally{docMode=false;pilotMode=false;photoMoveLost=false;}
});

const memberAuth=uid=>'Bearer '+Buffer.from('{}').toString('base64url')+'.'+Buffer.from(JSON.stringify({...claims,sub:uid})).toString('base64url')+'.fictional';
test('family access: all verified active members; owner routes remain private; separate index and folder',async()=>{
 const l=await photoLab(),testAuth=memberAuth('family-test'),other=memberAuth('other-test');
 const family=(action,opts={})=>l.photo(action,{family:true,auth:testAuth,...opts});
 try{
  assert.equal((await family('list',{auth:other})).status,200);
  memberActive=false;assert.equal((await family('list')).status,403);memberActive=true;
  assert.equal((await family('list',{auth:'invalid'})).status,403);
  assert.equal((await family('list',{origin:'https://example.invalid'})).status,403);
  assert.equal((await l.photo('list',{auth:testAuth})).status,403);
  assert.equal((await family('move',{album:'aa'.repeat(32),year:2023})).status,404);
  const old=(await (await l.photo('album',{name:'Demo',year:2023})).json()).album;
  const oldPhoto=(await (await l.photo('upload',{album:old.id,bytes:pngHeader()})).json()).photo;
  assert.equal((await (await family('list')).json()).albums.length,0);
  assert.equal((await family('read',{id:oldPhoto.id})).status,404);
  assert.equal((await family('upload',{album:old.id,bytes:pngHeader()})).status,400);
  const result=await family('album',{name:'Vacances'});assert.equal(result.status,200);const album=(await result.json()).album;
  assert.equal(album.year,null);assert.equal(album.start,'');assert.equal(album.creatorUid,'family-test');assert.equal(album.mine,true);
  const dateAlbum=(await (await family('album',{name:'Été',start:'2023-08-03'})).json()).album;
  assert.equal(dateAlbum.year,2023);assert.equal(dateAlbum.start,'2023-08-03');
  assert.equal((await family('album',{name:'Invalide',year:2024,start:'2023-08-03'})).status,400);
  assert.equal((await family('album',{name:'Invalide',start:'2023-02-29'})).status,400);
  assert.equal((await family('album',{name:'Invalide',start:'2023-08-04',end:'2023-08-03'})).status,400);
  const rec=l.data.get('familyPhotoIndexV1').albums[0],root=l.data.get('managedFolderId');
  const folder=l.data.get('familyPhotoFoldersV1:'+root+':album:'+rec.key);
  assert.equal(photoFolders.get(photoFolders.get(folder.id).parents[0]).name,'Non daté');
  const rootRef=l.data.get('familyPhotoFoldersV1:'+root+':photos');assert.equal(photoFolders.get(rootRef.id).name,'Photographies familiales');
  const p=(await (await family('upload',{album:album.id,bytes:pngHeader()})).json()).photo;
  assert.equal(p.contributorUid,'family-test');assert.equal(p.mine,true);assert.notEqual(p.id,oldPhoto.id);
  const p2=(await (await family('upload',{auth:authorization,album:album.id,bytes:pngHeader(25)})).json()).photo;
  assert.equal(p2.contributorUid,'owner-test');assert.equal(p2.mine,true);
  const view=await (await family('list')).json();
  assert.equal(view.photos.length,2);assert.equal(view.photos.find(x=>x.id===p2.id).mine,false);
  assert.ok(!JSON.stringify(view).includes('new-file-'));assert.ok(!JSON.stringify(view).includes('hash'));
  const r=await family('read',{auth:other,id:p.id});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),pngHeader());
  assert.equal((await l.photo('read',{id:p.id})).status,404);
  const dup=await (await family('upload',{auth:authorization,album:album.id,bytes:pngHeader()})).json();assert.equal(dup.duplicate,true);assert.equal(dup.photo.contributorUid,'family-test');
  const otherAlbum=await (await family('upload',{album:dateAlbum.id,bytes:pngHeader()})).json();assert.equal(otherAlbum.duplicate,false);
  assert.equal((await (await l.photo('list')).json()).photos.length,1);
  revokeOnGoogle=true;assert.equal((await family('read',{id:p.id})).status,403);
 }finally{docMode=false;pilotMode=false;memberActive=true;revoked=false;revokeOnGoogle=false;}
});
test('family access: absent configured pilot UID does not deny ordinary member, interruption cannot be attributed to another member',async()=>{
 const saved=env.ATC_FAMILY_PILOT_UID;
 delete env.ATC_FAMILY_PILOT_UID;
 let l;
 try{
  l=await photoLab();const testAuth=memberAuth('family-test');
  assert.equal((await l.photo('list',{family:true,auth:testAuth})).status,200);
  assert.equal((await l.photo('list',{family:true,auth:authorization})).status,200);
 }finally{env.ATC_FAMILY_PILOT_UID=saved;docMode=false;pilotMode=false;}
 l=await photoLab();const opts={family:true,auth:memberAuth('family-test')};
 try{
  const a=(await (await l.photo('album',{...opts,name:'Interruption'})).json()).album;
  docLost=true;assert.equal((await l.photo('upload',{...opts,album:a.id,bytes:pngHeader(27)})).status,503);
  assert.equal((await (await l.photo('list',{family:true})).json()).photos.length,0);
  assert.equal((await l.photo('upload',{family:true,album:a.id,bytes:pngHeader(27)})).status,409);
  const retry=await l.photo('upload',{...opts,album:a.id,bytes:pngHeader(27)});assert.equal(retry.status,200);assert.equal((await retry.json()).photo.contributorUid,'family-test');
 }finally{docMode=false;pilotMode=false;docLost=false;}
});
test('family access: enlarged quota isolation, direct durable-object checks, no legacy reads through family routes',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Limite',year:2023})).json()).album;
  const idx=l.data.get('familyPhotoIndexV1'),folder=l.data.get('managedFolderId');
  for(let i=1;i<100;i++)idx.albums.push({key:String(i).padStart(64,'0'),folder,name:'Album '+i,year:2023,creatorUid:'family-test',folderReady:true});
  l.data.set('familyPhotoIndexV1',idx);
  assert.equal((await call('album',{name:'Quota'})).status,429);
  assert.equal((await l.photo('album',{name:'Owner indépendant'})).status,200);
  idx.photos=Array.from({length:500},(_,i)=>({id:'fake'+i,key:String(i).padStart(64,'0'),folder,album:a.id,hash:'fake'+i,size:5000000,complete:false,name:'Image.png',mime:'image/png',contributorUid:'family-test'}));
  l.data.set('familyPhotoIndexV1',idx);
  assert.equal((await call('upload',{album:a.id,bytes:pngHeader()})).status,429);
  const direct=new Request('https://internal/family/photo-list',{method:'POST',headers:{Authorization:memberAuth('other-test')}});
  assert.equal((await l.store.fetch(direct)).status,200);
  memberActive=false;assert.equal((await l.store.fetch(direct)).status,403);memberActive=true;
  const directOwner=new Request('https://internal/photo-list',{method:'POST',headers:{Authorization:auth}});
  assert.equal((await l.store.fetch(directOwner)).status,403);
 }finally{docMode=false;pilotMode=false;}
});


test('private thumbnails: old photo backfill, contributor only, isolated, quota and bytes verified',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Miniatures'})).json()).album;
  const p=(await (await call('upload',{album:a.id,bytes:pngHeader()})).json()).photo;
  assert.equal(p.thumbnailReady,false);
  assert.equal((await call('thumb-read',{id:p.id})).status,404);
  assert.equal((await call('thumb-upload',{auth:authorization,id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,403);
  assert.equal((await call('thumb-upload',{id:p.id,bytes:pngHeader(),mime:'image/jpeg'})).status,415);
  assert.equal((await call('thumb-upload',{id:p.id,bytes:Buffer.alloc(50001),mime:'image/jpeg'})).status,413);
  const large=Buffer.from(jpegHeader);large.writeUInt16BE(361,9);
  assert.equal((await call('thumb-upload',{id:p.id,bytes:large,mime:'image/jpeg'})).status,415);
  const n=docCreates;
  const r=await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'});
  assert.equal(r.status,200);assert.equal((await r.json()).thumbnailReady,true);
  assert.equal(docCreates,n+1);
  assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);
  assert.equal(docCreates,n+1);
  const list=await (await call('list')).json();assert.equal(list.thumbnailVersion,2);assert.equal(list.photos[0].thumbnailReady,true);
  assert.equal(list.quota.bytes,p.size+jpegHeader.length);
  assert.ok(!JSON.stringify(list).includes('sourceHash'));
  const before=mediaReads.length;const read=await call('thumb-read',{auth:authorization,id:p.id});
  const stored=l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===p.id);assert.deepEqual(mediaReads.slice(before),[stored.thumbnail.id]);
  assert.equal(read.status,200);assert.equal(read.headers.get('Cache-Control'),'no-store');assert.deepEqual(Buffer.from(await read.arrayBuffer()),jpegHeader);
  assert.equal((await call('thumb-read',{auth:'invalid',id:p.id})).status,403);
  assert.equal((await call('thumb-read',{id:'ab'.repeat(32)})).status,404);
  assert.equal((await l.photo('thumb-read',{id:p.id})).status,404);
  pilotCorrupt=true;assert.notEqual((await call('thumb-read',{id:p.id})).status,200);pilotCorrupt=false;
  revokeOnGoogle=true;assert.equal((await call('thumb-read',{id:p.id})).status,403);
 }finally{docMode=false;pilotMode=false;pilotCorrupt=false;revoked=false;revokeOnGoogle=false;}
});
test('private thumbnails: lost upload resumes reservation; parallel reads do not fetch full image',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Reprise miniatures'})).json()).album;
  const p=(await (await call('upload',{album:a.id,bytes:pngHeader()})).json()).photo;
  docLost=true;const n=docCreates;
  assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,503);
  assert.equal((await call('thumb-read',{id:p.id})).status,404);
  assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);
  assert.equal(docCreates,n+1);
  const before=mediaReads.length;
  const results=await Promise.all([call('thumb-read',{id:p.id}),call('thumb-read',{id:p.id})]);
  assert.ok(results.every(r=>r.status===200));
  const thumb=l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===p.id).thumbnail.id;
  assert.deepEqual(mediaReads.slice(before),[thumb,thumb]);
 }finally{docMode=false;pilotMode=false;docLost=false;}
});

test('batch thumbnails: one request, shared parent, no full-byte reads, invalid IDs and revocation',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Lot'})).json()).album;
  const photos=[];
  for(const w of [24,25,26]){
   const p=(await (await call('upload',{album:a.id,bytes:pngHeader(w)})).json()).photo;
   assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);photos.push(p);
  }
  const ids=photos.map(p=>p.id).join(",");
  for(const k of l.data.keys())if(k.startsWith("familyThumbCacheV1:"))l.data.delete(k);
  const n=calls,prior=mediaReads.length;
  const r=await call('thumb-batch',{ids});assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('Content-Type'),'application/octet-stream');
  const batchCalls=calls-n,bytes=Buffer.from(await r.arrayBuffer());
  let offset=0;for(const p of photos){const len=bytes.readUInt32BE(offset);offset+=4;assert.equal(len,jpegHeader.length);assert.deepEqual(bytes.subarray(offset,offset+len),jpegHeader);offset+=len;}
  assert.equal(offset,bytes.length);
  const thumbIds=l.data.get('familyPhotoIndexV1').photos.map(p=>p.thumbnail.id);
  assert.deepEqual(mediaReads.slice(prior).sort(),thumbIds.sort());
  const before=calls;for(const p of photos)assert.equal((await call('thumb-read',{id:p.id})).status,200);
  assert.equal(batchCalls,22);assert.equal(calls-before,54);console.log('Batch upstream calls: '+batchCalls+' versus '+(calls-before)+' separate');
  assert.equal((await call('thumb-batch',{ids:photos[0].id+','+photos[0].id})).status,400);
  assert.equal((await call('thumb-batch',{ids,auth:'invalid'})).status,403);
  const missing=await call('thumb-batch',{ids:photos[0].id+','+'f'.repeat(64)});assert.equal(missing.status,200);
  const mb=Buffer.from(await missing.arrayBuffer());assert.equal(mb.readUInt32BE(4+jpegHeader.length),0);
  for(const k of l.data.keys())if(k.startsWith("familyThumbCacheV1:"))l.data.delete(k);
  pilotCorrupt=true;const bad=await call('thumb-batch',{ids});assert.deepEqual(Buffer.from(await bad.arrayBuffer()),Buffer.alloc(12));pilotCorrupt=false;
  revokeOnGoogle=true;assert.equal((await call('thumb-batch',{ids})).status,403);
 }finally{docMode=false;pilotMode=false;revoked=false;revokeOnGoogle=false;pilotCorrupt=false;}
});
test('private persistent cache: warm batch uses only Firebase, denies revoked member, expires and invalidates',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Cache privé'})).json()).album;
  const photos=[];
  for(const w of [24,25,26]){
   const p=(await (await call('upload',{album:a.id,bytes:pngHeader(w)})).json()).photo;
   assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);photos.push(p);
  }
  const ids=photos.map(p=>p.id).join(","),keys=photos.map(p=>"familyThumbCacheV1:"+p.id);
  assert.ok(keys.every(k=>l.data.has(k)));
  const before=calls,prior=mediaReads.length;
  const r=await call('thumb-batch',{ids});assert.equal(r.status,200);assert.equal(calls-before,2);assert.equal(mediaReads.length,prior);
  const bytes=Buffer.from(await r.arrayBuffer());assert.equal(bytes.length,3*(4+jpegHeader.length));
  console.log("Warm batch upstream calls: "+(calls-before)+" (Firebase only)");
  memberActive=false;assert.equal((await call('thumb-batch',{ids})).status,403);memberActive=true;
  revoked=true;assert.equal((await call('thumb-batch',{ids})).status,403);revoked=false;
  assert.equal((await call('thumb-batch',{ids,auth:memberAuth('other-test')})).status,200);
  const direct=new Request('https://internal/family/photo-thumb-batch',{method:'POST',headers:{Authorization:'invalid','X-Photo-Ids':ids}});
  assert.equal((await l.store.fetch(direct)).status,403);
  // Expiry and external Drive tampering: expired copies are never served.
  const item=l.data.get(keys[0]);item.expires=Date.now()-1;l.data.set(keys[0],item);
  pilotCorrupt=true;
  const expired=await call('thumb-batch',{ids:photos[0].id});assert.equal(expired.status,200);assert.deepEqual(Buffer.from(await expired.arrayBuffer()),Buffer.alloc(4));
  pilotCorrupt=false;
  await l.store.alarm();assert.equal(l.data.has(keys[0]),false);assert.equal(l.data.has(keys[1]),true);
  const cold=await call('thumb-batch',{ids:photos[0].id});assert.equal(cold.status,200);assert.equal((await cold.arrayBuffer()).byteLength,4+jpegHeader.length);assert.equal(l.data.has(keys[0]),true);
  // Simulate record removed by future deletion operation: stale cached bytes never accessible.
  const idx=l.data.get('familyPhotoIndexV1');idx.photos=idx.photos.filter(p=>p.key!==photos[0].id);l.data.set('familyPhotoIndexV1',idx);
  assert.equal((await call('thumb-batch',{ids:photos[0].id})).status,404);
  await l.store.alarm();assert.equal(l.data.has(keys[0]),false);
  // Tampered cache must be checked and replaced only from validated Drive.
  const corrupt=l.data.get(keys[1]);corrupt.bytes=new Uint8Array(jpegHeader.length).buffer;l.data.set(keys[1],corrupt);
  const readBefore=mediaReads.length;
  const fixed=await call('thumb-batch',{ids:photos[1].id});assert.equal(fixed.status,200);assert.equal(mediaReads.length,readBefore+1);
  assert.deepEqual(Buffer.from(l.data.get(keys[1]).bytes),jpegHeader);
 }finally{docMode=false;pilotMode=false;memberActive=true;revoked=false;pilotCorrupt=false;}
});

test('family removal: creator alone, own contribution, thumbnail, retry, quota and isolation',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Suppression'})).json()).album;
  const p=(await (await call('upload',{album:a.id,bytes:pngHeader()})).json()).photo;
  const q=(await (await call('upload',{auth:authorization,album:a.id,bytes:pngHeader(25)})).json()).photo;
  assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);
  let idx=l.data.get('familyPhotoIndexV1'),record=idx.photos.find(x=>x.key===p.id);
  const n=trashWrites;
  assert.equal((await call('list')).status,200);
  assert.equal((await (await call('list')).json()).albums[0].canDelete,false);
  assert.equal((await call('album-delete',{album:a.id})).status,403);
  assert.equal((await call('album-delete',{album:a.id,auth:authorization})).status,403);
  assert.equal((await call('delete',{id:q.id})).status,403);
  assert.equal((await call('delete',{id:p.id,auth:authorization})).status,403);
  assert.equal((await call('delete',{id:'ab'.repeat(32)})).status,404);
  assert.equal(trashWrites,n);
  trashLost=true;assert.equal((await call('delete',{id:p.id})).status,503);
  assert.equal(l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===p.id).deleting,true);
  assert.equal(l.data.has('familyThumbCacheV1:'+p.id),false);
  assert.equal((await call('read',{id:p.id})).status,404);
  assert.equal((await call('thumb-read',{id:p.id})).status,404);
  assert.equal((await call('delete',{id:p.id})).status,200);
  assert.equal(docFiles.get(record.id).trashed,true);assert.equal(docFiles.get(record.thumbnail.id).trashed,true);
  let list=await (await call('list')).json();assert.equal(list.quota.count,1);assert.equal(list.albums[0].canDelete,false);
  assert.equal((await call('delete',{id:q.id,auth:authorization})).status,200);
  assert.equal((await (await call('list')).json()).albums[0].canDelete,true);
  const own=(await (await call('upload',{album:a.id,bytes:pngHeader(29)})).json()).photo;
  const ownRecord=l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===own.id);
  trashLost=true;assert.equal((await call('album-delete',{album:a.id})).status,503);
  assert.equal((await (await call('list')).json()).albums[0].deleting,true);
  assert.equal((await (await call('list',{auth:authorization})).json()).albums.length,0);
  assert.equal((await call('upload',{album:a.id,bytes:pngHeader(37)})).status,400);
  assert.equal((await call('album-delete',{album:a.id})).status,200);
  assert.equal(docFiles.get(ownRecord.id).trashed,true);
  list=await (await call('list')).json();assert.equal(list.quota.albums,0);assert.equal(list.quota.count,0);
  assert.equal((await call('album-delete',{album:a.id})).status,404);
  const empty=(await (await call('album',{name:'Vide'})).json()).album;
  revoked=true;assert.equal((await call('album-delete',{album:empty.id})).status,403);revoked=false;
  assert.equal((await call('album-delete',{album:empty.id})).status,200);
 }finally{docMode=false;pilotMode=false;trashLost=false;revoked=false;}
});

test('family expense receipts: authentic parent, shared membership, private PDF/photo, deduplication, deletion and archives',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
 receiptExpenses=new Map([['expense1',{uid:'family-test',label:'Facture eau',date:'2026-03-01'}],['expense2',{uid:'other-test',label:'Ticket',date:'2025-01-02'}]]);
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const call=(action,{token=auth,id,expense='expense1',bytes,name='Ticket.pdf',mime='application/pdf',origin=ORIGIN}={})=>{
  const headers={Authorization:token,Origin:origin};
  if(action==='upload')Object.assign(headers,{'X-Expense-Id':expense,'X-Receipt-Name':encodeURIComponent(name),'Content-Type':mime});
  if(action==='read'||action==='delete')headers['X-Receipt-Id']=id;
  return worker.fetch(new Request(HOST+'/family/receipt-'+action,{method:'POST',headers,body:bytes}),e);
 };
 const pdf=Buffer.from('%PDF-1.4\nFacture fictive\n%%EOF');
 try{
  assert.equal((await call('list',{token:reader})).status,200);
  assert.equal((await call('list',{token:'bad'})).status,403);
  assert.equal((await call('list',{origin:'https://other.invalid'})).status,403);
  assert.equal((await call('upload',{token:reader,bytes:pdf})).status,403);
  assert.equal((await call('upload',{expense:'missing',bytes:pdf})).status,403);
  assert.equal((await call('upload',{bytes:pdf,name:'../ticket.pdf'})).status,400);
  assert.equal((await call('upload',{bytes:Buffer.from('invalid')})).status,415);
  const a=await call('upload',{bytes:pdf});assert.equal(a.status,200);const r=(await a.json()).receipt;assert.equal(r.year,'2026');assert.equal(r.expense,'expense1');
  const same=await (await call('upload',{bytes:pdf})).json();assert.equal(same.duplicate,true);assert.equal(same.receipt.id,r.id);
  docLost=true;const lost=await call('upload',{bytes:jpegHeader,name:'Ticket.jpg',mime:'image/jpeg'});assert.equal(lost.status,503);
  const photo=await call('upload',{bytes:jpegHeader,name:'Ticket.jpg',mime:'image/jpeg'});assert.equal(photo.status,200);const p=(await photo.json()).receipt;
  const list=await (await call('list',{token:reader})).json();assert.equal(list.receipts.length,2);assert.equal(list.receipts.every(x=>!x.mine),true);assert.ok(!JSON.stringify(list).includes('new-file-'));
  const rec=l.data.get('familyReceiptIndexV1').find(x=>x.key===r.id);const folder=photoFolders.get(rec.folder);assert.equal(folder.name,'Factures et justificatifs');assert.equal(photoFolders.get(folder.parents[0]).name,'2026');
  const read=await call('read',{token:reader,id:r.id});assert.equal(read.status,200);assert.deepEqual(Buffer.from(await read.arrayBuffer()),pdf);
  pilotShared=true;assert.equal((await call('read',{token:reader,id:r.id})).status,409);pilotShared=false;
  receiptExpenses.delete('expense1');assert.equal((await call('read',{token:reader,id:p.id})).status,200); // archived receipt remains accessible.
  assert.equal((await call('delete',{token:reader,id:r.id})).status,403);
  trashLost=true;assert.equal((await call('delete',{id:r.id})).status,503);assert.equal((await call('read',{id:r.id})).status,404);
  assert.equal((await call('delete',{id:r.id})).status,200);assert.equal(docFiles.get(rec.id).trashed,true);
  revoked=true;assert.equal((await call('list',{token:reader})).status,403);revoked=false;
  assert.equal((await call('delete',{id:p.id})).status,200);
 }finally{docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;receiptExpenses.clear();}
});

test('recipe photos: valid parent, pair, collaborative access, retry, private read and author deletion',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
 const fid='A'.repeat(20),key='family-'+fid;
 familyRecipes.set(fid,'Tarte familiale');
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const length=Buffer.alloc(4);length.writeUInt32BE(jpegHeader.length);const pair=Buffer.concat([length,jpegHeader,jpegHeader]);
 const call=(action,{token=auth,id,recipe=key,bytes=pair,origin=ORIGIN}={})=>{
   const headers={Authorization:token,Origin:origin};
   if(action==='upload')Object.assign(headers,{'X-Recipe-Key':recipe,'Content-Type':'application/octet-stream'});
   else if(action!=='list')headers['X-Recipe-Photo-Id']=id;
   return worker.fetch(new Request(HOST+'/family/recipe-photo-'+action,{method:'POST',headers,body:action==='upload'?bytes:undefined}),e);
 };
 try{
   assert.equal((await call('list',{token:'bad'})).status,403);
   assert.equal((await call('list',{origin:'https://other.invalid'})).status,403);
   assert.equal((await call('upload',{recipe:'discovery-decouverte-151'})).status,400);
   assert.equal((await call('upload',{recipe:'family-'+'B'.repeat(20)})).status,403);
   assert.equal((await call('upload',{bytes:Buffer.alloc(40)})).status,415);
   docLost=true;assert.equal((await call('upload')).status,503);
   // An interrupted write leaves a private, dated reservation, not a confirmed photo.
   const pending=(await (await call('list')).json()).photos;
   assert.equal(pending.length,1);assert.equal(pending[0].complete,false);assert.equal(pending[0].mine,true);
   assert.ok(Number.isFinite(Date.parse(pending[0].createdAt)));
   assert.equal((await (await call('list',{token:reader})).json()).photos.length,0);
   assert.equal((await call('thumb',{id:pending[0].id})).status,404);
   const completed=await call('upload');assert.equal(completed.status,200);const r=(await completed.json()).photo;
   assert.equal(r.id,pending[0].id);assert.equal(r.createdAt,pending[0].createdAt);assert.equal(r.complete,true);
   const same=await (await call('upload')).json();assert.equal(same.duplicate,true);assert.equal(same.photo.id,r.id);
   const other=await call('upload',{token:reader,recipe:'discovery-decouverte-150'});assert.equal(other.status,200);
   const list=await (await call('list',{token:reader})).json();assert.equal(list.photos.length,2);assert.equal(list.photos.find(x=>x.id===r.id).mine,false);assert.ok(!JSON.stringify(list).includes('new-file-'));
   const record=l.data.get('familyRecipePhotoIndexV1').find(x=>x.key===r.id);
   assert.equal(photoFolders.get(record.photo.folder).name,key);assert.equal(photoFolders.get(record.thumbnail.folder).name,'Miniatures');
   for(const action of ['read','thumb']){const res=await call(action,{token:reader,id:r.id});assert.equal(res.status,200);assert.deepEqual(Buffer.from(await res.arrayBuffer()),jpegHeader);}
   pilotShared=true;assert.equal((await call('thumb',{id:r.id})).status,409);pilotShared=false;
   familyRecipes.delete(fid);assert.equal((await call('read',{token:reader,id:r.id})).status,200);
   assert.equal((await call('delete',{token:reader,id:r.id})).status,403);
   trashLost=true;assert.equal((await call('delete',{id:r.id})).status,503);
   assert.equal((await call('thumb',{id:r.id})).status,404);
   assert.equal((await call('delete',{id:r.id})).status,200);
   assert.equal(docFiles.get(record.photo.id).trashed,true);assert.equal(docFiles.get(record.thumbnail.id).trashed,true);
   revoked=true;assert.equal((await call('list',{token:reader})).status,403);revoked=false;
 }finally{docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;familyRecipes.clear();}
});

test('guestbook photo: one per authentic contribution, restricted author, family reader, separate index, archive',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test'),entry='G'.repeat(20);
 guestbookEntries.set(entry,'family-test');
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const length=Buffer.alloc(4);length.writeUInt32BE(jpegHeader.length);const pair=Buffer.concat([length,jpegHeader,jpegHeader]);
 const call=(action,{token=auth,id,key=entry,bytes=pair,origin=ORIGIN}={})=>{
   const headers={Authorization:token,Origin:origin};
   if(action==='upload')Object.assign(headers,{'X-Guestbook-Key':key,'Content-Type':'application/octet-stream'});
   else if(action!=='list')headers['X-Guestbook-Photo-Id']=id;
   return worker.fetch(new Request(HOST+'/family/guestbook-photo-'+action,{method:'POST',headers,body:action==='upload'?bytes:undefined}),e);
 };
 try{
   assert.equal((await call('list',{token:'bad'})).status,403);
   assert.equal((await call('upload',{key:'M'.repeat(20)})).status,403);
   assert.equal((await call('upload',{token:reader})).status,403);
   assert.equal((await call('upload',{bytes:Buffer.alloc(40)})).status,415);
   docLost=true;assert.equal((await call('upload')).status,503);
   const completed=await call('upload');assert.equal(completed.status,200);const r=(await completed.json()).photo;assert.equal(r.entry,entry);assert.equal(r.recipe,undefined);
   const same=await (await call('upload')).json();assert.equal(same.duplicate,true);
   const another=Buffer.from(pair);another[4+10]=25;assert.equal((await call('upload',{bytes:another})).status,429);
   const list=await (await call('list',{token:reader})).json();assert.equal(list.guestbookPhotoVersion,1);assert.equal(list.photos[0].mine,false);
   assert.equal(l.data.has('familyRecipePhotoIndexV1'),false);
   const rec=l.data.get('familyGuestbookPhotoIndexV1')[0];assert.equal(photoFolders.get(rec.photo.folder).name,entry);assert.equal(photoFolders.get(rec.thumbnail.folder).name,'Miniatures');
   const thumb=await call('thumb',{token:reader,id:r.id});assert.deepEqual(Buffer.from(await thumb.arrayBuffer()),jpegHeader);
   guestbookEntries.delete(entry);assert.equal((await call('read',{token:reader,id:r.id})).status,200);
   assert.equal((await call('delete',{token:reader,id:r.id})).status,403);
   trashLost=true;assert.equal((await call('delete',{id:r.id})).status,503);assert.equal((await call('read',{id:r.id})).status,404);
   assert.equal((await call('delete',{id:r.id})).status,200);assert.equal(docFiles.get(rec.photo.id).trashed,true);assert.equal(docFiles.get(rec.thumbnail.id).trashed,true);
   revoked=true;assert.equal((await call('list',{token:reader})).status,403);revoked=false;
 }finally{docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;guestbookEntries.clear();}
});

test('issue photo: three per authentic contribution, restricted author, family reader, separate index, archive',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test'),entry='I'.repeat(20);
 issueEntries.set(entry,'family-test');
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const length=Buffer.alloc(4);length.writeUInt32BE(jpegHeader.length);const pair=Buffer.concat([length,jpegHeader,jpegHeader]);
 const call=(action,{token=auth,id,key=entry,bytes=pair,origin=ORIGIN}={})=>{
   const headers={Authorization:token,Origin:origin};
   if(action==='upload')Object.assign(headers,{'X-Issue-Key':key,'Content-Type':'application/octet-stream'});
   else if(action!=='list')headers['X-Issue-Photo-Id']=id;
   return worker.fetch(new Request(HOST+'/family/issue-photo-'+action,{method:'POST',headers,body:action==='upload'?bytes:undefined}),e);
 };
 try{
   assert.equal((await call('list',{token:'bad'})).status,403);
   assert.equal((await call('upload',{key:'M'.repeat(20)})).status,403);
   assert.equal((await call('upload',{token:reader})).status,403);
   assert.equal((await call('upload',{bytes:Buffer.alloc(40)})).status,415);
   docLost=true;assert.equal((await call('upload')).status,503);
   const completed=await call('upload');assert.equal(completed.status,200);const r=(await completed.json()).photo;assert.equal(r.entry,entry);assert.equal(r.recipe,undefined);
   const same=await (await call('upload')).json();assert.equal(same.duplicate,true);
   for(const width of [25,26]){const another=Buffer.from(pair);another[4+10]=width;assert.equal((await call('upload',{bytes:another})).status,200)}const fourth=Buffer.from(pair);fourth[4+10]=27;assert.equal((await call('upload',{bytes:fourth})).status,429);
   const list=await (await call('list',{token:reader})).json();assert.equal(list.issuePhotoVersion,1);assert.equal(list.photos[0].mine,false);
   assert.equal(l.data.has('familyRecipePhotoIndexV1'),false);
   const rec=l.data.get('familyIssuePhotoIndexV1')[0];assert.equal(photoFolders.get(rec.photo.folder).name,entry);assert.equal(photoFolders.get(rec.thumbnail.folder).name,'Miniatures');
   const thumb=await call('thumb',{token:reader,id:r.id});assert.deepEqual(Buffer.from(await thumb.arrayBuffer()),jpegHeader);
   issueEntries.delete(entry);assert.equal((await call('read',{token:reader,id:r.id})).status,200);
   assert.equal((await call('delete',{token:reader,id:r.id})).status,403);
   trashLost=true;assert.equal((await call('delete',{id:r.id})).status,503);assert.equal((await call('read',{id:r.id})).status,404);
   assert.equal((await call('delete',{id:r.id})).status,200);assert.equal(docFiles.get(rec.photo.id).trashed,true);assert.equal(docFiles.get(rec.thumbnail.id).trashed,true);
   revoked=true;assert.equal((await call('list',{token:reader})).status,403);revoked=false;
 }finally{docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;issueEntries.clear();}
});

test('standalone family documents: private year/category, PDF/photo, cross-member duplicate, owner withdrawal',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const pdf=Buffer.from('%PDF-1.4\nNotice fictive\n%%EOF');
 const call=(action,{token=auth,id,year='2026',category='notices',title='Notice chaudière',name='Notice.pdf',mime='application/pdf',bytes=pdf,origin=ORIGIN}={})=>{
  const headers={Authorization:token,Origin:origin};
  if(action==='upload')Object.assign(headers,{'X-Document-Year':year,'X-Document-Category':category,'X-Document-Title':encodeURIComponent(title),'X-Document-Name':encodeURIComponent(name),'Content-Type':mime});
  if(action==='read'||action==='delete')headers['X-Document-Id']=id;
  return worker.fetch(new Request(HOST+'/family/document-'+action,{method:'POST',headers,body:action==='upload'?bytes:undefined}),e);
 };
 try{
  assert.equal((await call('list',{token:'bad'})).status,403);
  assert.equal((await call('list',{origin:'https://other.invalid'})).status,403);
  assert.equal((await call('upload',{category:'../secret'})).status,400);
  assert.equal((await call('upload',{year:'9999'})).status,400);
  assert.equal((await call('upload',{title:'../test'})).status,400);
  assert.equal((await call('upload',{bytes:Buffer.from('bad')})).status,415);
  docLost=true;assert.equal((await call('upload')).status,503);
  assert.equal((await call('upload',{token:reader})).status,409);
  const a=await call('upload');assert.equal(a.status,200);const r=(await a.json()).document;assert.equal(r.title,'Notice chaudière');assert.equal(r.category,'notices');assert.equal(r.year,'2026');
  const same=await (await call('upload',{token:reader})).json();assert.equal(same.duplicate,true);assert.equal(same.document.id,r.id);assert.equal(same.document.mine,false);
  const photo=await call('upload',{token:reader,name:'Garantie.jpg',title:'Garantie',category:'garanties',year:'2025',mime:'image/jpeg',bytes:jpegHeader});assert.equal(photo.status,200);
  const list=await (await call('list',{token:reader})).json();assert.equal(list.documentVersion,1);assert.equal(list.documents.length,2);assert.ok(!JSON.stringify(list).includes('new-file-'));
  const rec=l.data.get('familyStandaloneDocumentIndexV1').find(x=>x.key===r.id);const folder=photoFolders.get(rec.folder);assert.equal(folder.name,'Notices et modes d’emploi');assert.equal(photoFolders.get(folder.parents[0]).name,'2026');
  assert.equal(l.data.has('familyReceiptIndexV1'),false);
  const read=await call('read',{token:reader,id:r.id});assert.deepEqual(Buffer.from(await read.arrayBuffer()),pdf);
  pilotShared=true;assert.equal((await call('read',{id:r.id})).status,409);pilotShared=false;
  assert.equal((await call('delete',{token:reader,id:r.id})).status,403);
  trashLost=true;assert.equal((await call('delete',{id:r.id})).status,503);assert.equal((await call('read',{id:r.id})).status,404);
  assert.equal((await call('delete',{id:r.id})).status,200);assert.equal(docFiles.get(rec.id).trashed,true);
  revoked=true;assert.equal((await call('list',{token:reader})).status,403);revoked=false;
 }finally{docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;}
});

test('private app support: member reports and administrator only, idempotency, rate and revocation without Drive',async()=>{
 const l=lab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
 const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:(url,opts)=>l.store.fetch(new Request(url,opts))})}};
 const call=(action,body,token=auth,origin=ORIGIN)=>worker.fetch(new Request(HOST+'/support/'+action,{method:'POST',headers:{Authorization:token,Origin:origin,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)}),e);
 const report={id:'a'.repeat(64),area:'souvenirs',description:'La photo ne s’affiche pas.',name:'Test',version:'1.10.225'};
 try{
  assert.equal((await call('list',undefined,'bad')).status,403);
  assert.equal((await call('list',undefined,auth,'https://other.invalid')).status,403);
  assert.equal((await call('create',{...report,ownerUid:'owner-test'})).status,400);
  assert.equal((await call('create',{...report,description:''})).status,400);
  assert.equal((await call('create',{...report,version:['1.10.225']})).status,400);
  assert.equal((await call('create',{...report,id:[report.id]})).status,400);
  const a=await call('create',report);assert.equal(a.status,200);assert.equal((await a.json()).report.status,'new');
  assert.equal((await call('create',report)).status,200);
  assert.equal((await call('create',report,reader)).status,409);
  assert.equal((await call('create',{...report,description:'modified'})).status,409);
  const own=await (await call('list')).json();assert.equal(own.admin,false);assert.equal(own.reports.length,1);assert(!('ownerUid' in own.reports[0]));
  const other=await (await call('list',undefined,reader)).json();assert.deepEqual(other.reports,[]);
  const ownerList=await (await call('list',undefined,authorization)).json();assert.equal(ownerList.admin,true);assert.equal(ownerList.reports[0].ownerUid,'family-test');
  assert.equal((await call('update',{id:report.id,status:'resolved',reply:'OK'})).status,403);
  assert.equal((await call('delete',{id:report.id},authorization)).status,409);
  assert.equal((await call('update',{id:report.id,status:'processing',reply:'Je regarde.'},authorization)).status,200);
  assert.equal((await (await call('list')).json()).reports[0].reply,'Je regarde.');
  assert.equal((await call('update',{id:report.id,status:'resolved',reply:'Corrigé.'},authorization)).status,200);
  assert.equal((await call('delete',{id:report.id},reader)).status,403);
  for(let i=1;i<=4;i++)assert.equal((await call('create',{...report,id:String(i).repeat(64)})).status,200);
  assert.equal((await call('create',{...report,id:'9'.repeat(64)})).status,429);
  assert.equal((await call('delete',{id:report.id},authorization)).status,200);
  revoked=true;assert.equal((await call('list')).status,403);revoked=false;
  memberActive=false;assert.equal((await call('list',undefined,authorization)).status,403);
 }finally{revoked=false;memberActive=true;}
});

test('expanded gallery: 100 albums 1000 photos 2.5 GB; owner laboratory remains at 30; cache sweep paginates',async()=>{
 const l=await photoLab();
 try{
  const shared=await (await l.photo('list',{family:true,auth:memberAuth('other-test')})).json();
  assert.deepEqual([shared.quota.maxAlbums,shared.quota.maxCount,shared.quota.maxBytes],[100,1000,2500000000]);
  const own=await (await l.photo('list')).json();
  assert.deepEqual([own.quota.maxAlbums,own.quota.maxCount,own.quota.maxBytes],[10,30,100000000]);
  for(let i=0;i<95;i++)l.data.set('familyThumbCacheV1:'+String(i).padStart(64,'0'),{expires:Date.now()-1});
  await l.store.alarm();
  assert.equal([...l.data.keys()].filter(k=>k.startsWith('familyThumbCacheV1:')).length,0);
 }finally{docMode=false;pilotMode=false;}
});

test('large personal album deletion resumes in bounded chunks; hidden from other members including cache',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'Album personnel étendu'})).json()).album;
  const photos=[];
  for(const w of [24,25,26]){
   const p=(await (await call('upload',{album:a.id,bytes:pngHeader(w)})).json()).photo;photos.push(p);
   assert.equal((await call('thumb-upload',{id:p.id,bytes:jpegHeader,mime:'image/jpeg'})).status,200);
  }
  assert.equal((await call('album-delete',{album:a.id,auth:reader})).status,403);
  const first=await (await call('album-delete',{album:a.id})).json();
  assert.deepEqual(first,{deleted:false,pending:true,remaining:1,id:a.id});
  const list=await (await call('list',{auth:reader})).json();
  assert.equal(list.albums.length,0);assert.equal(list.photos.length,0);
  assert.equal((await call('read',{id:photos[2].id,auth:reader})).status,404);
  const cached=await call('thumb-batch',{ids:photos[2].id,auth:reader});
  if(cached.status===200)assert.deepEqual(Buffer.from(await cached.arrayBuffer()),Buffer.alloc(4));else assert.equal(cached.status,404);
  const last=await (await call('album-delete',{album:a.id})).json();assert.deepEqual(last,{deleted:true,id:a.id});
 }finally{docMode=false;pilotMode=false;}
});

test('staged paired uploads stay within a cold 50-call budget for all three destinations',async()=>{
 for(const [prefix,key,header,index] of [
  ['recipe','discovery-decouverte-1','X-Recipe-Key','familyRecipePhotoIndexV1'],
  ['recipe','family-'+'C'.repeat(20),'X-Recipe-Key','familyRecipePhotoIndexV1'],
  ['guestbook','G'.repeat(20),'X-Guestbook-Key','familyGuestbookPhotoIndexV1'],
  ['issue','I'.repeat(20),'X-Issue-Key','familyIssuePhotoIndexV1']
 ]){
  const l=await photoLab(),auth=memberAuth('family-test');
  familyRecipes.set('C'.repeat(20),'Tarte');guestbookEntries.set('G'.repeat(20),'family-test');issueEntries.set('I'.repeat(20),'family-test');
  const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:async(url,opts)=>{const start=calls;budgetEnd=start+50;try{const result=await l.store.fetch(new Request(url,opts));assert.ok(calls-start<=50);console.log(prefix,key,result.status,'external calls:',calls-start);return result}finally{budgetEnd=Infinity}}})}};
  const length=Buffer.alloc(4);length.writeUInt32BE(jpegHeader.length);const pair=Buffer.concat([length,jpegHeader,jpegHeader]);
  const call=(token=auth)=>worker.fetch(new Request(HOST+'/family/'+prefix+'-photo-upload?staged=1',{method:'POST',headers:{Authorization:token,Origin:ORIGIN,[header]:key,'Content-Type':'application/octet-stream'},body:pair}),e);
  try{
   if(prefix!=='recipe')assert.equal((await call(memberAuth('other-test'))).status,403);
   const start=docCreates, folders=photoFolderCreates;
   const prep=await call();assert.equal(prep.status,202);assert.deepEqual(await prep.json(),{prepared:true});assert.equal(docCreates,start);assert.equal(photoFolderCreates,folders+3);assert.equal(l.data.has(index),false);
   revoked=true;assert.equal((await call()).status,403);revoked=false;
   if(prefix!=='issue'){docLost=true;assert.equal((await call()).status,503);assert.equal(l.data.get(index)[0].complete,false);}
   const result=await call();assert.equal(result.status,200);const x=await result.json();assert.equal(x.verified,true);assert.equal(x.duplicate,false);assert.equal(docCreates,start+2);
   const repeat=await call();assert.equal(repeat.status,200);const y=await repeat.json();assert.equal(y.duplicate,true);assert.equal(y.photo.id,x.photo.id);assert.equal(docCreates,start+2);assert.equal(photoFolderCreates,folders+3);
  }finally{budgetEnd=Infinity;docMode=false;pilotMode=false;docLost=false;revoked=false;familyRecipes.clear();guestbookEntries.clear();issueEntries.clear();}
 }
});

test('paired thumbnails: seeded private cache, cold batches, expiry, member denial and author deletion',async()=>{
 for(const [kind,keyHeader,idHeader,index] of [
  ['recipe','X-Recipe-Key','X-Recipe-Photo-Id','familyRecipePhotoIndexV1'],
  ['guestbook','X-Guestbook-Key','X-Guestbook-Photo-Id','familyGuestbookPhotoIndexV1'],
  ['issue','X-Issue-Key','X-Issue-Photo-Id','familyIssuePhotoIndexV1']
 ]){
  const l=await photoLab(),auth=memberAuth('family-test'),reader=memberAuth('other-test');
  const keys=['A','B','C','D'].map((ch,i)=>kind==='recipe'?'discovery-decouverte-'+(i+1):ch.repeat(20));
  keys.forEach(key=>{guestbookEntries.set(key,'family-test');issueEntries.set(key,'family-test')});
  const e={...env,OAUTH_STORE:{idFromName:()=>1,get:()=>({fetch:async(url,opts)=>{const start=calls;budgetEnd=start+50;try{const result=await l.store.fetch(new Request(url,opts));assert.ok(calls-start<=50);return result}finally{budgetEnd=Infinity}}})}};
  const length=Buffer.alloc(4);length.writeUInt32BE(jpegHeader.length);const pair=Buffer.concat([length,jpegHeader,jpegHeader]);
  const call=(action,{token=auth,key=keys[0],id,ids,origin=ORIGIN}={})=>{const headers={Authorization:token,Origin:origin};if(action==='upload')Object.assign(headers,{[keyHeader]:key,'Content-Type':'application/octet-stream'});else if(action==='thumb-batch')headers['X-Photo-Ids']=ids;else if(action!=='list')headers[idHeader]=id;return worker.fetch(new Request(HOST+'/family/'+kind+'-photo-'+action+(action==='upload'?'?staged=1':''),{method:'POST',headers,body:action==='upload'?pair:undefined}),e)};
  const batch=ids=>call('thumb-batch',{ids,token:reader});
  try{
   const records=[];
   for(const key of keys){let r=await call('upload',{key});assert.equal(r.status,202);r=await call('upload',{key});assert.equal(r.status,200);records.push((await r.json()).photo)}
   assert.equal((await (await call('list')).json()).thumbnailVersion,2);
   const ids=records.map(r=>r.id).join(','),cache=records.map(r=>'familyThumbCacheV1:paired:'+index+':'+r.id);
   assert.ok(cache.every(k=>l.data.has(k)));
   const before=calls,prior=mediaReads.length;
   let r=await batch(ids);assert.equal(r.status,200);assert.equal(calls-before,2);assert.equal(mediaReads.length,prior);assert.equal((await r.arrayBuffer()).byteLength,4*(4+jpegHeader.length));assert.equal(r.headers.get('Cache-Control'),'no-store');
   let old=0;for(const p of records){const n=calls;assert.equal((await call('thumb',{id:p.id,token:reader})).status,200);old+=calls-n}assert.equal(old,68);console.log(kind,'four strict individual reads:',old,'calls; cached batch: 2 calls');
   assert.equal((await call('thumb-batch',{ids,origin:'https://invalid.example'})).status,403);
   assert.equal((await call('thumb-batch',{ids,token:'bad'})).status,403);
   revoked=true;assert.equal((await batch(ids)).status,403);revoked=false;
   memberActive=false;assert.equal((await batch(ids)).status,403);memberActive=true;
   assert.equal((await batch(records[0].id+','+records[0].id)).status,400);
   assert.equal((await batch(ids+','+'f'.repeat(64))).status,400);
   const direct=new Request('https://internal/family/'+kind+'-photo-thumb-batch',{method:'POST',headers:{Authorization:'invalid','X-Photo-Ids':ids}});
   assert.equal((await l.store.fetch(direct)).status,403);
   // All four cold, distinct parent paths; only thumbnail bytes ever read.
   cache.forEach(k=>l.data.delete(k));const start=calls,reads=mediaReads.length;
   r=await batch(ids);assert.equal(r.status,200);assert.equal((await r.arrayBuffer()).byteLength,4*(4+jpegHeader.length));assert.equal(mediaReads.length,reads+4);
   const photoIds=l.data.get(index).map(x=>x.photo.id);assert.ok(mediaReads.slice(reads).every(id=>!photoIds.includes(id)));
   assert.equal(calls-start,33);console.log(kind,'four cold:',calls-start,'calls');assert.ok(cache.every(k=>l.data.has(k)));
   const corrupt=l.data.get(cache[0]);corrupt.bytes=new Uint8Array(jpegHeader.length).buffer;l.data.set(cache[0],corrupt);
   const n=mediaReads.length;r=await batch(records[0].id);assert.equal((await r.arrayBuffer()).byteLength,4+jpegHeader.length);assert.equal(mediaReads.length,n+1);
   const expired=l.data.get(cache[0]);expired.expires=Date.now()-1;l.data.set(cache[0],expired);pilotShared=true;r=await batch(records[0].id);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),Buffer.alloc(4));pilotShared=false;
   await l.store.alarm();assert.equal(l.data.has(cache[0]),false);assert.equal(l.data.has(cache[1]),true);
   assert.equal((await call('delete',{id:records[1].id,token:reader})).status,403);
   trashLost=true;assert.equal((await call('delete',{id:records[1].id})).status,503);assert.equal(l.data.has(cache[1]),false);assert.equal((await batch(records[1].id)).status,404);
   assert.equal((await call('delete',{id:records[1].id})).status,200);
   r=await batch(records[1].id+','+records[2].id);const packed=Buffer.from(await r.arrayBuffer());assert.equal(packed.readUInt32BE(0),0);assert.equal(packed.readUInt32BE(4),jpegHeader.length);
   const current=l.data.get(index);current[0].complete=false;l.data.set(index,current);assert.equal((await batch(current[0].key)).status,404);
  }finally{budgetEnd=Infinity;docMode=false;pilotMode=false;pilotShared=false;trashLost=false;revoked=false;memberActive=true;guestbookEntries.clear();issueEntries.clear();}
 }
});

test('family HD read: exact external calls, including both Firebase boundaries',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'HD count'})).json()).album;
  const bytes=pngHeader(47);
  const p=(await (await call('upload',{album:a.id,bytes})).json()).photo;
  const n=calls,prior=mediaReads.length;
  const r=await call('read',{id:p.id});assert.equal(r.status,200);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);
  assert.equal(mediaReads.length-prior,1);
  console.log('HD read external calls:',calls-n);
  assert.equal(calls-n,12);
  assert.deepEqual(callKinds.slice(n).sort(),['identity','identity','firestore','firestore','oauth','account','root','folder','folder','folder','file','media'].sort());
  assert.equal(r.headers.get('Cache-Control'),'no-store');
  assert.equal(r.headers.get('Timing-Allow-Origin'),ORIGIN);
  assert.equal(r.headers.get('Access-Control-Expose-Headers'),'Server-Timing');
  assert.match(r.headers.get('Server-Timing'),/^queue;dur=[\d.]+, auth;dur=[\d.]+, drive;dur=[\d.]+, media;dur=[\d.]+, final;dur=[\d.]+, total;dur=[\d.]+$/);
 }finally{docMode=false;pilotMode=false;}
});

test('family HD parallel reads bounded to two; queued deletion and subsequent read cannot overtake',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 let release;const barrier=new Promise(r=>release=r);
 const waitUntil=async pred=>{for(let i=0;i<200;i++){if(pred())return;await new Promise(r=>setTimeout(r,5));}throw Error('timed out waiting for overlap');};
 try{
  const a=(await (await call('album',{name:'HD parallel'})).json()).album;
  const ps=[];for(const w of [31,32,33])ps.push((await (await call('upload',{album:a.id,bytes:pngHeader(w)})).json()).photo);
  let entered=0;mediaGate=async()=>{entered++;await barrier;};
  const r1=call('read',{id:ps[0].id}),r2=call('read',{id:ps[1].id});
  await waitUntil(()=>entered===2);
  const oldQueue=l.store.photoQueue;const deleting=call('delete',{id:ps[2].id});
  await waitUntil(()=>l.store.photoQueue!==oldQueue);
  const r3=call('read',{id:ps[2].id});
  await new Promise(r=>setTimeout(r,20));
  assert.equal(entered,2);assert.equal(l.data.get('familyPhotoIndexV1').photos.find(p=>p.key===ps[2].id).deleting,undefined);
  release();assert.equal((await r1).status,200);assert.equal((await r2).status,200);
  assert.equal((await deleting).status,200);assert.equal((await r3).status,404);assert.equal(entered,2);
 }finally{release();mediaGate=null;docMode=false;pilotMode=false;}
});
test('family HD third reader waits for free slot; revocation blocks both active readers',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 let release;const barrier=new Promise(r=>release=r);
 try{
  const a=(await (await call('album',{name:'HD slots'})).json()).album;
  const ps=[];for(const w of [51,52,53])ps.push((await (await call('upload',{album:a.id,bytes:pngHeader(w)})).json()).photo);
  let entered=0;mediaGate=async()=>{entered++;await barrier;};
  const requests=ps.map(p=>call('read',{id:p.id}));
  for(let i=0;i<200&&entered<2;i++)await new Promise(r=>setTimeout(r,5));
  assert.equal(entered,2);await new Promise(r=>setTimeout(r,20));assert.equal(entered,2);
  revoked=true;release();
  for(const r of await Promise.all(requests))assert.equal(r.status,403);
  assert.equal(entered,2);
 }finally{release();mediaGate=null;docMode=false;pilotMode=false;revoked=false;}
});
test('family HD denies unauthorized, revoked during media, corrupted bytes and changed index',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'HD deny'})).json()).album;
  const p=(await (await call('upload',{album:a.id,bytes:pngHeader(44)})).json()).photo;
  const id=p.id,prior=mediaReads.length;
  assert.equal((await call('read',{id,auth:'bad'})).status,403);
  memberActive=false;assert.equal((await call('read',{id})).status,403);memberActive=true;
  assert.equal(mediaReads.length,prior);
  mediaGate=async()=>{revoked=true;};assert.equal((await call('read',{id})).status,403);revoked=false;mediaGate=null;
  pilotCorrupt=true;assert.equal((await call('read',{id})).status,409);pilotCorrupt=false;
  pilotShared=true;assert.equal((await call('read',{id})).status,409);pilotShared=false;
  mediaGate=async()=>{const i=l.data.get('familyPhotoIndexV1');i.photos[0].deleting=true;};assert.equal((await call('read',{id})).status,404);
  mediaGate=null;const i=l.data.get('familyPhotoIndexV1');delete i.photos[0].deleting;
  mediaGate=async()=>{i.albums[0].deleting=true;};assert.equal((await call('read',{id})).status,404);
 }finally{mediaGate=null;docMode=false;pilotMode=false;memberActive=true;revoked=false;pilotCorrupt=false;pilotShared=false;}
});

test('family HD batch: 16 calls for three, 14 for two; exact bytes, scope, revocation, deletion and integrity',async()=>{
 const l=await photoLab(),auth=memberAuth('family-test');
 const call=(action,opts={})=>l.photo(action,{family:true,auth,...opts});
 try{
  const a=(await (await call('album',{name:'HD lot'})).json()).album;
  const ps=[],blobs=[pngHeader(71),pngHeader(72),pngHeader(73)];
  for(const bytes of blobs)ps.push((await (await call('upload',{album:a.id,bytes})).json()).photo);
  const ids=ps.map(p=>p.id).join(',');
  assert.equal((await (await call('list')).json()).photoBatchVersion,1);
  let n=calls;const r=await call('read-batch',{ids});assert.equal(r.status,200);assert.equal(calls-n,16);
  assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(r.headers.get('Server-Timing'),/total;dur=/);
  const packed=Buffer.from(await r.arrayBuffer());let off=0;
  for(const b of blobs){assert.equal(packed.readUInt32BE(off),b.length);off+=4;assert.deepEqual(packed.subarray(off,off+b.length),b);off+=b.length;}
  assert.equal(off,packed.length);
  n=calls;assert.equal((await call('read-batch',{ids:ps.slice(0,2).map(p=>p.id).join(',')})).status,200);assert.equal(calls-n,14);
  console.log('HD batch: 16 calls for 3; 14 for 2, original bytes verified');
  assert.equal((await call('read-batch',{ids:ps[0].id+','+ps[0].id})).status,400);
  assert.equal((await call('read-batch',{ids,auth:'bad'})).status,403);
  memberActive=false;assert.equal((await call('read-batch',{ids})).status,403);memberActive=true;
  const b=(await (await call('album',{name:'Autre album HD'})).json()).album;
  const p=(await (await call('upload',{album:b.id,bytes:pngHeader(74)})).json()).photo;
  assert.equal((await call('read-batch',{ids:ps[0].id+','+p.id})).status,404);
  pilotCorrupt=true;assert.equal((await call('read-batch',{ids})).status,409);pilotCorrupt=false;
  pilotShared=true;assert.equal((await call('read-batch',{ids})).status,409);pilotShared=false;
  mediaGate=async()=>{revoked=true;};assert.equal((await call('read-batch',{ids})).status,403);revoked=false;mediaGate=null;
  mediaGate=async()=>{l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===ps[0].id).deleting=true;};assert.equal((await call('read-batch',{ids})).status,404);
  mediaGate=null;delete l.data.get('familyPhotoIndexV1').photos.find(x=>x.key===ps[0].id).deleting;
  assert.equal((await call('delete',{id:ps[0].id})).status,200);assert.equal((await call('read-batch',{ids})).status,404);
 }finally{docMode=false;pilotMode=false;pilotCorrupt=false;pilotShared=false;revoked=false;memberActive=true;mediaGate=null;}
});
