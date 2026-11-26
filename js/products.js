/* Products: labels, cards, list, catalog picker, edit form, CSV, demo catalog seeding */
const LANGS=["en","ku","ar","ja"];
const CAT_KEYS=Object.keys(TR.en).filter(k=>k.startsWith("cat_")),UNIT_KEYS=Object.keys(TR.en).filter(k=>k.startsWith("u_"));
const low=s=>String(s??"").trim().toLowerCase();
/* Categories and units are stored in English (or as typed) and translated only for display. */
const keyFor=(keys,v)=>keys.find(k=>LANGS.some(l=>low(TR[l][k])===low(v)));
const catLabel=c=>{if(low(c)==="market")return t("cat_market");const k=keyFor(CAT_KEYS,c);return k?t(k):c||""};
const canonCat=v=>{const k=keyFor(CAT_KEYS,v);return k?TR.en[k]:v};
const unitLabel=u=>TR.en["u_"+u]!==undefined?t("u_"+u):u||"";
const canonUnit=v=>{if(TR.en["u_"+v]!==undefined)return v;const k=UNIT_KEYS.find(k=>LANGS.some(l=>TR[l][k]===v));return k?k.slice(2):v};
const hitP=p=>[p.name,p.sku,p.barcode,p.cat,catLabel(p.cat)].join(" ").toLowerCase().includes(q.trim().toLowerCase());

/* ---------- photos ---------- */
const byName=new Map(CATALOG.map(c=>[low(c.name),c]));
function photoOf(p){
  if(p.img&&/^(data:image\/(jpeg|png|webp|gif);|images\/)/.test(p.img))return p.img;
  if(p.noPhoto)return "";
  const c=byName.get(low(p.name)); /* a bundled photo is used only when the name matches exactly */
  return c&&self.KM_PHOTOS[c.sku]||"";
}
const noPh=()=>`<span class=nophoto><span>${t("noPhoto")}</span></span>`;
const thumb=p=>{const s=photoOf(p);return `<span class=ph>${s?`<img class=ph-img src="${esc(s)}" alt="${esc(p.name)}" loading=lazy decoding=async>`:noPh()}</span>`};
document.addEventListener("error",e=>{if(e.target.classList?.contains("ph-img"))e.target.outerHTML=noPh()},true);

/* ---------- cards and list ---------- */
const stockBadge=p=>p.stock<=0?`<small class="stk out">${t("outStock")}</small>`:`<small class="stk ${p.stock<=p.min?"lo":""}" title="${p.stock<=p.min?t("low"):t("stock")}">${t("stock")}: <bdi>${p.stock} ${esc(unitLabel(p.unit))}</bdi></small>`;
const posCard=p=>`<button class=pc ${p.stock<=0?"disabled":""} onclick=addC(${p.id})>${thumb(p)}<b class=pname dir=auto>${esc(p.name)}</b><span class=price>${fmt(p.price)}</span>${stockBadge(p)}</button>`;
const margin=p=>p.price?Math.round((p.price-p.cost)/p.price*100):0;
const actions=p=>`<button onclick=stockIn(${p.id}) title="${t("stockin")}" aria-label="${t("stockin")}">＋</button><button onclick=prodForm(${p.id}) title="${t("edit")}" aria-label="${t("edit")}">✎</button><button onclick=delP(${p.id}) title="${t("del")}" aria-label="${t("del")}">🗑</button>`;
let pcat="";
const usedCats=()=>[...new Set(D.products.map(p=>p.cat).filter(Boolean))].sort((a,b)=>catLabel(a).localeCompare(catLabel(b)));
V.products=()=>{if(pcat&&!D.products.some(p=>p.cat===pcat))pcat="";return head("products",`<button class=btn onclick=prodForm()>+ ${t("add")}</button><button class="btn g" onclick=openPhotoManager()>📷 ${t("photos")}</button><button class="btn g" onclick=expP()>${t("exp")}</button><label class="btn g" style="margin:0">${t("imp")}<input type=file hidden accept=.csv onchange=impP(this)></label>`)+
`<div class=filters>${srch()}<select class=s aria-label="${t("cat")}" onchange="pcat=this.value;$('#list').innerHTML=LS.products()"><option value="">${t("allCats")}</option>${usedCats().map(c=>`<option value="${esc(c)}" ${c===pcat?"selected":""}>${esc(catLabel(c))}</option>`).join("")}</select><div class="seg s">${[["cards","cardsView"],["list","listView"]].map(v=>`<button class="${S.prodView===v[0]?"on":""}" onclick="set('prodView','${v[0]}')">${t(v[1])}</button>`).join("")}</div></div><div id=list>${LS.products()}</div>`};
LS.products=()=>{
  const list=D.products.filter(p=>hitP(p)&&(!pcat||p.cat===pcat));
  if(S.prodView==="list")return tbl([t("name"),t("cat"),t("cost"),t("price"),t("stock"),""],list.map(p=>[`<span class=nm>${thumb(p)}<bdi>${esc(p.name)}</bdi>${p.demo?` <small class=w>${t("demoTag")}</small>`:""}</span>`,esc(catLabel(p.cat)),fmt(p.cost),fmt(p.price)+` <small>(${margin(p)}%)</small>`,`<b class="${p.stock<=0?"r":p.stock<=p.min?"w":""}">${p.stock} ${esc(unitLabel(p.unit))}</b>`,actions(p)]));
  return list.length?`<div class="grid big-grid">${list.map(p=>`<article class="pc pcard">${thumb(p)}<b class=pname dir=auto>${esc(p.name)}</b><small>${esc(catLabel(p.cat))}${p.demo?` · <span class=w>${t("demoTag")}</span>`:""}</small><span class=price>${fmt(p.price)}</span><small>${t("cost")}: ${fmt(p.cost)} (${margin(p)}%)</small>${stockBadge(p)}<div class=acts>${actions(p)}</div></article>`).join("")}</div>`:`<div class=empty>${t("empty")}</div>`;
};

