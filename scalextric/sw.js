importScripts('./assets.js')
const prefix='atelier-slot-'+self.registration.scope+'-',cache=prefix+VERSION
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(FILES))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cache).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request))))
})
