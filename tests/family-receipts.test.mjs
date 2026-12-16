import assert from 'node:assert/strict';
import {createReceiptApi,prepareReceipt,validReceipt} from '../js/family-receipts-api.mjs';
const pdf=await prepareReceipt(new File(['%PDF-1.4\n%%EOF'],'ticket.pdf',{type:'application/pdf'}));assert.equal(pdf.type,'application/pdf');assert.equal(pdf.name,'ticket.pdf');await assert.rejects(prepareReceipt(new File(['invalid'],'bad.pdf')));
const rec={id:'a'.repeat(64),expense:'expense1',expenseLabel:'Test',year:'2026',name:pdf.name,size:pdf.size,mime:pdf.type,mine:true,complete:true,deleting:false};
assert.equal(validReceipt(rec),true);assert.equal(validReceipt({...rec,id:'bad'}),false);
const controller=new AbortController();let current=true;
const api=createReceiptApi({user:{getIdToken:async()=>'test'},signal:controller.signal,current:()=>current,fetcher:async(url,options)=>{
 assert.equal(options.headers.Authorization,'Bearer test');assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');assert.ok(url.includes('/family/receipt-'));
 if(url.endsWith('-list'))return Response.json({receiptVersion:1,receipts:[rec]});
 if(url.endsWith('-upload')){assert.equal(options.headers['X-Expense-Id'],'expense1');return Response.json({receipt:rec,verified:true,duplicate:false})}
 if(url.endsWith('-read'))return new Response(pdf,{headers:{'Content-Type':'application/pdf'}});
 if(url.endsWith('-delete'))return Response.json({deleted:true,id:rec.id});
 throw Error('unexpected');
}});
assert.equal((await api.list()).length,1);assert.equal((await api.upload('expense1',pdf)).verified,true);assert.equal((await api.read(rec)).size,pdf.size);await assert.rejects(api.remove({...rec,mine:false}));assert.equal((await api.remove(rec)).deleted,true);current=false;await assert.rejects(api.list());
console.log('Justificatifs : PDF, métadonnées, token, réponse vérifiée, session et refus de suppression OK');