/* ---------- catalog picker ---------- */
let pickQ="",pickCat="",formPhoto={};
const findCatalogProduct=i=>{const c=CATALOG[i];return D.products.find(p=>low(p.name)===low(c.name))||D.products.find(p=>p.sku===c.sku&&!(c.oldName!==c.name&&p.name===c.oldName))};
const prodForm=id=>{if(id){const p=P(id);if(p)productForm(p)}else{pickQ="";pickCat="";openPicker()}};
function openPicker(){
  modal(`<div class=mh><h3>${t("pickTitle")}</h3><button class=x onclick=closeM() aria-label="${t("close")}">✕</button></div><p class=hint>${t("pickHint")}</p><div class=pickbar><input id=pk type=search value="${esc(pickQ)}" placeholder="${t("pickSearch")}" oninput="pickQ=this.value;pickRender()"><button class=btn onclick=customForm()>+ ${t("custom")}</button></div><div class=chips id=pchips></div><div class="grid pickgrid" id=pickgrid></div>`,"wide");
  pickRender();
}
function pickRender(){
  const cats=[...new Set(CATALOG.map(c=>c.catKey))],needle=low(pickQ);
  $("#pchips").innerHTML=["",...cats].map(k=>`<button class="${k===pickCat?"on":""}" onclick="pickCat='${k}';pickRender()">${k?t("cat_"+k):t("allCats")}</button>`).join("");
  $("#pickgrid").innerHTML=CATALOG.map((c,i)=>{
    if(pickCat&&c.catKey!==pickCat)return "";
    if(needle&&!low([c.name,c.oldName,c.sku,...LANGS.map(l=>TR[l]["cat_"+c.catKey])].join(" ")).includes(needle))return "";
    const p=findCatalogProduct(i);
    return `<button class=pc onclick=pickItem(${i})>${thumb(p||{name:c.name})}<b class=pname dir=auto>${esc(c.name)}</b><small>${t("cat_"+c.catKey)}</small><span class=price>${fmt(p?p.price:c.price)}</span>${p?`<small class=have>✓ ${t("inList")}</small>`:""}</button>`;
  }).join("")||`<div class=empty>${t("noMatch")}</div>`;
}
const freeSku=s=>{let v=s,n=2;while(D.products.some(p=>p.sku===v))v=s+"-"+n++;return v};
const catalogModel=i=>{const c=CATALOG[i];return{name:c.name,sku:freeSku(c.sku),barcode:D.products.some(p=>p.barcode===c.barcode)?"":c.barcode,cat:TR.en["cat_"+c.catKey],cost:c.cost,price:c.price,stock:0,min:S.low,unit:c.unit}};
function pickItem(i){const p=findCatalogProduct(i);productForm(p||catalogModel(i),{fromPick:true,existing:p?i:null})}
const customForm=()=>productForm({unit:"pcs",min:S.low},{fromPick:true});

