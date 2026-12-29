// Keeps the arcade playable offline. Always tries the newest files first, so updates show
// up right away; falls back to the saved copy when there's no connection.
const C='arcade-v15',FILES=['./','index.html','games/gems.html','games/pineapple.html','games/quilt.html','games/train.html','games/pearls.html','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const same=new URL(req.url).origin===location.origin;
  e.respondWith(caches.open(C).then(async c=>{
    if(!same){const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}
    try{const r=await fetch(req,{cache:'no-cache'});if(r.ok)c.put(req,r.clone());return r}
    catch(err){const hit=await c.match(req,{ignoreSearch:true});if(hit)return hit;throw err}
  }));
});
