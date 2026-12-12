const CACHE="hiit-timer-v16",VOICE="hiit-voice-v1";
const ASSETS=["./","./index.html","./manifest.json","./icon.svg","./icon-180.png","./icon-192.png","./css/app.css","./js/voice-manifest.js","./js/photo-manifest.js","./js/data.js","./js/figure.js","./js/audio.js","./js/app.js"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&key!==VOICE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||new URL(req.url).origin!==location.origin)return;
  // Voice clips never change: serve from cache first.
  if(req.url.includes("/audio/voice/")){
    event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(VOICE).then(c=>c.put(req,copy));}return res;})));
    return;
  }
  // App files: use the network when online so updates arrive, fall back to the cache offline.
  event.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return res;}).catch(()=>caches.match(req).then(hit=>hit||caches.match("./index.html"))));
});
