/* Opens the app screen even on a weak connection. Accounts data is never stored here. */
const C='accounts-v38',F=['./','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('accounts-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* photos and files shared to the app wait here only until the app opens, then they are removed */
const share=async q=>{try{const f=await q.formData(),l=f.getAll('files').filter(x=>x&&x.size);await caches.delete('share-in');const c=await caches.open('share-in');for(const[i,x]of l.entries())await c.put('./share-'+i,new Response(x,{headers:{'content-type':x.type||'application/octet-stream','x-name':encodeURIComponent(x.name||'file')}}));const g=k=>String(f.get(k)||'').slice(0,4000);await c.put('./share-info',new Response(JSON.stringify({n:l.length,at:Date.now(),title:g('title'),text:g('text'),url:g('url')})))}catch{}return Response.redirect('./?shared=1',303)};
addEventListener('fetch',e=>{if(e.request.method==='POST'&&new URL(e.request.url).origin===location.origin&&/\/share$/.test(new URL(e.request.url).pathname)){e.respondWith(share(e.request));return}if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
/* Alerts: the push itself is empty; the wording is fetched for this phone only. */
const A='https://script.google.com/macros/s/AKfycbwUyM6x2DtAk-2a-m4nhERCveKKL0DQMm-AZfMXkKR8OWrB6Ru1mJOvSECiaHv2ti7BVw/exec';
/* one more unread message: the app itself sets the exact number when it opens */
const more=async()=>{try{const c=await caches.open('icon-no'),r=await c.match('./icon-no'),n=(r&&+await r.text()||0)+1;await c.put('./icon-no',new Response(String(n)));await navigator.setAppBadge?.(n)}catch{}};
addEventListener('push',e=>e.waitUntil((async()=>{let t='',b='',id='';try{const s=await registration.pushManager.getSubscription(),c=new AbortController();setTimeout(()=>c.abort(),12000);
 const r=await(await fetch(A,{method:'POST',body:JSON.stringify({fn:'alertText',args:[s.endpoint,1]}),signal:c.signal})).json();if(r.ok&&r.v){t=r.v.t||'';b=r.v.b||'';id=r.v.id||''}}catch{} if(/^chat-/.test(id)||/ replied (to you|on your work)$/.test(t))await more();
 (await clients.matchAll({type:'window'})).forEach(c=>c.postMessage({news:1}));
 await registration.showNotification(t||'Accounts desk',{body:b||(t?'Open the app to see it.':'You have an update. Open the app to see it.'),icon:'icon-192.png',badge:'icon-192.png',tag:'a'+Date.now(),data:{id},vibrate:[200,100,200]})})()));
addEventListener('notificationclick',e=>{e.notification.close();const id=e.notification.data?.id||'';e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(x=>x.url.startsWith(registration.scope));if(w){w.postMessage({open:id});return w.focus()}return clients.openWindow('./'+(id?'#w='+id:''))}))});
