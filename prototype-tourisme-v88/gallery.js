window.TourismGallery={mount(body,f,label){
const today=new Date().toISOString().slice(0,10);
const photos=(Array.isArray(f.mediaCandidates)?f.mediaCandidates:[]).filter(m=>m&&typeof m.url==="string"&&/^https?:\/\//i.test(m.url)&&! /\.(gpx|kml|kmz|pdf|mp4|webm|mov|mp3|wav|ogg)(?:[?#]|$)/i.test(m.url)&&!(Array.isArray(m.rightsPeriods)?m.rightsPeriods:[]).some(p=>p&&((p.end&&String(p.end).slice(0,10)<today)||(p.start&&String(p.start).slice(0,10)>today))));
if(!photos.length)return;
const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const figure=make("figure","");figure.className="gallery";const img=make("img","");img.alt=label;const caption=make("figcaption","");const controls=make("div","");controls.className="actions";const prev=make("button","Précédente"),next=make("button","Suivante");let i=0,attempts=0;
function show(){const m=photos[i];img.hidden=false;caption.textContent="Chargement · "+(i+1)+"/"+photos.length;img.onload=()=>{attempts=0;caption.textContent=[...(Array.isArray(m.credits)?m.credits:[]),"DATAtourisme",(i+1)+"/"+photos.length].join(" · ")};img.onerror=()=>{img.hidden=true;if(++attempts<photos.length){i=(i+1)%photos.length;show()}else caption.textContent="Photographies indisponibles"};img.src=m.url}
prev.onclick=()=>{attempts=0;i=(i+photos.length-1)%photos.length;show()};next.onclick=()=>{attempts=0;i=(i+1)%photos.length;show()};controls.append(prev,next);figure.append(img,caption);if(photos.length>1)figure.append(controls);body.insertBefore(figure,body.children[2]||null);show();
}};