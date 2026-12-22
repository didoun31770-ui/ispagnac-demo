// Private, bounded, per-viewer cache. No persistent storage or public URLs.
export function createPhotoWindow(read,{limit=2,onError=()=>{}}={}){
 const entries=new Map();let wanted=new Set(),active=0,closed=false;
 function settle(e,ok,value){if(e.done)return;e.done=true;ok?e.resolve(value):e.reject(value);}
 function pump(){
  while(!closed&&active<limit){
   const e=[...entries.values()].filter(e=>!e.started).sort((a,b)=>a.priority-b.priority)[0];if(!e)return;
   e.started=true;active++;
   Promise.resolve().then(()=>{if(closed||!wanted.has(e.id))throw new DOMException("Photo hors fenêtre","AbortError");return read(e.photo);}).then(blob=>{if(!closed&&wanted.has(e.id))settle(e,true,blob);else settle(e,false,new DOMException("Photo hors fenêtre","AbortError"));},err=>{settle(e,false,err);if(!closed&&err?.name!=="AbortError")onError(err);}).finally(()=>{active--;if(!wanted.has(e.id)||!e.done||e.failed){if(entries.get(e.id)===e)entries.delete(e.id);}pump();});
  }
 }
 function get(photo,priority=0){
  if(closed||!wanted.has(photo.id))return Promise.reject(new DOMException("Photo hors fenêtre","AbortError"));
  let e=entries.get(photo.id);if(e){e.priority=Math.min(e.priority,priority);return e.promise;}
  e={photo,id:photo.id,priority,started:false,done:false};
  e.promise=new Promise((resolve,reject)=>{e.resolve=resolve;e.reject=err=>{e.failed=true;reject(err);};});entries.set(e.id,e);pump();return e.promise;
 }
 function window(photos){
  wanted=new Set(photos.map(p=>p.id));
  for(const [id,e] of entries)if(!wanted.has(id)){entries.delete(id);settle(e,false,new DOMException("Photo hors fenêtre","AbortError"));}
  pump();
 }
 function close(){closed=true;window([]);}
 function forget(photo){const e=entries.get(photo.id);if(e?.done)entries.delete(photo.id);}
 function status(photo){const e=entries.get(photo.id);return !e||e.failed?"missing":e.done?"ready":"pending";}
 return {get,window,close,forget,status};
}
export function albumCover(album,photos){return photos.find(p=>p.id===album.coverPhotoId)||photos[0];}
