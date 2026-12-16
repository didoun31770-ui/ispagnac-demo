import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source=readFileSync(new URL("../js/atc-oauth-admin.js",import.meta.url),"utf8");
const clear=source.slice(source.indexOf("function clearPreview()"),source.indexOf("function clearPhotos()"));
const read=source.slice(source.indexOf("async function readPhoto("),source.indexOf('if(location.origin!==ORIGIN){identity'));
function fixture({fails=false,sessionChanges=false}={}){
 const messages=[],revoked=[];
 const dialog={open:false,showModal(){this.open=true;},close(){this.open=false;}};
 const img={src:"",removeAttribute(){this.src="";},async decode(){if(sessionChanges)context.revision++;if(fails)throw Error("decode");}};
 const context={
  busy:false,user:{getIdToken:async()=> "test-token"},location:{origin:"test"},ORIGIN:"test",revision:0,
  update(){},showPhoto:m=>messages.push(m),previewUrl:null,photoImage:img,photoPreview:dialog,
  URL:{createObjectURL:()=> "blob:test",revokeObjectURL:u=>revoked.push(u)},
  photoRequest:async()=>({ok:true,status:200,headers:{get:()=> "image/jpeg"},blob:async()=>({size:20})})
 };
 runInNewContext(clear+read,context);
 return {context,dialog,img,messages,revoked};
}
test("verified and decoded file opens modal; close revokes object URL",async()=>{
 const f=fixture();await f.context.readPhoto({id:"test",mime:"image/jpeg",name:"photo.jpg",size:20},"preview");
 assert.equal(f.dialog.open,true);assert.equal(f.img.src,"blob:test");assert.equal(f.messages.at(-1),"Fichier vérifié. Aperçu privé.");
 f.context.clearPreview();assert.equal(f.dialog.open,false);assert.equal(f.img.src,"");assert.deepEqual(f.revoked,["blob:test"]);
});
test("decode failure does not display successful preview",async()=>{
 const f=fixture({fails:true});await f.context.readPhoto({id:"test",mime:"image/jpeg",name:"photo.jpg",size:20},"preview");
 assert.equal(f.dialog.open,false);assert.match(f.messages.at(-1),/image illisible/);assert.deepEqual(f.revoked,["blob:test"]);
});
test("changed session cannot open stale modal",async()=>{
 const f=fixture({sessionChanges:true});await f.context.readPhoto({id:"test",mime:"image/jpeg",name:"photo.jpg",size:20},"preview");
 assert.equal(f.dialog.open,false);assert.deepEqual(f.revoked,["blob:test"]);
});
