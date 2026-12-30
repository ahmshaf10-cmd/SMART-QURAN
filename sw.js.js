const C='quran-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(/everyayah|mp3quran/.test(q.url))return;
 const fixed=new URL(q.url).hostname==='raw.githubusercontent.com'||q.url.includes('cdn.jsdelivr.net')||q.url.includes('fawazahmed0');
 const net=()=>fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r});
 e.respondWith(fixed?caches.match(q).then(h=>h||net()):net().catch(()=>caches.match(q)))});
