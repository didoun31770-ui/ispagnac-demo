// Private, bounded, per-viewer cache. No persistent storage or public URLs.
export function createPhotoWindow(read,{limit=2,onError=()=>{},readBatch=null}={}){
 const entries=new Map();let wanted=new Set(),active=0,closed=false,scheduled=false;
 function settle(e,ok,value){if(e.done)return;e.done=true;ok?e.resolve(value):e.reject(value);}
 function pump(){
  while(!closed&&active<limit){
   const queue=[...entries.values()].filter(e=>!e.started).sort((a,b)=>a.priority-b.priority),e=queue[0];if(!e)return;
   // Never hold the visible photo for a batch. Only speculative neighbours are grouped.
   const group=[e];if(readBatch&&e.priority>0){
    let size=e.photo.size;
    for(const next of queue.slice(1))if(group.length<3&&next.priority>0&&next.photo.album===e.photo.album&&Number.isSafeInteger(next.photo.size)&&size+next.photo.size<=10_000_000){group.push(next);size+=next.photo.size;}
   }
   for(const x of group)x.started=true;active++;
   Promise.resolve().then(()=>{
    if(closed||group.some(x=>!wanted.has(x.id)))throw new DOMException("Photo hors fenêtre","AbortError");
    return group.length>1?readBatch(group.map(x=>x.photo)):Promise.resolve(read(e.photo)).then(b=>[b]);
   }).then(blobs=>{
    if(!Array.isArray(blobs)||blobs.length!==group.length)throw Error("Lot de photos incomplet.");
    group.forEach((x,i)=>{if(!closed&&wanted.has(x.id))settle(x,true,blobs[i]);else settle(x,false,new DOMException("Photo hors fenêtre","AbortError"));});
   }).catch(err=>{group.forEach(x=>settle(x,false,err));if(!closed&&err?.name!=="AbortError")onError(err);}).finally(()=>{
    active--;for(const x of group)if(!wanted.has(x.id)||!x.done||x.failed){if(entries.get(x.id)===x)entries.delete(x.id);}schedule();
   });
  }
 }
 function schedule(){if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;pump();});}}
 function get(photo,priority=0){
  if(closed||!wanted.has(photo.id))return Promise.reject(new DOMException("Photo hors fenêtre","AbortError"));
  let e=entries.get(photo.id);if(e){e.priority=Math.min(e.priority,priority);return e.promise;}
  e={photo,id:photo.id,priority,started:false,done:false};
  e.promise=new Promise((resolve,reject)=>{e.resolve=resolve;e.reject=err=>{e.failed=true;reject(err);};});entries.set(e.id,e);schedule();return e.promise;
 }
 function window(photos){
  wanted=new Set(photos.map(p=>p.id));
  for(const [id,e] of entries)if(!wanted.has(id)){entries.delete(id);settle(e,false,new DOMException("Photo hors fenêtre","AbortError"));}
  schedule();
 }
 function close(){closed=true;window([]);}
 function forget(photo){const e=entries.get(photo.id);if(e?.done)entries.delete(photo.id);}
 function status(photo){const e=entries.get(photo.id);return !e||e.failed?"missing":e.done?"ready":"pending";}
 return {get,window,close,forget,status};
}
export function albumCover(album,photos){return photos.find(p=>p.id===album.coverPhotoId)||photos[0];}
