export const categories=['Electricité','Eau','Chauffage','Assurance','Impôts et taxes','Entretien','Réparation','Équipement','Autre'];
export function centsFromInput(value){
 const s=String(value).trim();if(!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(s))return null;
 const [whole,fraction='']=s.replace(',','.').split('.'),n=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return Number.isSafeInteger(n)&&n>=1&&n<=100000000?n:null;
}
export function validateExpense(input,today){
 const label=String(input.label||'').trim(),payer=String(input.payer||'').trim(),amountCents=centsFromInput(input.amount),date=input.date,category=input.category;
 if(!label||label.length>200)return {error:'Renseigne la nature de la dépense (200 caractères maximum).',field:'label'};
 if(!categories.includes(category))return {error:'Choisis une catégorie.',field:'category'};
 if(amountCents===null)return {error:'Indique un montant valide, compris entre 0,01 € et 1 000 000 €, avec deux décimales au maximum.',field:'amount'};
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today)return {error:'Indique une date valide, sans date future.',field:'date'};
 const parsed=new Date(date+'T00:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return {error:'Indique une date valide.',field:'date'};
 if(!payer||payer.length>120)return {error:'Indique qui a payé cette dépense.',field:'payer'};
 return {data:{label,category,amountCents,date,payer}};
}
export function expenseSummary(rows,year,category=''){
 const annual=rows.filter(x=>typeof x.date==='string'&&x.date.startsWith(year+'-'));
 const shown=annual.filter(x=>!category||x.category===category),sum=list=>list.reduce((s,x)=>s+x.amountCents,0);
 const byCategory=categories.map(name=>({name,cents:sum(annual.filter(x=>x.category===name))})).filter(x=>x.cents>0).sort((a,b)=>b.cents-a.cents);
 return {annualTotal:sum(annual),filteredTotal:sum(shown),shown,byCategory};
}
