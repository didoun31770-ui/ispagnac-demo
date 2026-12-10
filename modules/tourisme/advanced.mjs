const list=v=>Array.isArray(v)?v:[];
export function advancedMatch(record,options={}){
 const f=record.filters||{};
 for(const key of ["petsAllowed","internetAccess"]){
  const wanted=options[key];
  if(wanted==="yes"&&f[key]!==true)return false;
  if(wanted==="no"&&f[key]!==false)return false;
  if(wanted==="unknown"&&f[key]!=null)return false;
 }
 for(const key of ["themes","audiences"]){
  const wanted=list(options[key]);
  if(wanted.length&&!wanted.some(id=>list(f[key]).some(t=>t?.key===id)))return false;
 }
 return true;
}
export function facets(records,key){
 const counts=new Map();
 for(const r of records){
  const seen=new Set();
  for(const t of list(r.filters?.[key])){
   if(!t?.key||seen.has(t.key))continue;
   seen.add(t.key);
   const item=counts.get(t.key)||{key:t.key,label:t.label||t.key,count:0};
   item.count++;counts.set(t.key,item);
  }
 }
 return [...counts.values()].sort((a,b)=>a.label.localeCompare(b.label,"fr"));
}
