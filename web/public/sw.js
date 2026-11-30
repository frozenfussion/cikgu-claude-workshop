// Cache only the public application shell. Never cache API/session responses or photos.
const CACHE='cikgu-shell-v1';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE),response=await fetch('/');await cache.put('/',response.clone());
 const html=await response.text(),assets=[...html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)].map(m=>m[1]);
 await cache.addAll([...new Set(['/logo-mark.png',...assets])]);await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 event.respondWith(fetch(event.request).then(async response=>{if(response.ok){const cache=await caches.open(CACHE);await cache.put(event.request,response.clone());}return response;}).catch(async()=>{const cached=await caches.match(event.request);if(cached)return cached;if(event.request.mode==='navigate')return caches.match('/');return Response.error();}));
});
