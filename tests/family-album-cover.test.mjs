import assert from "node:assert/strict";
import {OAuthStore} from "../atc-documents-worker/oauth-worker.mjs";
import {createFamilyAlbumApi} from "../js/family-albums-api.mjs";
const folder="private",aid="a".repeat(64),pid="b".repeat(64),p2="c".repeat(64),otherId="d".repeat(64);
const photo=(key,album=aid,extra={})=>({key,folder,album,complete:true,name:"photo.jpg",mime:"image/jpeg",size:16,contributorUid:"member",...extra});
const db=new Map([["managedFolderId",folder],["familyPhotoIndexV1",{albums:[{key:aid,folder,creatorUid:"owner",folderReady:true,year:2026,name:"Album"}],photos:[photo(pid),photo(p2),photo(otherId,"e".repeat(64))]}]]);
const storage={get:async k=>structuredClone(db.get(k)),put:async(k,v)=>db.set(k,structuredClone(v)),transaction:async fn=>fn(storage)};
const store=new OAuthStore({storage},{FIREBASE_WEB_API_KEY:"test"});
const now=Math.floor(Date.now()/1000);
const token=uid=>"a."+Buffer.from(JSON.stringify({sub:uid,aud:"ispagnac-famille",iss:"https://securetoken.google.com/ispagnac-famille",auth_time:now-5,iat:now-5,exp:now+60})).toString("base64url")+".b";
const oldFetch=globalThis.fetch;
globalThis.fetch=async (url,options)=>{
 if(String(url).includes("identitytoolkit")){const uid=JSON.parse(Buffer.from(JSON.parse(options.body).idToken.split(".")[1],"base64url")).sub;return Response.json({users:[{localId:uid,emailVerified:true,validSince:String(now-10)}]});}
 if(String(url).includes("firestore.googleapis.com"))return Response.json({fields:{active:{booleanValue:!String(url).endsWith("/revoked")}}});
 throw Error("Unexpected network access");
};
const call=(uid,action="cover",id=pid)=>store.queuedPhotos(new Request("https://internal/family/photo-"+action,{method:"POST",headers:{Authorization:"Bearer "+token(uid),"X-Album-Id":aid,"X-Photo-Id":id}}),"/family/photo-"+action);
try{
 assert.equal((await call("member")).status,403);assert.equal((await call("revoked")).status,403);
 assert.equal((await call("owner","cover",otherId)).status,404);
 assert.equal((await call("owner","cover","invalid")).status,400);
 assert.equal((await call("owner")).status,200);
 let list=await (await call("member","list")).json();assert.equal(list.coverVersion,1);assert.equal(list.albums[0].coverPhotoId,pid);assert.equal(list.albums[0].canSetCover,false);
 assert.equal((await call("owner","cover",p2)).status,200);
 list=await (await call("owner","list")).json();assert.equal(list.albums[0].coverPhotoId,p2);assert.equal(list.albums[0].canSetCover,true);
 const idx=db.get("familyPhotoIndexV1");idx.photos.find(p=>p.key===p2).deleting=true;assert.equal((await call("owner","cover",p2)).status,404);
 assert.equal((await (await call("member","list")).json()).albums[0].coverPhotoId,null);
 const album={id:aid,name:"Album",year:2026,folderReady:true,canSetCover:true};const p={id:pid,album:aid,name:"photo.jpg",mime:"image/jpeg",size:16,complete:true};
 const api=createFamilyAlbumApi({user:{getIdToken:async()=>token("owner")},signal:new AbortController().signal,fetcher:async(url,opts)=>{assert.match(url,/photo-cover$/);assert.equal(opts.cache,"no-store");assert.equal(opts.headers["X-Photo-Id"],pid);return Response.json({albumId:aid,coverPhotoId:pid});}});
 await api.setCover(album,p);await assert.rejects(api.setCover({...album,canSetCover:false},p));await assert.rejects(api.setCover(album,{...p,album:otherId}));
 console.log("Couverture : droits créateur/membre/révoqué, album étranger, validation ID, persistance, compatibilité liste et suppression logique OK.");
}finally{globalThis.fetch=oldFetch;}
