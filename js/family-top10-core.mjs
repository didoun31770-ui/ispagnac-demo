// A ranking refers to existing favourite-document IDs, not user-supplied place labels.
export function ownCandidates(entries,uid){
 const byPlace=new Map();
 for(const entry of entries.filter(e=>e.ownerUid===uid&&typeof e.id==="string"&&typeof e.placeId==="string").sort((a,b)=>a.id.localeCompare(b.id)))if(!byPlace.has(entry.placeId))byPlace.set(entry.placeId,entry);
 return [...byPlace.values()].sort((a,b)=>String(a.snapshot?.label||"").localeCompare(String(b.snapshot?.label||""),"fr")||a.id.localeCompare(b.id));
}
export function normalizedRanking(keys,entries,uid){
 const valid=new Map(entries.filter(e=>e.ownerUid===uid).map(e=>[e.id,e.placeId])),places=new Set(),out=[];
 for(const id of Array.isArray(keys)?keys:[]){const place=valid.get(id);if(!place||places.has(place))continue;places.add(place);out.push(id);if(out.length===10)break}
 return out;
}
export function topScores(rankings,entries){
 const scores=new Map(),index=new Map(entries.map(e=>[e.id,e]));
 for(const r of rankings){normalizedRanking(r.keys,entries,r.uid).forEach((id,i)=>{const place=index.get(id).placeId;scores.set(place,(scores.get(place)||0)+10-i)})}
 return scores;
}
export function moveRank(keys,index,delta){
 const out=[...keys],next=index+delta;if(index<0||index>=out.length||next<0||next>=out.length)return out;
 [out[index],out[next]]=[out[next],out[index]];return out;
}
