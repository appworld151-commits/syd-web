/* Start the app */
(async()=>{
  try{
    await open();await load();await migrate();await seedCatalogOnOpen();view="home";q="";apply();render();if(S.pin)lock();
    /* ask the browser not to evict shop data and photos when space runs low */
    navigator.storage?.persist?.().catch(()=>{});
    if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(e=>console.warn("Service worker:",e));
  }catch(e){console.error(e);$("#app").innerHTML="<p style=padding:20px>"+esc(t("dbError"))+": "+esc(e&&e.message||e)+"</p>"}
})();
