import {validInterval,overlaps} from "./calendar-dates.js";
export function monthWeeks(year,month){
 const first=new Date(Date.UTC(year,month,1)),last=new Date(Date.UTC(year,month+1,0));
 const offset=(first.getUTCDay()+6)%7, count=Math.ceil((offset+last.getUTCDate())/7)*7;
 return Array.from({length:count/7},(_,w)=>Array.from({length:7},(_,i)=>{
 const d=new Date(Date.UTC(year,month,1-offset+w*7+i));
 return {date:d.toISOString().slice(0,10),day:d.getUTCDate(),inMonth:d.getUTCMonth()===month};
 }));
}
export function weekBands(week,entries){
 const bands=[],lanes=[];
 for(const entry of entries.filter(e=>validInterval(e.start,e.end)).sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end))){
 const indices=week.map((d,i)=>d.inMonth&&d.date>=entry.start&&d.date<entry.end?i:-1).filter(i=>i>=0);
 if(!indices.length)continue;
 const first=indices[0],last=indices.at(-1);
 let lane=lanes.findIndex(end=>end<first);
 if(lane<0)lane=lanes.length;
 lanes[lane]=last;bands.push({entry,first,last,lane});
 }
 return bands;
}
export function selectDate(start,end,date){
 if(!start||end||date===start)return {start:date,end:""};
 return date<start?{start:date,end:start}:{start,end:date};
}
export function ownOverlap(entries,uid,start,end,projectId=null){
 return entries.some(e=>e.ownerUid===uid&&!(e.status==="project"&&e.id===projectId)&&overlaps(start,end,e.start,e.end));
}
