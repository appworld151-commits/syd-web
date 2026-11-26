/* NEO look: Home page + accent colour switcher */
const ACC=["#f5e642","#ff3b3b","#7cf5a8","#a78bfa"],HT={
en:{hi:"Welcome to",w1:"Kurdo",w2:"Market.",sub:"Point of sale and shop management",p:"Sell, track stock, customers and expenses from one fast app that keeps working offline.",st:["Products","Customers","Sales"],bench:"What it does",cta:"Got something to sell?",go:"Open the till",open:"Open for business"},
ku:{hi:"بەخێربێیت بۆ",w1:"Kurdo",w2:"Market.",sub:"سیستەمی فرۆشتن و بەڕێوەبردنی بازاڕ",p:"بفرۆشە و کۆگا و کڕیار و خەرجییەکان بەڕێوەببە لە یەک ئەپی خێرا کە بێ ئینتەرنێتیش کار دەکات.",st:["کاڵا","کڕیار","فرۆشتن"],bench:"چی دەکات",cta:"شتێکت هەیە بیفرۆشیت؟",go:"کردنەوەی قاسە",open:"کراوەیە بۆ کار"},
ar:{hi:"مرحباً في",w1:"Kurdo",w2:"Market.",sub:"نقطة بيع وإدارة المتجر",p:"بع وتابع المخزون والزبائن والمصاريف من تطبيق سريع يعمل بدون إنترنت.",st:["المنتجات","الزبائن","المبيعات"],bench:"ماذا يفعل",cta:"عندك شيء للبيع؟",go:"افتح الصندوق",open:"مفتوح للعمل"},
ja:{hi:"ようこそ",w1:"Kurdo",w2:"Market.",sub:"POSと店舗管理",p:"販売・在庫・顧客・経費を、オフラインでも動く高速アプリで。",st:["商品","顧客","販売"],bench:"できること",cta:"売りたいものは？",go:"レジを開く",open:"営業中"}};
const HOME_L={en:"Home",ku:"سەرەکی",ar:"الرئيسية",ja:"ホーム"};
NAV.unshift(["home","🏠"]);
for(const l in TR)TR[l].home=HOME_L[l]||"Home";
const getAcc=()=>{try{return localStorage.getItem("km-accent")||ACC[0]}catch(e){return ACC[0]}};
function paintAcc(){const a=getAcc();document.body.classList.add("neo");document.body.style.setProperty("--a",a)}
function setAcc(c){try{localStorage.setItem("km-accent",c)}catch(e){}paintAcc();render()}
V.home=()=>{
  const h=HT[S.lang]||HT.en,a=getAcc(),n=k=>(D[k]||[]).length,F=["pos","inv","rep"],nm=(S.store||"KURDO MARKET").trim().split(/\s+/),W1=nm[0],W2=nm.slice(1).join(" "),fs=Math.min(24,120/Math.max(W1.length,4));
  document.title=S.store||"KURDO MARKET";
  return `<section class=hero>
  <div class=top><span>🟢 ${h.open}</span><div class=dots role=group aria-label=accent>${ACC.map(c=>`<button class="${c==a?"on":""}" style="background:${c}" aria-label="${c}" onclick="setAcc('${c}')"></button>`).join("")}</div></div>
  <div class=w1 style="font-size:clamp(60px,${fs}vw,300px)">${esc(W1)}</div>
  <div class=mid><div class=who><div class=hi>${h.hi}</div>${W2?`<div class=w2>${esc(W2)}.</div>`:""}<div class=sub><span>${h.sub}</span></div><p dir=auto>${h.p}</p>
  <div class=stats><div><b>${n("products")}</b><small>${h.st[0]}</small></div><div><b>${n("customers")}</b><small>${h.st[1]}</small></div><div><b>${n("sales")}</b><small>${h.st[2]}</small></div></div></div>
  <div class=logo><img src="icons/icon-192.png" alt=""></div></div>
  <div class=bench dir=auto>${F.map(k=>`<div><b>${t("f_"+k)}</b><span>${t("f_"+k+"D")}</span></div>`).join("")}</div>
  <div class=cta><h3>${h.cta.replace(/(\?|؟)/,"<i>$1</i>")}</h3><button class=btn onclick="go('pos')">${h.go}</button></div></section>`};
paintAcc();
