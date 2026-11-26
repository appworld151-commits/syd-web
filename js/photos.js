/* Real product photos: resize and store locally, bulk import, and optional online lookup.
   Every online result is chosen by the user, so a photo is never matched to a product by guesswork. */
async function loadImage(blob){const url=URL.createObjectURL(blob);try{const im=new Image();im.src=url;await im.decode();return im}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}}
/* 600 x 600 white square, whole photo visible, never stretched */
async function productPhoto(file){
  if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type))throw new Error("type");
  const im=await loadImage(file),c=document.createElement("canvas"),S0=600;c.width=c.height=S0;
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,S0,S0);g.imageSmoothingQuality="high";
  const k=Math.min(S0*.94/im.naturalWidth,S0*.94/im.naturalHeight,2),w=im.naturalWidth*k,h=im.naturalHeight*k;
  g.drawImage(im,(S0-w)/2,(S0-h)/2,w,h);return c.toDataURL("image/jpeg",.86);
}
async function savePhoto(id,img,src){const p=P(id);if(!p)return;await put("products",{...p,img,noPhoto:0,imgSrc:src||null});await load();render()}

/* ---------- photo manager ---------- */
const missingPhotos=()=>D.products.filter(p=>!photoOf(p));
function openPhotoManager(){modal(`<div class=mh><h3>${t("photos")}</h3><button class=x onclick=closeM() aria-label="${t("close")}">✕</button></div><div id=pm></div>`,"wide");renderPM()}
function renderPM(report=""){
  if(!$("#pm"))return;
  const miss=missingPhotos(),total=D.products.length,have=total-miss.length;
  $("#pm").innerHTML=`<p class=hint>${t("photoHelp")}</p><p><b>${tf("photoCount",{a:have,b:total})}</b></p><div class=meter><i style="width:${total?have/total*100:0}%"></i></div>
<div class=pickbar><label class=btn>${t("importMany")}<input type=file multiple hidden accept="image/jpeg,image/png,image/webp" onchange=bulkImport(this)></label>${miss.length?`<button class="btn g" onclick=downloadMissing()>${t("missingList")}</button>`:""}</div><p class=hint>${t("importHint")}</p>${report}
<div class=pmlist>${miss.map(p=>`<div class=pmrow><div><b dir=auto>${esc(p.name)}</b><small dir=ltr>${esc(p.sku)}</small></div><button class="btn g" onclick=pmFind(${p.id})>🔎 ${t("findOnline")}</button><label class="btn g">📷 ${t("uploadPhoto")}<input type=file hidden accept="image/jpeg,image/png,image/webp" onchange=pmUpload(${p.id},this)></label></div>`).join("")||`<div class=empty>${t("allHavePhotos")}</div>`}</div>`;
}
const keepScroll=fn=>{const c=$("#md .card"),y=c?c.scrollTop:0;fn();if(c)c.scrollTop=y};
const pmFind=id=>{const p=P(id);openFinder({name:p.name,barcode:p.barcode,cat:p.cat,onPick:async(img,src)=>{await savePhoto(id,img,src);keepScroll(renderPM);toast(t("done"))}})};
async function pmUpload(id,i){const f=i.files[0];if(!f)return;try{await savePhoto(id,await productPhoto(f));keepScroll(renderPM);toast(t("done"))}catch(e){toast(t("badImage"))}}
const norm=s=>String(s??"").normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/ı/g,"i").replace(/[^\p{L}\p{N}]/gu,"");
async function bulkImport(i){
  const files=[...i.files],bad=[];let n=0;
  for(const f of files){
    const key=norm(f.name.replace(/\.[^.]+$/,""));
    const p=key&&(D.products.find(p=>norm(p.sku)===key)||D.products.find(p=>norm(p.barcode)===key)||D.products.find(p=>norm(p.name)===key));
    if(!p){bad.push(f.name);continue}
    try{await savePhoto(p.id,await productPhoto(f));n++}catch(e){bad.push(f.name)}
  }
  toast(tf("imported",{n}));
  renderPM(bad.length?`<div class=note><span>${t("unmatched")} <bdi>${bad.map(esc).join(", ")}</bdi></span></div>`:"");
}
function downloadMissing(){dl("missing-photos.csv",["sku,name,category,barcode",...missingPhotos().map(p=>[p.sku,p.name,p.cat,p.barcode].map(x=>`"${String(x??"").replace(/"/g,'""')}"`).join(","))].join("\n"),"text/csv")}

