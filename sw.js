/* KURDO MARKET service worker. Raise VERSION whenever any project file changes. */
importScripts("js/photo-manifest.js");
const VERSION="kurdo-market-v2.2.0-"+(self.KM_PHOTO_VERSION||"0");
const CORE=["./","index.html","manifest.json","css/app.css","css/upgrade.css","css/neo.css",
"js/i18n.js","js/catalog.js","js/photo-manifest.js","js/app.js","js/products.js","js/photos.js","js/appearance.js","js/about.js","js/insights.js","js/neo.js","js/visual-effects.js","js/start.js","css/visual-effects.css",
"icons/icon-192.png","icons/icon-512.png"];
/* nice to have: a missing file here must not stop the app from installing */
const OPTIONAL=["Speda-Bold.ttf",...Object.values(self.KM_PHOTOS||{})];
const fresh=u=>new Request(u,{cache:"reload"});
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  await c.addAll(CORE.map(fresh));
  await Promise.all(OPTIONAL.map(u=>c.add(fresh(u)).catch(()=>{})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  /* only this app's old caches: other sites on the same GitHub Pages domain are left alone */
  for(const k of await caches.keys())if(k.startsWith("kurdo")&&k!==VERSION)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  /* online photo search is never intercepted */
  if(r.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION),hit=await c.match(r,{ignoreSearch:true});
    if(hit)return hit;
    try{const res=await fetch(r);if(res.status===200)e.waitUntil(c.put(r,res.clone()));return res}
    catch(err){if(r.mode==="navigate"){const page=await c.match("index.html");if(page)return page}throw err}
  })());
});
