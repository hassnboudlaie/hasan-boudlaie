// Canonical static shell. Run from repository root.
import fs from 'node:fs';
function sync(p,c){
 const prefix=p==="hub/index.html"?"../":"",current=prefix?"hub/":p;
 const sp=(fa,en)=>`<span data-fa="${fa}" data-en="${en.replaceAll("&","&amp;")}">${fa}</span>`;
 const link=([href,fa,en])=>`<a href="${prefix&&href==="hub/"?"./":prefix+href}"${href===current?' aria-current="page"':''}>${sp(fa,en)}</a>`;
 const primary=[["index.html","خانه","Home"],["management-tools/","ابزارهای مدیریت","Management tools"],["advisory.html","خدمات تخصصی","Advisory"],["hub/","فضای کار","HB Hub"]];
 const secondary=[["about.html","درباره من","About"],["cases.html","نمونه‌کارها","Case studies"],["research.html","پژوهش‌ها و آثار","Research & publications"],["gallery.html","گالری","Gallery"]];
 const header=`<header class="topbar hb-shell-header"><div class="container nav-wrap"><a class="brand" href="${prefix}index.html" aria-label="HB · خانه"><img class="brand-mark hb-brand-portrait" src="${prefix}assets/hb-profile-portrait.jpg" width="44" height="44" alt=""><span class="brand-info"><strong>${sp("دکتر حسن بودلایی","Dr. Hasan Boudlaie")}</strong><small>MANAGEMENT · LEADERSHIP</small></span></a><nav class="topnav" id="topnav" aria-label="ناوبری اصلی">${primary.map(link).join("")}<details class="hb-more"><summary>${sp("بیشتر","More")}</summary><div class="hb-more-menu">${secondary.map(link).join("")}</div></details>${link(["contact.html","ارتباط","Contact"])}</nav><div class="header-actions"><div class="lang-toggle" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="false">EN</button><button type="button" data-lang="fa" aria-pressed="true">FA</button></div><button class="menu-toggle" type="button" aria-label="بازکردن منو" aria-expanded="false" aria-controls="topnav"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div></div></header>`;
 const footer=`<footer class="footer hb-shell-footer"><div class="container hb-shell-footer-inner"><div><strong>${sp("مدیریت، رهبری و توسعه سازمانی","Management, leadership and organization")}</strong><p>© <span data-year>2026</span> HB</p></div><a href="${prefix}contact.html">${sp("راه‌های ارتباط","Contact")} ←</a></div></footer>`;
 const pattern=/<header class="topbar(?: [^"]*)?">[\s\S]*?<\/header>/;
 if(!pattern.test(c))throw Error("Missing header "+p);
 c=c.replace(pattern,header).replace(/<footer class="footer(?: [^"]*)?">[\s\S]*?<\/footer>/,footer);
 if(!c.includes("hb-shell.css?"))c=c.replace("</head>",`<link rel="stylesheet" href="${prefix}hb-shell.css?v=1"></head>`);
 return c.replaceAll("experience.js?v=2.0","experience.js?v=2.1");
}
for(const p of ["index.html","about.html","research.html","advisory.html","contact.html","cases.html","gallery.html","hub/index.html"])fs.writeFileSync(p,sync(p,fs.readFileSync(p,'utf8')));