/* ---------- add / edit form ---------- */
function productForm(p,o={}){
  formPhoto={img:p.img||"",noPhoto:p.noPhoto||0,imgSrc:p.imgSrc||null};
  const num=(id,key,v)=>`<label>${t(key)}<input id=f_${id} type=number step=any min=0 inputmode=decimal value="${esc(v??"")}"></label>`;
  const txt=(id,key,v,extra="")=>`<label>${t(key)}<input id=f_${id} value="${esc(v??"")}" ${extra}></label>`;
  modal(`<div class=mh><h3>${t(p.id?"editProduct":"addProduct")}</h3><button class=x onclick=closeM() aria-label="${t("close")}">✕</button></div>
${o.existing!=null?`<div class=note><span>${t("editingExisting")}</span><button class="btn g" onclick="productForm(catalogModel(${o.existing}),{fromPick:true})">${t("addSeparate")}</button></div>`:""}
<div class=pform><div class=photobox><div id=fprev></div><label class="btn g">📷 ${t("uploadPhoto")}<input type=file hidden accept="image/jpeg,image/png,image/webp" capture="environment" onchange=uploadProdPhoto(this)></label><button class="btn g" onclick=findForForm()>🔎 ${t("findOnline")}</button><button class="btn g" id=frm onclick=removeProdPhoto()>${t("removePhoto")}</button><small id=fsrc></small></div>
<div class=fields><div class=full>${txt("name","name",p.name,'dir=auto oninput=renderPrev()')}</div>${num("price","retail",p.price)}${num("cost","buy",p.cost)}${num("stock","stock",p.stock)}${num("min","min",p.min??S.low)}${txt("cat","cat",catLabel(p.cat),"list=catlist")}${txt("unit","unit",unitLabel(p.unit||"pcs"),"list=unitlist")}${txt("sku","sku",p.sku,"dir=ltr")}${txt("barcode","barcode",p.barcode,"dir=ltr inputmode=numeric")}</div></div>
<datalist id=catlist>${[...new Set([...CAT_KEYS.filter(k=>!["cat_market","cat_demo"].includes(k)).map(k=>t(k)),...usedCats().map(catLabel)])].map(c=>`<option value="${esc(c)}">`).join("")}</datalist><datalist id=unitlist>${UNIT_KEYS.map(k=>`<option value="${esc(t(k))}">`).join("")}</datalist>
<div class="row formacts"><button class=btn onclick="saveProd(${p.id||0})">${t("save")}</button><button class="btn g" onclick=closeM()>${t("cancel")}</button>${o.fromPick?`<button class="btn g" onclick=openPicker()>${t("backPick")}</button>`:""}</div>`,"wide");
  renderPrev();
}
function renderPrev(){
  if(!$("#fprev"))return;
  const m={...formPhoto,name:val("name")};
  $("#fprev").innerHTML=thumb(m);$("#frm").hidden=!photoOf(m);
  $("#fsrc").innerHTML=formPhoto.img&&formPhoto.imgSrc?`${t("photoFrom")}: <a href="${esc(safeUrl(formPhoto.imgSrc.page))}" target=_blank rel=noopener>${esc(formPhoto.imgSrc.name)}</a> · CC BY-SA`:"";
}
const safeUrl=u=>/^https:\/\//.test(u||"")?u:"#";
function removeProdPhoto(){formPhoto={img:"",noPhoto:1,imgSrc:null};renderPrev()}
async function uploadProdPhoto(i){const f=i.files[0];i.value="";if(!f)return;try{formPhoto={img:await productPhoto(f),noPhoto:0,imgSrc:null};renderPrev()}catch(e){toast(t("badImage"))}}
const findForForm=()=>openFinder({name:val("name"),barcode:val("barcode"),cat:canonCat(val("cat")),onPick:(img,src)=>{formPhoto={img,noPhoto:0,imgSrc:src};renderPrev()}});

async function saveProd(id){
  const old=P(id)||{},name=val("name"),sku=val("sku"),barcode=val("barcode");
  if(!name)return toast(t("needName"));
  if(val("price")==="")return toast(t("needPrice"));
  const n={cost:+val("cost")||0,price:+val("price"),stock:+val("stock")||0,min:+val("min")||0};
  if(Object.values(n).some(x=>!(x>=0))||["cost","price","stock","min"].some(k=>$("#f_"+k).validity.badInput))return toast(t("badNumber"));
  const taken=(k,v)=>v&&v!==(old[k]||"")&&D.products.some(p=>p.id!==old.id&&p[k]===v);
  if(taken("sku",sku))return toast(t("skuUsed"));
  if(taken("barcode",barcode))return toast(t("barcodeUsed"));
  const o={...old,name,sku,barcode,cat:canonCat(val("cat")),...n,unit:canonUnit(val("unit"))||"pcs",img:formPhoto.img,noPhoto:formPhoto.noPhoto,imgSrc:formPhoto.imgSrc,created:old.created||Date.now()};
  delete o.pic;if(id)o.id=id;
  try{await put("products",o)}catch(e){return toast(t("saveError"))}
  await load();closeM();render();toast(t("done"));
}
async function delP(id){if(!confirm(t("sure")))return;await rm("products",id);await load();cleanCart();render()}
async function stockIn(id){const n=+prompt(t("stockin"));if(!(n>0))return;const p=P(id);p.stock+=n;await put("products",p);await put("moves",{pid:id,q:n,type:"in",date:Date.now()});await load();render()}

