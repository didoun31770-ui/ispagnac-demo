import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {google} from 'googleapis';
import {MAX,TYPES,allowedMember,canDelete,sniff,validTitle,validId} from './policy.mjs';
const required=k=>{if(!process.env[k])throw Error('Missing configuration: '+k);return process.env[k]};
const origin=required('ATC_ORIGIN'),project=required('FIREBASE_PROJECT_ID');
const folder=required('ATC_TEST_FOLDER_ID');
const admins=(process.env.ATC_ADMIN_UIDS||'').split(',').filter(Boolean);
const app=initializeApp({credential:applicationDefault(),projectId:project});
const db=getFirestore(app),auth=getAuth(app);
const oauth=new google.auth.OAuth2(required('DRIVE_CLIENT_ID'),required('DRIVE_CLIENT_SECRET'));
oauth.setCredentials({refresh_token:required('DRIVE_REFRESH_TOKEN')});
const drive=google.drive({version:'v3',auth:oauth});
const docs=db.collection('atcDocumentsTest');
const errors=(status,message)=>Object.assign(Error(message),{status});
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
async function identity(req){const match=/^Bearer ([^ ]+)$/.exec(req.headers.authorization||'');if(!match)throw errors(401,'Authentification requise');let token;try{token=await auth.verifyIdToken(match[1],true)}catch{throw errors(401,'Session invalide')}const member=await db.collection('members').doc(token.uid).get();if(!allowedMember(token,member.data()))throw errors(403,'Accès familial refusé');return token}
async function body(req){const length=Number(req.headers['content-length']);if(Number.isFinite(length)&&length>MAX)throw errors(413,'Fichier trop volumineux');let total=0;const chunks=[];for await(const chunk of req){total+=chunk.length;if(total>MAX)throw errors(413,'Fichier trop volumineux');chunks.push(chunk)}return Buffer.concat(chunks)}
const server=http.createServer(async(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Vary','Origin');if(req.headers.origin!==origin)return reply(res,403,{error:'Origine refusée'});res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Methods','GET,POST,DELETE,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
try{const u=new URL(req.url,'http://localhost');const token=await identity(req);
if(u.pathname==='/v1/test/documents'&&req.method==='POST'){
const type=(req.headers['content-type']||'').split(';')[0],title=u.searchParams.get('title');if(!TYPES.has(type)||!validTitle(title))throw errors(400,'Format ou titre invalide');
const b=await body(req);if(sniff(b)!==type)throw errors(415,'Signature de fichier incompatible');
const id=randomUUID(),ref=docs.doc(id);
await ref.create({ownerUid:token.uid,title:title.trim(),mimeType:type,size:b.length,status:'pending',createdAt:FieldValue.serverTimestamp()});
let fileId;try{const result=await drive.files.create({requestBody:{name:id,parents:[folder],appProperties:{atcDocumentId:id}},media:{mimeType:type,body:Readable.from(b)},fields:'id'});fileId=result.data.id;if(!fileId)throw Error('Missing Drive id');await ref.update({driveId:fileId,status:'ready'});}catch(e){if(fileId){try{await drive.files.update({fileId,requestBody:{trashed:true}})}catch{}}await ref.update({status:'failed'}).catch(()=>{});throw e}return reply(res,201,{id,title:title.trim(),size:b.length});
}
if(u.pathname==='/v1/test/documents'&&req.method==='GET'){const snap=await docs.where('status','==','ready').limit(100).get();return reply(res,200,{documents:snap.docs.map(d=>{const x=d.data();return {id:d.id,title:x.title,mimeType:x.mimeType,size:x.size,ownerUid:x.ownerUid,canDelete:canDelete(token.uid,x,admins)}})})}
const id=u.pathname.split('/').pop();if(!u.pathname.startsWith('/v1/test/documents/')||!validId(id))throw errors(404,'Introuvable');const ref=docs.doc(id),snap=await ref.get(),x=snap.data();if(!x||x.status!=='ready')throw errors(404,'Introuvable');
if(req.method==='GET'){const media=await drive.files.get({fileId:x.driveId,alt:'media'},{responseType:'stream'});res.writeHead(200,{'Content-Type':x.mimeType,'Content-Disposition':'attachment; filename="'+id+'"','Content-Security-Policy':"sandbox; default-src 'none'",'X-Content-Type-Options':'nosniff'});await pipeline(media.data,res);return}
if(req.method==='DELETE'){if(!canDelete(token.uid,x,admins))throw errors(403,'Suppression refusée');await db.runTransaction(async tx=>{const current=(await tx.get(ref)).data();if(current?.status!=='ready'||!canDelete(token.uid,current,admins))throw errors(409,'État modifié');tx.update(ref,{status:'deleting'})});try{await drive.files.update({fileId:x.driveId,requestBody:{trashed:true}});await ref.update({status:'deleted',deletedAt:FieldValue.serverTimestamp()})}catch(e){await ref.update({status:'delete_error'}).catch(()=>{});throw e}return reply(res,200,{deleted:true})}throw errors(405,'Méthode refusée')
}catch(e){if(res.headersSent){res.destroy();return}if(!e.status)console.error('ATC operation failed');reply(res,e.status||500,{error:e.status?e.message:'Service documentaire indisponible'})}});
server.requestTimeout=60000;server.headersTimeout=15000;server.listen(Number(process.env.PORT||8080),'0.0.0.0');
