export const url=p=>new URL('../'+p,import.meta.url).href
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
export const btn=(id,label,style='',attrs='')=>`<button type="button" class="${style}" data-do="${esc(id)}" ${attrs}>${label}</button>`
export const options=(values,current)=>values.map(([k,label])=>`<option value="${esc(k)}" ${String(k)===String(current)?'selected':''}>${esc(label)}</option>`).join('')
export function download(name,data,type='application/json'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data)],{type}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export const link=(u,label)=>/^https?:\/\//i.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:''