/* ---------- CSV ---------- */
function expP(){dl("products.csv",["name,sku,barcode,cat,cost,price,stock,min,unit",...D.products.map(p=>[p.name,p.sku,p.barcode,p.cat,p.cost,p.price,p.stock,p.min,p.unit].map(x=>String(x??"").replace(/[,\r\n"]/g," ")).join(","))].join("\n"),"text/csv")}
/* Handles quoted fields, so files re-saved by spreadsheet apps import correctly. */
function parseCSV(s){const rows=[[""]];let inQ=false;for(let i=0;i<s.length;i++){const ch=s[i],r=rows[rows.length-1];
  if(inQ){if(ch==='"'){if(s[i+1]==='"'){r[r.length-1]+='"';i++}else inQ=false}else r[r.length-1]+=ch}
  else if(ch==='"'&&r[r.length-1]==="")inQ=true;else if(ch===",")r.push("");else if(ch==="\n")rows.push([""]);else if(ch!=="\r")r[r.length-1]+=ch}return rows}
async function impP(i){const f=i.files[0];if(!f)return;const r=parseCSV((await f.text()).replace(/^﻿/,"")).slice(1);let n=0;for(const row of r){const c=row.map(x=>x.trim());if(!c[0]||c[5]===undefined||isNaN(+c[5]))continue;await put("products",{name:c[0],sku:c[1]||"",barcode:c[2]||"",cat:canonCat(c[3]||""),cost:+c[4]||0,price:+c[5],stock:+c[6]||0,min:+c[7]||S.low,unit:c[8]||"pcs",created:Date.now()});n++}i.value="";await load();render();toast(n+" ✓")}

/* ---------- demo catalog ---------- */
const catalogRecord=(c,extra)=>({name:c.name,sku:c.sku,barcode:c.barcode,cat:TR.en["cat_"+c.catKey],price:c.price,cost:c.cost,stock:c.stock,min:5,unit:c.unit,created:Date.now(),catalog:1,...extra});
function missingCatalog(products){const names=new Set(products.map(p=>low(p.name))),skus=new Set(products.map(p=>p.sku));return CATALOG.filter(c=>!names.has(low(c.name))&&!names.has(low(c.oldName))&&!skus.has(c.sku))}
async function addMissingCatalog(extra){for(const c of missingCatalog(D.products))await put("products",catalogRecord(c,extra))}
/* First run only. The check, the inserts and the "done" marker share one transaction,
   so reloading or opening two tabs can never create the products twice. */
async function seedCatalogOnOpen(){
  await new Promise((res,rej)=>{
    const tx=db.transaction(["products","settings"],"readwrite"),ps=tx.objectStore("products"),ss=tx.objectStore("settings"),m=ss.get("catalogSeeded");
    m.onsuccess=()=>{if(m.result?.v)return;const all=ps.getAll();all.onsuccess=()=>{missingCatalog(all.result).forEach(c=>ps.add(catalogRecord(c)));ss.put({k:"catalogSeeded",v:true})}};
    tx.oncomplete=res;tx.onabort=()=>rej(tx.error);
  });
  await load();
}
/* Remove the drawn pictures made by the earlier version. Nothing else the user entered is changed. */
async function migrate(){
  let n=0;
  for(const p of D.products){
    let changed=false;
    if(typeof p.img==="string"&&p.img.startsWith("data:image/svg+xml")){let s="";try{s=decodeURIComponent(p.img)}catch(e){}if(s.includes('viewBox="0 0 100 130"')){p.img="";changed=true}}
    if(p.pic!==undefined){delete p.pic;changed=true}
    const c=p.catalog&&p.cat==="Market"&&CATALOG.find(c=>c.sku===p.sku);
    if(c){p.cat=TR.en["cat_"+c.catKey];changed=true}
    if(changed){await put("products",p);n++}
  }
  if(n)await load();
}
/* Optional, user-initiated: bring never-touched demo items from the old generic names to brand names. */
function upgradable(){
  const used=new Set([...D.sales.flatMap(s=>s.items.map(i=>i.id)),...D.moves.map(m=>m.pid)]);
  return D.products.map(p=>[p,p.catalog&&CATALOG.find(c=>c.sku===p.sku)]).filter(([p,c])=>c&&c.oldName!==c.name&&p.name===c.oldName&&p.unit===c.oldUnit&&p.price===c.price&&p.cost===c.cost&&p.stock===25&&p.barcode===c.barcode&&!p.img&&!used.has(p.id));
}
async function upgradeDemo(){if(!confirm(t("sure")))return;const list=upgradable();for(const [p,c] of list)await put("products",{...p,name:c.name,unit:c.unit,cat:TR.en["cat_"+c.catKey]});await load();cleanCart();render();toast(tf("updatedN",{n:list.length}))}
