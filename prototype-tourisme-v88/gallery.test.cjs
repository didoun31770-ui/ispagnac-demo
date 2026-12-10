const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
function node(tag){return {tag,children:[],hidden:false,append(...n){this.children.push(...n)},insertBefore(n){this.children.push(n)}}}
const context={window:{},document:{createElement:node},Date};
vm.runInNewContext(fs.readFileSync(__dirname+"/gallery.js","utf8"),context);
const mount=context.window.TourismGallery.mount;
let body=node("article");
mount(body,{mediaCandidates:[]},"Test");assert.equal(body.children.length,0);
mount(body,{mediaCandidates:[{url:"https://example.org/route.gpx"}]},"Test");assert.equal(body.children.length,0);
mount(body,{mediaCandidates:[{url:"https://example.org/expired.jpg",rightsPeriods:[{end:"2000-01-01"}]}]},"Test");assert.equal(body.children.length,0);
mount(body,{mediaCandidates:[{url:"https://example.org/a.jpg",credits:["Auteur"]},{url:"https://example.org/b.jpg"}]},"Test");
const figure=body.children[0],img=figure.children[0],caption=figure.children[1];
assert.equal(img.src,"https://example.org/a.jpg");img.onerror();assert.equal(img.src,"https://example.org/b.jpg");img.onload();assert.match(caption.textContent,/DATAtourisme/);
console.log("Gallery regression tests passed");
