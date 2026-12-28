const CACHE="bolme-macerasi-v1";
const ASSETS=["./","./index.html","./style.css","./app.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("bolme-macerasi-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(event.request.mode==="navigate"){
      try{let response=await fetch(event.request);if(response.ok)await cache.put(new Request(new URL("./index.html",self.location.href)),response.clone());return response}catch{return (await cache.match("./index.html"))||Response.error()}
    }
    return (await cache.match(event.request))||fetch(event.request);
  })());
});
