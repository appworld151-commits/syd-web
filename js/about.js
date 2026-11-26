/* About page */

V.about=()=>`${head("about")}<section class=about>
<div class=about-hero>${validLogo()?`<img src="${validLogo()}" alt="" width=88 height=88 style="object-fit:contain">`:`<img src="icons/icon-192.png" alt="" width=88 height=88>`}<h1 dir=ltr>${esc(S.store||"KURDO MARKET")}</h1><p class=about-tag>${t("aboutTag")}</p>
<div class=about-dev><span><small>${t("developer")}</small><b>Sahand</b></span></div></div><div class="about-quote"><p>${t("aboutQuote")}</p><strong>${t("aboutQuoteTag")}</strong></div>
<div class="card about-text"><p>${t("aboutDesc").replaceAll("KURDO MARKET",esc(S.store||"KURDO MARKET"))}</p></div>
<div class=about-features>${[["🛒","pos"],["📦","inv"],["🧾","sales"],["👥","cust"],["📈","rep"],["📴","off"]].map(f=>`<div class="card about-feature"><span aria-hidden=true>${f[0]}</span><div><b>${t("f_"+f[1])}</b><p>${t("f_"+f[1]+"D")}</p></div></div>`).join("")}</div>
<p class=about-credit>${t("credit")}</p></section>`;
