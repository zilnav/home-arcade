// Keeps the arcade playable offline: serve the saved copy first, refresh it in the background.
const C='arcade-v2',FILES=['./','index.html','games/gems.html','games/pineapple.html','games/quilt.html','games/train.html','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok&&(r.type==='basic'||r.type==='cors'))c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
