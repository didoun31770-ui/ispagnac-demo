// Pending email-change marker is local to this browser and scoped to the Firebase UID.
const normalize=value=>typeof value==="string"?value.trim().toLowerCase():"";
export function emailChangeState(storage){
 const memory=new Map();
 const key=uid=>"ispagnac.email-change."+uid;
 function read(uid){
  if(!uid)return null;
  try{const raw=storage?.getItem(key(uid));if(raw){const item=JSON.parse(raw);if(normalize(item.previous)&&normalize(item.next))return item}}catch{}
  return memory.get(uid)||null;
 }
 function clear(uid){if(!uid)return;memory.delete(uid);try{storage?.removeItem(key(uid))}catch{}}
 return {
  begin(user,next){
   if(!user?.uid)return;
   const previous=normalize(user.email),target=normalize(next);
   if(!previous||!target||previous===target)return;
   const item={previous,next:target};memory.set(user.uid,item);
   try{storage?.setItem(key(user.uid),JSON.stringify(item))}catch{}
  },
  inspect(user){
   const item=read(user?.uid);if(!item)return "none";
   const actual=normalize(user.email);
   if(actual===item.next&&user.emailVerified){clear(user.uid);return "confirmed"}
   // A different, verified address indicates the old request was superseded elsewhere.
   if(actual&&actual!==item.previous&&actual!==item.next&&user.emailVerified){clear(user.uid);return "none"}
   return "pending";
  },
  clear(user){clear(user?.uid)}
 };
}
