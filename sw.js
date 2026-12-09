const V='inkpad-v4';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
// network first (so updates arrive immediately when online), cache as the offline fallback
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); if(u.origin!==location.origin) return;
  e.respondWith(new Promise(res=>{
    const t=setTimeout(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h&&res(h)),2500);
    fetch(e.request,{cache:'no-cache'}).then(r=>{ clearTimeout(t); if(r.ok) caches.open(V).then(c=>c.put(e.request,r.clone())); res(r); })
      .catch(()=>{ clearTimeout(t); caches.match(e.request,{ignoreSearch:true}).then(h=>res(h||Response.error())); });
  }));
});
