// Shared candidate for all private photo-acquisition paths. No network or storage access here.
import {photoMime,photoIssue,optimizePhoto,sourceDimensions} from "./atc-photo-optimize.mjs?v=2";
export const THUMB_MAX_BYTES=50_000,THUMB_MAX_EDGE=360;
export async function makePhotoThumbnail(photo){
 const mime=photoMime(photo);
 if(!mime||!Number.isSafeInteger(photo.size)||photo.size<16||photo.size>5_000_000)throw Error("Photo non conforme pour la miniature.");
 const dims=sourceDimensions(new Uint8Array(await photo.arrayBuffer()),mime);
 if(!dims||dims.width*dims.height>40_000_000||Math.max(dims.width,dims.height)>12000)throw Error("Dimensions de la photo non conformes.");
 if(typeof createImageBitmap!=="function")throw Error("Création de miniature indisponible sur cet appareil.");
 let bitmap,canvas;
 try{
  // Source dimensions are preflight-bounded before decoding.
  // Browser EXIF orientation must be respected: resize only after orientation is known.
  // The normal path receives the already optimized, <=2560px JPEG.
  bitmap=await createImageBitmap(photo,{imageOrientation:"from-image"});
  if(!Number.isSafeInteger(bitmap.width)||!Number.isSafeInteger(bitmap.height)||bitmap.width<1||bitmap.height<1||bitmap.width*bitmap.height>40_000_000||Math.max(bitmap.width,bitmap.height)>12000)throw Error("Dimensions décodées non conformes.");
  const ratio=Math.min(1,THUMB_MAX_EDGE/Math.max(bitmap.width,bitmap.height));
  let w=Math.max(1,Math.round(bitmap.width*ratio)),h=Math.max(1,Math.round(bitmap.height*ratio));
  canvas=document.createElement("canvas");
  for(let step=0;step<5;step++){
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Création de miniature indisponible.");
   ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);
   for(const quality of [.84,.72,.60]){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
    if(blob?.type==="image/jpeg"&&blob.size>=16&&blob.size<=THUMB_MAX_BYTES)return new File([blob],"miniature.jpg",{type:"image/jpeg"});
   }
   w=Math.max(1,Math.floor(w*.8));h=Math.max(1,Math.floor(h*.8));
  }
  throw Error("Impossible de produire une miniature de 50 Ko maximum.");
 }finally{bitmap?.close();if(canvas)canvas.width=canvas.height=0;}
}
export async function preparePhotoPair(source,{quality="optimized"}={}){
 if(!["optimized","original"].includes(quality))throw Error("Qualité inconnue.");
 const issue=photoIssue(source,quality);if(issue)throw Error(issue);
 const photo=quality==="original"?source:await optimizePhoto(source);
 const thumbnail=await makePhotoThumbnail(photo);
 return {photo,thumbnail};
}
