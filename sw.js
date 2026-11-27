const CACHE='pajaropolis-d2ed59a0';
const FILES=['./','index.html','manifest.webmanifest','pajaro-192.png','pajaro-512.png','pajaro-maskable.png','pajaro-apple.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pajaropolis-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// responde desde la copia guardada y la actualiza cuando hay conexión
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