/* ---------- online lookup (Open Food Facts family, CC BY-SA photos) ---------- */
const DBS={food:["Open Food Facts","https://world.openfoodfacts.org","dbFood"],care:["Open Beauty Facts","https://world.openbeautyfacts.org","dbCare"],other:["Open Products Facts","https://world.openproductsfacts.org","dbOther"]};
let finder=null;
const dbFor=cat=>{const k=keyFor(CAT_KEYS,cat);return k==="cat_care"?"care":["cat_cleaning","cat_household","cat_stationery"].includes(k)?"other":"food"};
/* sizes such as "1.5L" narrow a text search too much, so they are left out of the first query */
const searchWords=n=>String(n).replace(/\b\d+([.,]\d+)?\s?(ml|cl|l|kg|g|w|cm|rolls?|pack)\b/gi," ").replace(/\s+/g," ").trim()||n;
function openFinder(target){
  finder={...target,results:[],run:0};
  $("#md2").innerHTML=`<div class="ov top"><div class="card wide" role=dialog aria-modal=true><div class=mh><h3>${t("onlineTitle")}</h3><button class=x onclick=closeFinder() aria-label="${t("close")}">✕</button></div><p><b dir=auto>${esc(target.name)}</b></p><p class=hint>${t("onlineHint")}</p>
<div class=pickbar><input id=oq type=search dir=auto aria-label="${t("search")}" value="${esc(searchWords(target.name))}" onkeydown="if(event.key==='Enter')finderSearch()"><select id=odb aria-label="${t("database")}">${Object.entries(DBS).map(([k,v])=>`<option value=${k} ${k===dbFor(target.cat)?"selected":""}>${t(v[2])}</option>`).join("")}</select><button class=btn id=ogo onclick=finderSearch()>${t("search")}</button></div>
<div id=ost class=hint aria-live=polite>${navigator.onLine?t("onlineLimit"):t("offlineNow")}</div><div class="grid pickgrid" id=ores></div></div></div>`;
}
const closeFinder=()=>{finder=null;$("#md2").innerHTML=""};
async function getJSON(url){const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);try{const r=await fetch(url,{signal:c.signal});if(r.status===404)return{};if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(timer)}}
async function finderSearch(){
  if(!finder)return;
  if(!navigator.onLine)return $("#ost").textContent=t("offlineNow");
  const f=finder,run=++f.run,[source,base]=DBS[$("#odb").value],words=$("#oq").value.trim(),fields="code,product_name,brands,quantity,image_front_url";
  const code=String(f.barcode||"").trim(),real=/^\d{8,14}$/.test(code)&&!code.startsWith("9900");
  $("#ost").textContent=t("searching");$("#ores").innerHTML="";$("#ogo").disabled=true;
  const found=[];let failed=false;
  if(real)try{const j=await getJSON(`${base}/api/v2/product/${code}.json?fields=${fields}`);if(j.product?.image_front_url)found.push({...j.product,code})}catch(e){failed=true}
  if(words)try{const j=await getJSON(`${base}/cgi/search.pl?search_terms=${encodeURIComponent(words)}&search_simple=1&action=process&json=1&page_size=24&fields=${fields}`);(j.products||[]).forEach(p=>{if(p.image_front_url&&!found.some(x=>x.code===p.code))found.push(p)})}catch(e){failed=true}
  if(finder!==f||run!==f.run)return;
  $("#ogo").disabled=false;
  f.results=found.filter(p=>/^https:\/\//.test(p.image_front_url)).map(p=>({...p,source,page:`${base}/product/${encodeURIComponent(p.code)}`}));
  $("#ost").textContent=f.results.length?source+" · CC BY-SA":failed?t("netError"):t("noResults");
  $("#ores").innerHTML=f.results.map((p,i)=>`<button class=pc onclick=finderPick(${i})><span class=ph><img class=ph-img src="${esc(p.image_front_url)}" alt="" loading=lazy></span><b class=pname dir=auto>${esc(p.product_name||"—")}</b><small dir=auto>${esc([p.brands,p.quantity].filter(Boolean).join(" · "))}</small><small dir=ltr>${esc(p.code)}</small></button>`).join("");
}
async function finderPick(i){
  const f=finder,p=f?.results[i];if(!p)return;
  $("#ost").textContent=t("searching");
  try{
    const r=await fetch(p.image_front_url);if(!r.ok)throw new Error(r.status);
    const img=await productPhoto(await r.blob());
    if(finder!==f)return;
    closeFinder();await f.onPick(img,{name:p.source,page:p.page});
  }catch(e){if(finder===f)$("#ost").textContent=t("netError")}
}
