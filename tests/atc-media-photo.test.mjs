import test from "node:test";
import assert from "node:assert/strict";
import {makePhotoThumbnail,preparePhotoPair,THUMB_MAX_BYTES} from "../js/atc-media-photo.mjs";
function png(w,h){const b=new Uint8Array(33);b.set([137,80,78,71,13,10,26,10]);const d=new DataView(b.buffer);d.setUint32(8,13);b.set([73,72,68,82],12);d.setUint32(16,w);d.setUint32(20,h);return new File([b],"photo.png",{type:"image/png"});}
test("miniature verticale limitée en taille, orientation et nettoyage",async()=>{
 const saved=[globalThis.createImageBitmap,globalThis.document];
 let close=0,attempt=0,draw;
 const canvas={width:0,height:0,getContext:()=>({fillRect(){},drawImage(_b,_x,_y,w,h){draw=[w,h]}}),toBlob(cb){attempt++;cb(new Blob([new Uint8Array(attempt===1?THUMB_MAX_BYTES+1:18000)],{type:"image/jpeg"}));}};
 globalThis.createImageBitmap=async()=>({width:2000,height:3000,close(){close++}});
 globalThis.document={createElement:()=>canvas};
 try{
  const source=png(3000,2000),result=await preparePhotoPair(source,{quality:"original"});
  assert.equal(result.photo,source);assert.equal(result.thumbnail.name,"miniature.jpg");assert.equal(result.thumbnail.size,18000);assert.deepEqual(draw,[240,360]);assert.equal(close,1);assert.equal(canvas.width,0);assert.equal(attempt,2);
  await assert.rejects(makePhotoThumbnail(png(10000,10000)),/Dimensions/);assert.equal(close,1);
 }finally{[globalThis.createImageBitmap,globalThis.document]=saved;}
});
test("format inconnu ou contenu trompeur rejeté avant décodage",async()=>{
 await assert.rejects(preparePhotoPair(new File([new Uint8Array(100)],"photo.heic",{type:"image/heic"})),/Format/);
 await assert.rejects(makePhotoThumbnail(new File([new Uint8Array(100)],"photo.jpg",{type:"image/jpeg"})),/Dimensions/);
});
