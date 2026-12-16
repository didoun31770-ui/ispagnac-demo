import test from "node:test";
import assert from "node:assert/strict";
import worker from "./oauth-worker.mjs";
const HOST="https://atc-documents.wispy-dust-cc1c.workers.dev";
const ORIGIN="https://ispagnac.latelierdescuriosites.fr";
const now=Math.floor(Date.now()/1000);
const valid={sub:"owner-test",aud:"ispagnac-famille",iss:"https://securetoken.google.com/ispagnac-famille",auth_time:now-120,iat:now-30,exp:now+3600};
const profile={localId:"owner-test",emailVerified:true,disabled:false,validSince:String(now-200)};
const encode=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
let forwarded=0, calls=0;
const env={FIREBASE_WEB_API_KEY:"fake-key",GOOGLE_CLIENT_ID:"fake-client",GOOGLE_CLIENT_SECRET:"fake-secret",ATC_OWNER_FIREBASE_UID:"owner-test",ATC_OWNER_GOOGLE_EMAIL:"owner@example.invalid",ATC_LAB_FOLDER_ID:"fictional-folder",ATC_TOKEN_KEY:"ab".repeat(32),OAUTH_STORE:{idFromName:x=>x,get:()=>({fetch:async()=>{forwarded++;return Response.json({mock:true});}})}};
async function run({claims=valid,user=profile,active=true,lookupStatus=200,memberStatus=200,authorization,origin=ORIGIN,path="/oauth/start"}={}){
 const before=forwarded;
 globalThis.fetch=async (input,opts)=>{
  calls++; assert.equal(opts.redirect,"manual");
  const url=new URL(String(input));
  if(url.hostname==="identitytoolkit.googleapis.com")return Response.json({users:[user]},{status:lookupStatus});
  if(url.hostname==="firestore.googleapis.com")return Response.json({fields:{active:{booleanValue:active}}},{status:memberStatus});
  throw Error("Unexpected upstream");
 };
 const token=authorization===undefined?"Bearer "+encode({alg:"RS256"})+"."+encode(claims)+".fictional":authorization;
 const res=await worker.fetch(new Request(HOST+path,{method:"POST",headers:{Origin:origin,Authorization:token}}),env);
 return {status:res.status,forwarded:forwarded-before};
}
const original=globalThis.fetch;
test.after(()=>{globalThis.fetch=original;});
test("owner active and verified: start and probe",async()=>{assert.deepEqual(await run(),{status:200,forwarded:1});assert.deepEqual(await run({path:"/oauth/probe"}),{status:200,forwarded:1});});
test("member not owner and mismatch server UID",async()=>{assert.deepEqual(await run({claims:{...valid,sub:"other"},user:{...profile,localId:"other"}}),{status:403,forwarded:0});assert.equal((await run({user:{...profile,localId:"other"}})).status,403);});
test("inactive, unverified, disabled",async()=>{for(const opts of [{active:false},{user:{...profile,emailVerified:false}},{user:{...profile,disabled:true}}])assert.deepEqual(await run(opts),{status:403,forwarded:0});});
test("revoked session even with newer iat; missing or invalid validSince",async()=>{for(const v of [String(now-60),undefined,"bad"])assert.deepEqual(await run({user:{...profile,validSince:v}}),{status:403,forwarded:0});});
test("wrong project, issuer, expiration or authentication time",async()=>{for(const extra of [{aud:"other"},{iss:"other"},{exp:now-1},{auth_time:now+120},{auth_time:undefined},{iat:now+120}])assert.deepEqual(await run({claims:{...valid,...extra}}),{status:403,forwarded:0});});
test("Firebase unavailable or invalid token; Firestore denial",async()=>{for(const opts of [{lookupStatus:400},{lookupStatus:503},{lookupStatus:302},{memberStatus:403},{authorization:""},{authorization:"Bearer invalid"}])assert.deepEqual(await run(opts),{status:403,forwarded:0});});
test("folder route rejects an unauthenticated or non-owner request",async()=>{assert.equal((await run({path:"/oauth/folder",authorization:""})).status,403);assert.equal((await run({path:"/oauth/folder",user:{...profile,localId:"other"}})).status,403);assert.equal((await run({path:"/oauth/folder"})).status,200);});
test("wrong origin rejected before upstream",async()=>{const n=calls;assert.deepEqual(await run({origin:"https://example.invalid"}),{status:403,forwarded:0});assert.equal(calls,n);});


test("document routes reject a member who is not owner",async()=>{for(const path of ["/oauth/doc-list","/oauth/doc-upload","/oauth/doc-download"]){assert.equal((await run({path,user:{...profile,localId:"other"}})).status,403);assert.equal((await run({path,authorization:""})).status,403);}});


test("photo routes reject non-owner members",async()=>{for(const path of ["/oauth/photo-list","/oauth/photo-album","/oauth/photo-move","/oauth/photo-upload","/oauth/photo-read"]){assert.equal((await run({path,user:{...profile,localId:"other"}})).status,403);assert.equal((await run({path,authorization:""})).status,403);}});

