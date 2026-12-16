export function groupUrl(value){
 try{const u=new URL(String(value).trim());if(u.protocol!=='https:'||u.hostname!=='chat.whatsapp.com'||u.port||u.username||u.password||!/^\/[A-Za-z0-9_-]{8,128}\/?$/.test(u.pathname))return '';return 'https://chat.whatsapp.com'+u.pathname.replace(/\/$/,'');}catch{return '';}
}
export function normalizeGroups(value){
 const groups=[],seen=new Set();
 for(const item of Array.isArray(value?.groups)?value.groups:[]){
  const url=groupUrl(item?.url),name=typeof item?.name==='string'?item.name.trim():'';
  if(!url||!name||name.length>60||seen.has(url)||groups.length>=50)continue;
  seen.add(url);groups.push({name,url});
 }
 return {groups,preferred:groups.some(g=>g.url===value?.preferred)?value.preferred:groups.length===1?groups[0].url:''};
}
export function groupStore(storage,uid){
 if(!uid)throw new Error('Connexion requise');
 const key='ispagnac.whatsapp.groups.'+uid;
 return {read(){return normalizeGroups(JSON.parse(storage.getItem(key)||'null'));},write(value){const next=normalizeGroups(value);storage.setItem(key,JSON.stringify(next));return next;}};
}
