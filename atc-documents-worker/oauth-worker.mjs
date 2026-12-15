import legacy from "./worker.js";

const ORIGIN = "https://ispagnac.latelierdescuriosites.fr";
const HOST = "https://atc-documents.wispy-dust-cc1c.workers.dev";
const CALLBACK = HOST + "/oauth/callback";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const TTL = 300000;
const FOLDER_NAME = "ATC Documents – Ispagnac";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const FILE_ID = /^[A-Za-z0-9_-]{1,256}$/;
const enc = new TextEncoder();
const dec = new TextDecoder();
const hex = b => Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const b64url = b => btoa(String.fromCharCode(...b)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const fromHex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
const equal = (a,b) => { if(typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let x=0; for(let i=0;i<a.length;i++) x |= a.charCodeAt(i)^b.charCodeAt(i); return x===0; };
function response(status, data, cors=false) {
  const headers = {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'","Vary":"Origin"};
  if(cors) Object.assign(headers,{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type"});
  return new Response(data===null?null:JSON.stringify(data),{status,headers});
}
function configured(e) {
  return !!(e.OAUTH_STORE && e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET && e.ATC_OWNER_FIREBASE_UID && e.ATC_OWNER_GOOGLE_EMAIL && /^[0-9a-f]{64}$/.test(e.ATC_TOKEN_KEY || "") && /^[A-Za-z0-9_-]+$/.test(e.ATC_LAB_FOLDER_ID || ""));
}
async function owner(request, env) {
  const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(request.headers.get("Authorization") || "");
  if (!match || match[0].length > 12000 || !env.FIREBASE_WEB_API_KEY) return false;
  const token = match[1];
  // Firebase verifies the token before any JWT claims are trusted.
  const lookup = await upstream("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
    encodeURIComponent(env.FIREBASE_WEB_API_KEY), {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({idToken:token})
  });
  const user = lookup.users?.[0];
  const part = token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
  const claims = JSON.parse(dec.decode(Uint8Array.from(atob(part),c=>c.charCodeAt(0))));
  const now = Math.floor(Date.now()/1000);
  // Missing revocation metadata fails closed for this privileged route.
  if (!user || user.localId !== env.ATC_OWNER_FIREBASE_UID || user.localId !== claims.sub ||
      user.emailVerified !== true || user.disabled === true ||
      claims.aud !== "ispagnac-famille" || claims.iss !== "https://securetoken.google.com/ispagnac-famille" ||
      !Number.isSafeInteger(claims.auth_time) || claims.auth_time <= 0 || claims.auth_time > now ||
      !Number.isSafeInteger(claims.iat) || claims.iat < claims.auth_time || claims.iat > now ||
      !Number.isSafeInteger(claims.exp) || claims.exp <= now ||
      typeof user.validSince !== "string" || !/^\d+$/.test(user.validSince) ||
      !Number.isSafeInteger(Number(user.validSince)) || claims.auth_time < Number(user.validSince)) return false;
  const member = await upstream("https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/members/" +
    encodeURIComponent(user.localId), {headers:{Authorization:"Bearer "+token}});
  return member.fields?.active?.booleanValue === true;
}
class UpstreamError extends Error {
  constructor(status){super("upstream");this.status=status;}
}
async function upstream(url, options={}) {
  const res=await fetch(url,{...options,redirect:"manual",signal:AbortSignal.timeout(12000)});
  if(!res.ok) throw new UpstreamError(res.status);
  return res.json();
}
async function token(env, params) {
  return upstream("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({...params,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET})});
}
async function account(env, access) {
  const info=await upstream("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)",{headers:{Authorization:"Bearer "+access}});
  if(info.user?.emailAddress?.toLowerCase()!==env.ATC_OWNER_GOOGLE_EMAIL.toLowerCase()) throw new Error("owner");
}
async function driveFolder(id, access) {
  if(typeof id!=="string" || !FILE_ID.test(id)) throw new Error("folder-id");
  return upstream("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(id)+"?fields=mimeType,trashed,ownedByMe,shared",{headers:{Authorization:"Bearer "+access}});
}
function isPrivateFolder(f) {
  return f?.mimeType===FOLDER_MIME && f.trashed===false && f.ownedByMe===true && f.shared===false;
}
async function encrypt(env, value, context="atc-drive-v1") {
  const key=await crypto.subtle.importKey("raw",fromHex(env.ATC_TOKEN_KEY),"AES-GCM",false,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(context)},key,enc.encode(value));
  return {iv:hex(iv),cipher:hex(new Uint8Array(cipher))};
}
async function decrypt(env, value, context="atc-drive-v1") {
  const key=await crypto.subtle.importKey("raw",fromHex(env.ATC_TOKEN_KEY),"AES-GCM",false,["decrypt"]);
  return dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:fromHex(value.iv),additionalData:enc.encode(context)},key,fromHex(value.cipher)));
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(!["/oauth/start","/oauth/callback","/oauth/probe","/oauth/folder"].includes(url.pathname)) {
      if(url.pathname==="/" && request.method==="GET") return response(200,{service:"ATC Documents",version:"0.6.4",mode:"oauth-lab",drive:false});
      return legacy.fetch(request,env);
    }
    const callback=url.pathname==="/oauth/callback";
    const cors=request.headers.get("Origin")===ORIGIN;
    try {
      if(url.origin!==HOST) return response(403,{error:"Hote refuse"},cors);
      if(!callback && !cors) return response(403,{error:"Origine refusee"});
      if(!callback && request.method==="OPTIONS") return response(204,null,true);
      if(request.method!==(callback?"GET":"POST")) return response(405,{error:"Methode refusee"},cors);
      if(!configured(env)) return response(503,{error:"Configuration OAuth incomplete"},cors);
      if(!callback) {
        let authorized=false;
        try { authorized=await owner(request,env); } catch { /* fail closed */ }
        if(!authorized) return response(403,{error:"Proprietaire requis"},cors);
      }
      const store=env.OAUTH_STORE.get(env.OAUTH_STORE.idFromName("atc-owner-v1"));
      const path=url.pathname.split("/").pop();
      let payload=(path==="start"||path==="folder")?{authorization:request.headers.get("Authorization")}:{ };
      if(callback) {
        const state=url.searchParams.get("state"), code=url.searchParams.get("code");
        if(!/^[a-f0-9]{64}$/.test(state||"") || !code || code.length>4096 || url.searchParams.has("error")) return response(400,{error:"Autorisation refusee"});
        payload={state,code};
      }
      const result=await store.fetch("https://internal/"+path,{method:"POST",body:JSON.stringify(payload)});
      return response(result.status,await result.json(),cors);
    } catch { return response(503,{error:"Operation OAuth indisponible"},cors); }
  }
};
export class OAuthStore {
  constructor(ctx,env){this.storage=ctx.storage;this.env=env;}
  async alarm() {
    await this.storage.transaction(async tx=>{
      const p=await tx.get("pending");
      if(p && p.expires<=Date.now()) await tx.delete("pending");
    });
    const p=await this.storage.get("pending");
    if(p) await this.storage.setAlarm(Math.max(Date.now()+1000,p.expires));
  }
  async fetch(request) {
    const path=new URL(request.url).pathname;
    const e=this.env,s=this.storage;
    let probeStage="credential-read";
    try {
      if(request.method!=="POST") return response(405,{error:"Methode refusee"});
      if(path==="/start"){
        const {authorization}=await request.json();
        if(typeof authorization!=="string" || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization) || authorization.length>12000) return response(403,{error:"Proprietaire requis"});
        const session=await encrypt(e,authorization,"atc-firebase-pending-v1");
        const state=random(), verifier=random(), hash=hex(await digest(state));
        const challenge=b64url(await digest(verifier));
        const allowed=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(p && p.expires>Date.now()) return false;
          await tx.put("pending",{hash,verifier,session,expires:Date.now()+TTL,used:false});
          return true;
        });
        if(!allowed) return response(409,{error:"Autorisation deja en cours"});
        await s.setAlarm(Date.now()+TTL);
        const url=new URL("https://accounts.google.com/o/oauth2/v2/auth");
        url.search=new URLSearchParams({client_id:e.GOOGLE_CLIENT_ID,redirect_uri:CALLBACK,response_type:"code",scope:SCOPE,access_type:"offline",prompt:"consent select_account",state,code_challenge:challenge,code_challenge_method:"S256",login_hint:e.ATC_OWNER_GOOGLE_EMAIL}).toString();
        return response(200,{authorizationUrl:url.href});
      }
      if(path==="/callback"){
        const {state,code}=await request.json(),hash=hex(await digest(state));
        const pending=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(!p || p.used || p.expires<=Date.now() || !equal(p.hash,hash)) return null;
          await tx.put("pending",{hash:p.hash,expires:p.expires,used:true});
          return p;
        });
        if(!pending) return response(400,{error:"Autorisation expiree ou invalide"});
        const authorization=await decrypt(e,pending.session,"atc-firebase-pending-v1");
        const recheck=async()=>{
          try { return await owner(new Request(HOST+"/oauth/start",{headers:{Authorization:authorization}}),e); }
          catch { return false; }
        };
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        const t=await token(e,{grant_type:"authorization_code",code,redirect_uri:CALLBACK,code_verifier:pending.verifier});
        if(typeof t.access_token!=="string" || typeof t.refresh_token!=="string" || t.scope!==SCOPE || t.token_type?.toLowerCase()!=="bearer") return response(403,{error:"Autorisation insuffisante"});
        await account(e,t.access_token);
        const encrypted=await encrypt(e,t.refresh_token);
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        const saved=await s.transaction(async tx=>{
          const p=await tx.get("pending");
          if(!p || p.hash!==hash || !p.used || p.expires<=Date.now()) return false;
          await tx.put("credential",encrypted);
          await tx.delete("pending");
          return true;
        });
        return saved?response(200,{authorized:true,folderVerified:false}):response(409,{error:"Autorisation expiree"});
      }
      if(path==="/probe"||path==="/folder"){
        let authorization;
        const recheck=async()=>{
          try { return await owner(new Request(HOST+"/oauth/folder",{headers:{Authorization:authorization}}),e); }
          catch { return false; }
        };
        if(path==="/folder"){
          ({authorization}=await request.json());
          if(typeof authorization!=="string" || !await recheck()) return response(403,{error:"Proprietaire requis"});
        }
        const credential=await s.get("credential");
        if(!credential) return response(409,{error:"OAuth non configure"});
        probeStage="credential-decrypt";
        const refresh=await decrypt(e,credential);
        probeStage="refresh-token";
        const t=await token(e,{grant_type:"refresh_token",refresh_token:refresh});
        if(typeof t.access_token!=="string" || (t.scope && t.scope!==SCOPE) || t.token_type?.toLowerCase()!=="bearer") return response(403,{error:"Autorisation insuffisante"});
        probeStage="account-check";
        await account(e,t.access_token);
        probeStage="folder-check";
        const access=t.access_token;
        let id=await s.get("managedFolderId");
        if(path==="/probe" || id){
          const f=await driveFolder(id ?? e.ATC_LAB_FOLDER_ID,access);
          if(!isPrivateFolder(f)) return response(403,{error:"Dossier non conforme"});
          return response(200,{authorized:true,folderVerified:true,...(path==="/folder"?{folderReady:true}:{})});
        }
        // Reserve a single Google-generated ID transactionally before creating anything.
        // Retries (including after a lost response) always reuse the same ID.
        probeStage="folder-reserve";
        id=await s.get("managedFolderCandidate");
        if(!id){
          const ids=await upstream("https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive",{headers:{Authorization:"Bearer "+access}});
          const candidate=ids.ids?.[0];
          if(typeof candidate!=="string" || !FILE_ID.test(candidate)) throw new Error("folder-id");
          id=await s.transaction(async tx=>{
            const existing=await tx.get("managedFolderCandidate");
            if(existing!==undefined) return existing;
            await tx.put("managedFolderCandidate",candidate);
            return candidate;
          });
        }
        if(typeof id!=="string" || !FILE_ID.test(id)) throw new Error("folder-id");
        probeStage="folder-check";
        let f;
        try { f=await driveFolder(id,access); }
        catch(err){
          if(!(err instanceof UpstreamError) || err.status!==404) throw err;
          if(!await recheck()) return response(403,{error:"Proprietaire requis"});
          probeStage="folder-create";
          try {
            await upstream("https://www.googleapis.com/drive/v3/files?fields=id",{
              method:"POST",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},
              body:JSON.stringify({id,name:FOLDER_NAME,mimeType:FOLDER_MIME})
            });
          } catch(createErr) {
            if(!(createErr instanceof UpstreamError) || createErr.status!==409) throw createErr;
          }
          probeStage="folder-check";
          f=await driveFolder(id,access);
        }
        if(!isPrivateFolder(f)) return response(403,{error:"Dossier non conforme"});
        if(!await recheck()) return response(403,{error:"Proprietaire requis"});
        await s.transaction(async tx=>{
          const candidate=await tx.get("managedFolderCandidate");
          const existing=await tx.get("managedFolderId");
          if(candidate!==id || (existing!==undefined&&existing!==id)) throw new Error("folder-state");
          await tx.put("managedFolderId",id);
        });
        return response(200,{authorized:true,folderVerified:true,folderReady:true});
      }
      return response(404,{error:"Introuvable"});
    } catch(err) {
      if(path==="/probe"||path==="/folder") return response(503,{error:"Operation OAuth indisponible",stage:probeStage,...(err instanceof UpstreamError && Number.isInteger(err.status) && err.status>=300 && err.status<=599?{upstreamStatus:err.status}:{})});
      return response(503,{error:"Operation OAuth indisponible"});
    }
  }
}
