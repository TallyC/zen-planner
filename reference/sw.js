const C='zenref-3';
const timeout=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('timeout')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
const FILES=['./','index.html','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('zenref-')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request; if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const net=fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r});
  const back=()=>caches.match(q,{ignoreSearch:true}).then(h=>h||(q.mode==='navigate'?caches.match('index.html'):undefined)).then(h=>h||net);
  e.respondWith((q.mode==='navigate'?timeout(net,3500):net).then(r=>r.ok?r:back().then(h=>h||r)).catch(back))});
