import {mount} from './app.js?v=137'
const host=document.querySelector('#atelier')
const params=new URLSearchParams(location.search)
const linked=params.get('ispagnac')==='1'
const palette={}
for(const key of ['main','accent','ink','muted','bg','surface','border','soft','on-main']){
 const value=params.get(key)
 if(value&&/^#[0-9a-f]{6}$/i.test(value))palette[key]=value
}
const embedded=linked&&params.get('embedded')==='1'&&parent!==window
const onExit=embedded?()=>parent.postMessage({type:'ispagnac-scalextric-exit'},location.origin):linked?()=>{if(document.referrer.startsWith(new URL('../',location.href).href)&&history.length>1)history.back();else location.href='../'}:undefined
mount(host,{standalone:true,integrated:embedded,settings:embedded&&params.get('settings')==='1',palette,onExit}).then(()=>{
 if(linked&&palette.main)document.querySelector('meta[name="theme-color"]').content=palette.main
 if(linked&&params.get('dark')==='1')host.shadowRoot.querySelector('.shell').style.colorScheme='dark'
}).catch(e=>{host.replaceWith('Ouverture impossible. '+e.message)})
if(!linked&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(console.warn)
