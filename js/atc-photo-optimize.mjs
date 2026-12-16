export const ORIGINAL_MAX=5_000_000, SOURCE_MAX=25_000_000, BATCH_MAX=10, TARGET_MAX=2_000_000;
const mimes={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp"};
export function photoMime(file){
 const ext=file?.name?.split(".").pop().toLowerCase();
 return ext&&Object.hasOwn(mimes,ext)?mimes[ext]:null;
}
export function photoIssue(file,mode){
 if(!file||!photoMime(file))return "Format non pris en charge (JPEG, PNG ou WebP).";
 if(!Number.isSafeInteger(file.size)||file.size<16)return "Fichier vide ou incomplet.";
 if(file.size>(mode==="optimized"?SOURCE_MAX:ORIGINAL_MAX))return mode==="optimized"?"Source supérieure à 25 Mo.":"Original supérieur à 5 Mo : choisis le mode optimisé.";
 if(mode==="original"&&(file.name.length>180||file.name.trim()!==file.name||/[\/\\\p{Cc}\p{Cf}]/u.test(file.name)))return "Nom de fichier refusé.";
 return "";
}
export function fitPhoto(width,height,max=2560){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>64_000_000||Math.max(width,height)>16000)throw Error("Dimensions source trop importantes (64 mégapixels, 16 000 px maximum).");
 const scale=Math.min(1,max/Math.max(width,height));
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
export function optimizedName(name){
 const base=name.replace(/\.[^.]+$/,"").normalize("NFC").replace(/[\/\\\p{Cc}\p{Cf}]/gu,"_").trim();
 return ([...base].slice(0,80).join("")||"Photo")+"-optimisee.jpg";
}
function headerDimensions(b,mime){
  // Check declared dimensions and format before browser decoding.
  const view=new DataView(b.buffer,b.byteOffset,b.byteLength),n=b.length;
  const ascii=(i,t)=>i+t.length<=n&&[...t].every((c,j)=>b[i+j]===c.charCodeAt(0));
  let w=0,h=0;
  if(mime==="image/png"&&n>=33&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)&&view.getUint32(8)===13&&ascii(12,"IHDR")){
    w=view.getUint32(16);h=view.getUint32(20);
  }else if(mime==="image/jpeg"&&n>=16&&b[0]===255&&b[1]===216){
    for(let i=2;i+3<n;){
      if(b[i++]!==255)return null;
      while(i<n&&b[i]===255)i++;
      const m=b[i++];if(m===0xda||m===0xd9||i+2>n)break;
      const len=view.getUint16(i);if(len<2||i+len>n)return null;
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)){
        if(len<8)return null;h=view.getUint16(i+3);w=view.getUint16(i+5);
        // Android motion photos may append video after the JPEG end marker.
        // This is an optimized-source check only: browser decoding and JPEG re-encoding are mandatory.
        let end=false;for(let j=i+len;j+1<n;j++){if(b[j]===255&&b[j+1]===217){end=true;break;}}
        if(!end)return null;break;
      }
      i+=len;
    }
  }else if(mime==="image/webp"&&n>=30&&ascii(0,"RIFF")&&ascii(8,"WEBP")&&view.getUint32(4,true)===n-8){
    const len=view.getUint32(16,true);if(len+20>n)return null;
    if(ascii(12,"VP8X")&&len===10){
      w=1+b[24]+(b[25]<<8)+(b[26]<<16);h=1+b[27]+(b[28]<<8)+(b[29]<<16);
    }else if(ascii(12,"VP8 ")&&len>=10&&b[23]===157&&b[24]===1&&b[25]===42){
      w=view.getUint16(26,true)&0x3fff;h=view.getUint16(28,true)&0x3fff;
    }else if(ascii(12,"VP8L")&&len>=5&&b[20]===47){
      const x=view.getUint32(21,true);w=1+(x&0x3fff);h=1+((x>>>14)&0x3fff);
    }
  }
  return w>0&&h>0?{width:w,height:h}:null;
}
export function sourceDimensions(b,mime){
 const d=headerDimensions(b,mime);return d&&d.width<=16000&&d.height<=16000&&d.width*d.height<=64000000?d:null;
}
export async function optimizePhoto(file){
 const issue=photoIssue(file,"optimized");if(issue)throw Error(issue);
 if(typeof createImageBitmap!=="function")throw Error("Optimisation non disponible dans ce navigateur ; essaie un navigateur récent.");
 const dimensions=headerDimensions(new Uint8Array(await file.arrayBuffer()),photoMime(file));
 if(!dimensions)throw Error("Format ou fichier image illisible. Essaie une copie JPEG standard.");
 try{fitPhoto(dimensions.width,dimensions.height);}catch{throw Error("Photo trop grande ("+dimensions.width+" × "+dimensions.height+" px). Choisis une copie à résolution standard (64 mégapixels et 16 000 px maximum).");}
 let bitmap;
 try{bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});}catch{throw Error("Image illisible ou format non reconnu par le navigateur.");}
 const canvas=document.createElement("canvas");
 try{
  let [w,h]=fitPhoto(bitmap.width,bitmap.height);
  for(let step=0;step<4;step++){
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Optimisation indisponible.");
   ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);
   for(const quality of [.88,.78,.68]){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
    if(blob?.type==="image/jpeg"&&blob.size>=16&&blob.size<=TARGET_MAX)
     return new File([blob],optimizedName(file.name),{type:"image/jpeg",lastModified:file.lastModified});
   }
   [w,h]=[Math.max(1,Math.floor(w*.8)),Math.max(1,Math.floor(h*.8))];
  }
  throw Error("Impossible de produire une copie JPEG de 2 Mo maximum.");
 }finally{bitmap.close();canvas.width=canvas.height=0;}
}
