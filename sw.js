const CACHE='urna-educativa-shell-v6';
const SHELL=[
  './mobile-v4.html',
  './offline-app.js',
  './session-guard.js',
  './manifest.webmanifest',
  './admin-v4.html',
  './admin-v5.html',
  './boletim.html'
];

self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE)
    .then(c=>c.addAll(SHELL))
    .then(()=>self.skipWaiting())
));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin) return;

  const isCore=/\/(mobile-v4\.html|offline-app\.js|session-guard\.js)$/.test(u.pathname);

  if(isCore){
    e.respondWith(
      fetch(e.request,{cache:'no-store'})
        .then(r=>{
          if(r&&r.ok){
            const clone=r.clone();
            caches.open(CACHE).then(c=>c.put(e.request,clone));
          }
          return r;
        })
        .catch(()=>caches.match(e.request,{ignoreSearch:true}))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(cached=>cached||
      fetch(e.request).then(r=>{
        if(r&&r.ok){
          const clone=r.clone();
          caches.open(CACHE).then(c=>c.put(e.request,clone));
        }
        return r;
      }).catch(()=>{
        if(e.request.mode==='navigate') return caches.match('./mobile-v4.html');
        return Response.error();
      })
    )
  );
});
