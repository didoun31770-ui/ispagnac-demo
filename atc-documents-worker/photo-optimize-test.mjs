import {test} from "node:test";
import assert from "node:assert/strict";
import {photoIssue,photoMime,fitPhoto,optimizedName,sourceDimensions,optimizePhoto} from "../js/atc-photo-optimize.mjs";

test("source and original byte limits, formats, unsupported HEIC",()=>{
 const file={name:"Photo.JPG",size:6_000_000};
 assert.equal(photoMime(file),"image/jpeg");assert.match(photoIssue(file,"original"),/5 Mo/);
 assert.equal(photoIssue(file,"optimized"),"");
 assert.match(photoIssue({...file,size:25_000_001},"optimized"),/25 Mo/);
 assert.match(photoIssue({name:"Photo.heic",size:2000},"optimized"),/Format/);
 assert.equal(photoIssue({...file,size:5_000_000},"original"),"");
});
test("aspect, orientation-independent fitting, no upscale and limits",()=>{
 assert.deepEqual(fitPhoto(6000,4000),[2560,1707]);
 assert.deepEqual(fitPhoto(4000,6000),[1707,2560]);
 assert.deepEqual(fitPhoto(640,480),[640,480]);
 assert.throws(()=>fitPhoto(10000,10000));assert.throws(()=>fitPhoto(0,200));
});
test("distinct optimized names are bounded and sanitize unsafe characters",()=>{
 assert.equal(optimizedName("Vacances été.PNG"),"Vacances été-optimisee.jpg");
 assert.match(optimizedName("a/b.png"),/^a_b-/);
 assert.ok(optimizedName("😀".repeat(150)+".jpeg").length<=180);
});
function pngHeader(w,h){
 const b=new Uint8Array(33);b.set([137,80,78,71,13,10,26,10]);const d=new DataView(b.buffer);d.setUint32(8,13);b.set([73,72,68,82],12);d.setUint32(16,w);d.setUint32(20,h);return b;
}
test("header preflight rejects spoofed formats and huge source before decode",()=>{
 assert.deepEqual(sourceDimensions(pngHeader(6000,4000),"image/png"),{width:6000,height:4000});
 assert.equal(sourceDimensions(pngHeader(12000,12000),"image/png"),null);
 assert.equal(sourceDimensions(pngHeader(640,480),"image/jpeg"),null);
});
test("mock encoding: retry quality, cleanup, original untouched",async()=>{
 const initial=[globalThis.createImageBitmap,globalThis.document];
 let close=0,attempt=0,rendered=[];
 const canvas={width:0,height:0,getContext:()=>({fillRect(){},drawImage(_b,_x,_y,w,h){rendered=[w,h];}}),toBlob(cb){attempt++;cb(new Blob([new Uint8Array(attempt===1?2_000_001:1200)],{type:"image/jpeg"}));}};
 globalThis.createImageBitmap=async()=>({width:4000,height:6000,close(){close++;}});
 globalThis.document={createElement:()=>canvas};
 try{
  const f=new File([pngHeader(6000,4000)],"Source.png",{type:"image/png"});
  const out=await optimizePhoto(f);
  assert.equal(out.name,"Source-optimisee.jpg");assert.equal(out.size,1200);assert.equal(out.type,"image/jpeg");
  assert.deepEqual(rendered,[1707,2560]);assert.equal(attempt,2);assert.equal(close,1);assert.equal(canvas.width,0);assert.equal(f.size,33);
 }finally{[globalThis.createImageBitmap,globalThis.document]=initial;}
});

test("JPEG source with trailing motion data is checked before decoding",()=>{
 const jpeg=new Uint8Array([255,216,255,192,0,11,8,0,48,0,64,1,1,17,0,255,218,0,8,1,1,0,0,63,0,10,20,255,217]);
 const motion=new Uint8Array([...jpeg,0,0,0,20,102,116,121,112]);
 assert.deepEqual(sourceDimensions(jpeg,"image/jpeg"),{width:64,height:48});
 assert.deepEqual(sourceDimensions(motion,"image/jpeg"),{width:64,height:48});
 assert.equal(sourceDimensions(jpeg.slice(0,-2),"image/jpeg"),null);
 const huge=motion.slice();huge[7]=40;huge[8]=0;huge[9]=40;huge[10]=0;
 assert.equal(sourceDimensions(huge,"image/jpeg"),null);
});
