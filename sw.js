const C='zentest-6', FB='zentest-fb-10.12.2';
const SDK=['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+n+'.js');
const FILES=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
/* 第一次打開就把 Firebase 程式庫也存起來，之後沒網路也能開 */
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>r.ok?c.put(f,r):0).catch(()=>0)))),caches.open(FB).then(c=>Promise.all(SDK.map(u=>c.match(u).then(h=>h||fetch(u,{mode:'cors'}).then(r=>r.ok?c.put(u,r):0)).catch(()=>0))))]));self.skipWaiting()});
/* 只清自己的舊版快取，不動參考版（zenref-）和 Firebase 程式庫 */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('zentest-')&&k!==C&&k!==FB).map(k=>caches.delete(k)))));self.clients.claim()});
const put=(n,q,r)=>{if(r&&r.ok&&!r.redirected){const cp=r.clone();caches.open(n).then(c=>c.put(q,cp))}return r};
const timeout=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('timeout')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
self.addEventListener('fetch',e=>{const q=e.request; if(q.method!=='GET')return; const u=new URL(q.url);
  if(u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/10.12.2/')){
    e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>put(FB,q,r))));return}
  if(u.origin!==location.origin)return;
  /* 參考版有自己的快取，這裡不管 */
  if(u.pathname.includes('/reference/'))return;
  const key=u.origin+u.pathname;
  const net=fetch(q.url,{cache:'no-cache'}).then(r=>put(C,key,r));
  const back=()=>caches.match(key).then(h=>h||(q.mode==='navigate'?caches.match('index.html'):undefined)).then(h=>h||net);
  /* 網頁本身：網路 3.5 秒沒回就先用存的；圖示等其他檔案：有存的先用，背景再更新，沒存的等 8 秒 */
  if(q.mode!=='navigate'){e.respondWith(caches.match(key).then(h=>h?(e.waitUntil(net.catch(()=>0)),h):timeout(net,8000)).catch(back));return}
  e.respondWith(timeout(net,3500).then(r=>r.ok?r:back().then(h=>h||r)).catch(back));
});
