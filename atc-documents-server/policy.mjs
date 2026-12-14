export const MAX=20*1024*1024;
export const TYPES=new Set(['image/jpeg','image/png','image/webp','application/pdf']);
export function allowedMember(token,member){return !!token?.uid&&token.email_verified===true&&member?.active===true}
export function canDelete(uid,record,admins=[]){return !!uid&&(record.ownerUid===uid||admins.includes(uid))}
export function sniff(b){if(b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';if(b.length>=8&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png';if(b.length>=12&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'image/webp';if(b.toString('ascii',0,5)==='%PDF-')return 'application/pdf';return null}
export function validTitle(s){return typeof s==='string'&&s.trim().length>0&&s.length<=150&&!/[\x00-\x1f\x7f]/.test(s)}
export function validId(s){return typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)}
