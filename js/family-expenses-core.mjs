export const categories=['Electricité','Eau','Chauffage','Assurance','Impôts et taxes','Entretien','Réparation','Équipement','Autre'];
export function centsFromInput(value){
 const s=String(value).trim();if(!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(s))return null;
 const [whole,fraction='']=s.replace(',','.').split('.'),n=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return Number.isSafeInteger(n)&&n>=1&&n<=100000000?n:null;
}
export function categoryKey(value){return String(value||'').trim().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/gu,' ').toLocaleLowerCase('fr-FR')}
export function categoryName(value){const s=String(value||'').trim().normalize('NFC').replace(/\s+/gu,' ');return s&&s.length<=60&&!/[\p{Cc}\p{Cf}]/u.test(s)&&s!=='__new_category__'?s:''}
export function expenseCategories(rows){
 const names=new Map(categories.map(x=>[categoryKey(x),x]));
 for(const row of rows){const name=categoryName(row.category),key=categoryKey(name);if(name&&!names.has(key))names.set(key,name)}
 return [...names.values()];
}
export function validateExpense(input,today,knownCategories=categories){
 const label=String(input.label||'').trim(),payer=String(input.payer||'').trim(),amountCents=centsFromInput(input.amount),date=input.date,requested=categoryName(input.category),category=knownCategories.find(x=>categoryKey(x)===categoryKey(requested))||requested;
 if(!label||label.length>200)return {error:'Renseigne la nature de la dépense (200 caractères maximum).',field:'label'};
 if(!category)return {error:'Choisis ou renseigne une catégorie (60 caractères maximum).',field:'category'};
 if(amountCents===null)return {error:'Indique un montant valide, compris entre 0,01 € et 1 000 000 €, avec deux décimales au maximum.',field:'amount'};
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today)return {error:'Indique une date valide, sans date future.',field:'date'};
 const parsed=new Date(date+'T00:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return {error:'Indique une date valide.',field:'date'};
 if(!payer||payer.length>120)return {error:'Indique qui a payé cette dépense.',field:'payer'};
 return {data:{label,category,amountCents,date,payer}};
}
export const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
export function expenseSummary(rows,year,category='',month=''){
 const annual=rows.filter(x=>typeof x.date==='string'&&x.date.startsWith(year+'-')&&Number.isSafeInteger(x.amountCents)&&x.amountCents>0);
 const monthlyScope=annual.filter(x=>!month||x.date.slice(5,7)===month);
 const same=(x,name)=>categoryKey(x.category)===categoryKey(name);
 const categoryScope=annual.filter(x=>!category||same(x,category));
 const shown=monthlyScope.filter(x=>!category||same(x,category)),sum=list=>list.reduce((s,x)=>s+x.amountCents,0);
 const byCategory=expenseCategories(rows).map(name=>({name,cents:sum(monthlyScope.filter(x=>same(x,name)))})).filter(x=>x.cents>0).sort((a,b)=>b.cents-a.cents||a.name.localeCompare(b.name,'fr'));
 const byMonth=months.map((name,i)=>{const key=String(i+1).padStart(2,'0');return {name,key,cents:sum(categoryScope.filter(x=>x.date.slice(5,7)===key))}});
 return {annualTotal:sum(annual),filteredTotal:sum(shown),categoryTotal:sum(monthlyScope),monthTotal:sum(categoryScope),shown,byCategory,byMonth};
}
