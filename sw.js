const CACHE="bolme-macerasi-v5-curriculum";
const ASSETS=["./","./index.html","./style.css?v=31","./app.js?v=31","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./edu.js?v=31","./data/questions.json","./data/countries.json","./data/world.json","./vendor/d3-array.min.js","./vendor/d3-geo.min.js","./vendor/topojson-client.min.js"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.location.href),{cache:"reload"}))))));
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("bolme-macerasi-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
 if(!event.request.url.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);
 if(event.request.mode==="navigate")return (await cache.match("./index.html"))||fetch(event.request);
 return (await cache.match(event.request))||fetch(event.request);
 })());
});
