import fs from "node:fs/promises";
import vm from "node:vm";
const SITE="https://gmauvibbl-star.github.io/mostafa-auvi-website";
const source=await fs.readFile("read.html","utf8");
const m=source.match(/const STATIC_CHANDRADWIP = (\{[\s\S]*?\n\});/);
if(!m) throw new Error("STATIC_CHANDRADWIP not found");
const data=vm.runInNewContext("("+m[1]+")");
const slugs=["chandradwip-writing","chandradwip-characters","chandradwip-settlement"];
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const dateOnly=v=>{if(!v)return"";const d=new Date(v);return Number.isNaN(d.getTime())?"":d.toISOString().slice(0,10);};
// Live page design (matches the hand-authored Chandradwip pages) as a template.
const TPL="<!doctype html><html lang=\"bn\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>@@TITLE@@ | Mostafa Auvi</title><meta name=\"description\" content=\"@@DESC@@\"><meta name=\"author\" content=\"Mostafa Auvi\"><meta name=\"robots\" content=\"index,follow,max-image-preview:large\">\n<link rel=\"canonical\" href=\"@@URL@@\">@@EXTRA_META@@\n\n\n\n\n\n\n\n<script>(function(){try{var t=localStorage.getItem('auvi-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();</script>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Tiro+Bangla:ital@0;1&family=Noto+Serif+Bengali:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Hind+Siliguri:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Anek+Bangla:wght@500;600;700&family=Oswald:wght@300;400;500&display=swap\" rel=\"stylesheet\">\n<link rel=\"stylesheet\" href=\"../assets/css/theme-pro.css?v=1.0\">\n\n<link rel=\"stylesheet\" href=\"../assets/css/site-unified.css?v=20261205\">\n</head><body class=\"auvi-unified\">\n<header class=\"auvi-hd\">\n<div class=\"auvi-hd-top\">\n<a class=\"auvi-hd-brand\" href=\"../index.html\"><span class=\"auvi-hd-name\">Mostafa Auvi</span><span class=\"auvi-hd-tag\">কথাসাহিত্যিক ◆ সাহিত্যসমালোচক</span></a>\n<div class=\"auvi-hd-tools\">\n<div class=\"auvi-hd-lang\"><span>ভাষা:</span><a href=\"../index.html\" class=\"on\" lang=\"bn\">বাংলা</a><i>·</i><a href=\"../index-en.html\" lang=\"en\">English</a></div>\n<a class=\"auvi-hd-sub\" href=\"../subscribe.html\">সাবস্ক্রাইব</a>\n<span class=\"theme-toggle-slot\"></span>\n</div></div>\n<nav class=\"auvi-hd-nav\" aria-label=\"প্রধান নেভিগেশন\"><ul>\n<li><a href=\"../index.html\">প্রচ্ছদ</a></li>\n<li><a href=\"../posts.html?lang=bn\">নির্বাচিত লেখা ▾</a><ul class=\"sub\"><li><a href=\"../posts.html?category=kothasahitya&amp;lang=bn\">কথাসাহিত্য</a></li><li><a href=\"../posts.html?category=probandho-sahityasamalochona&amp;lang=bn\">প্রবন্ধ ও সাহিত্যসমালোচনা</a></li><li><a href=\"../posts.html?category=ain-oadalot&amp;lang=bn\">আইন, ভূমি ও আদালত</a></li><li><a href=\"../posts.html?category=bhromonkahini&amp;lang=bn\">ভ্রমণ ও অনুবাদ</a></li><li><a href=\"../posts.html?category=banking-o-orthoniti&amp;lang=bn\">ব্যাংকিং ও অর্থনীতি</a></li></ul></li>\n<li><a href=\"../posts.html?category=chandradwip&amp;lang=bn\" class=\"cur\">চলমান উপন্যাস ▾</a><ul class=\"sub\"><li><a href=\"../posts.html?category=chandradwip&amp;lang=bn\">চন্দ্রদ্বীপ — সব লেখা</a></li><li><a href=\"../posts/chandradwip-writing.html\">চন্দ্রদ্বীপ লেখার অভিজ্ঞতা</a></li><li><a href=\"../posts/chandradwip-characters.html\">চন্দ্রদ্বীপের চরিত্রেরা</a></li><li><a href=\"../posts/chandradwip-settlement.html\">হারিয়ে যাওয়া জনপদ</a></li></ul></li>\n<li><a href=\"../posts.html?category=prokashona-o-pdf&amp;lang=bn\">প্রকাশনা</a></li>\n<li><a href=\"../about.html\">লেখক পরিচিতি</a></li>\n<li><a href=\"../subscribe.html\">সাবস্ক্রাইব</a></li>\n</ul></nav>\n</header>\n<div class=\"page-wrap\">\n<header class=\"site-header\"><a class=\"brand\" href=\"../index.html\"><div class=\"brand-name\">Mostafa Auvi</div><div class=\"brand-tag\">কথাসাহিত্যিক ◆ সাহিত্যসমালোচক</div></a></header>\n<nav class=\"nav\"><div class=\"nav-links\"><a href=\"../index.html\">Home</a><a href=\"../posts.html?category=kothasahitya\">কথাসাহিত্য</a><a href=\"../posts.html?category=probandho-sahityasamalochona\">প্রবন্ধ ও সাহিত্যসমালোচনা</a><a href=\"../posts.html?category=ain-oadalot\">আইন ও আদালত</a><a href=\"../about.html\">লেখক পরিচিতি</a><a href=\"../posts.html\">সব লেখা</a></div><span class=\"search\">⌕</span></nav>\n<div class=\"auvi-reader-layout\"><main class=\"reader-shell\"><div class=\"crumb\">Mostafa Auvi · প্রকাশিত লেখা</div><section class=\"chandradwip-page-banner\" aria-label=\"চন্দ্রদ্বীপ বিষয়ক পৃষ্ঠা\">\n  @@BANNER_IMG@@\n  @@PAGE_NAV@@\n </section><div class=\"reader-grid\">\n<article class=\"article\"><h1 class=\"title\">@@TITLE2@@</h1><div class=\"meta\">মোস্তফা অভি · @@DATE@@</div><div class=\"body\">@@BODY@@</div></article>\n@@SIDEBAR@@\n</div></main></div>\n\n<footer class=\"footer\"><span>Mostafa Auvi · মোস্তফা অভি</span><span><a href=\"../posts.html\">সব লেখা</a> · <a href=\"../about.html\">লেখক পরিচিতি</a></span></footer>\n</div><script src=\"../assets/js/reader-sidebar.js?v=20261201\"></script>\n<script src=\"../assets/js/reader-comments.js?v=20261201-2\"></script>\n<script src=\"../assets/js/theme.js?v=1.0\" defer></script>\n</body></html>";
const BANNER_IMG={"chandradwip-writing": "src=\"../assets/img/chandradwip-banner-writing.jpg\" alt=\"কাল্পনিক চন্দ্রদ্বীপের জল-জঙ্গল ও নৌকা — চন্দ্রদ্বীপ লেখার অভিজ্ঞতা\" loading=\"eager\" decoding=\"async\" width=\"2250\" height=\"1500\"", "chandradwip-characters": "src=\"../assets/img/chandradwip-banner-characters.jpg\" alt=\"কাল্পনিক চন্দ্রদ্বীপ: খালের ধারে কুড়েঘর ও নৌকা — চন্দ্রদ্বীপের চরিত্রেরা\" loading=\"eager\" decoding=\"async\" width=\"2250\" height=\"1500\"", "chandradwip-settlement": "src=\"../assets/img/chandradwip-banner-settlement.jpg\" alt=\"কাল্পনিক চন্দ্রদ্বীপের অরণ্য ও জলপথ — হারিয়ে যাওয়া জনপদ\" loading=\"eager\" decoding=\"async\" width=\"2250\" height=\"1500\""};
const PAGE_NAV={"chandradwip-writing": "<nav class=\"chandradwip-page-nav\" aria-label=\"চন্দ্রদ্বীপের অন্যান্য পৃষ্ঠা\"><a href=\"chandradwip-writing.html\" aria-current=\"page\">লেখার অভিজ্ঞতা</a><a href=\"chandradwip-characters.html\">চন্দ্রদ্বীপের চরিত্রেরা</a><a href=\"chandradwip-settlement.html\">হারিয়ে যাওয়া জনপদ</a></nav>", "chandradwip-characters": "<nav class=\"chandradwip-page-nav\" aria-label=\"চন্দ্রদ্বীপের অন্যান্য পৃষ্ঠা\"><a href=\"chandradwip-writing.html\">লেখার অভিজ্ঞতা</a><a href=\"chandradwip-characters.html\" aria-current=\"page\">চন্দ্রদ্বীপের চরিত্রেরা</a><a href=\"chandradwip-settlement.html\">হারিয়ে যাওয়া জনপদ</a></nav>", "chandradwip-settlement": "<nav class=\"chandradwip-page-nav\" aria-label=\"চন্দ্রদ্বীপের অন্যান্য পৃষ্ঠা\"><a href=\"chandradwip-writing.html\">লেখার অভিজ্ঞতা</a><a href=\"chandradwip-characters.html\">চন্দ্রদ্বীপের চরিত্রেরা</a><a href=\"chandradwip-settlement.html\" aria-current=\"page\">হারিয়ে যাওয়া জনপদ</a></nav>"};
const LIVE_TITLES={"chandradwip-writing": "চন্দ্রদ্বীপ লেখার অভিজ্ঞতা", "chandradwip-characters": "চন্দ্রদ্বীপের মানুষ: নদী, মাটি ও মানুষের স্বপ্ন", "chandradwip-settlement": "জনপদের কথা"}; // preserve the live hand-authored page titles
const NAV_LINKS=[["chandradwip-writing","লেখার অভিজ্ঞতা"],["chandradwip-characters","চন্দ্রদ্বীপের চরিত্রেরা"],["chandradwip-settlement","হারিয়ে যাওয়া জনপদ"]];
const pageNavHtml=(current)=>NAV_LINKS.map(([s,label])=>`<a href="${s}.html"${s===current?' aria-current="page"':''}>${label}</a>`).join("");
const sideHtml=(current)=>{
  const other=["chandradwip-characters","chandradwip-settlement","chandradwip-writing"].filter(s=>s!==current);
  return other.map(s=>{
    const q=data[s];
    const title=esc(q?.title||s);
    const date=esc(dateOnly(q?.published_at));
    return `<a class="side-card" href="./${s}.html"><div class="side-placeholder">গ</div><div><div class="side-cat">চন্দ্রদ্বীপ</div><div class="side-title">${title}</div><div class="side-date">${date}</div></div></a>`;
  }).join("");
};
for(const slug of slugs){
 const p=data[slug]; if(!p?.title||!p?.body||p.body.length<1000) throw new Error("Missing article content: "+slug);
 const title=String(p.title);
 const pageTitle=LIVE_TITLES[slug]||String(p.title);
 const plain=String(p.excerpt||p.body).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
 const desc=plain.slice(0,155);
 const url=`${SITE}/posts/${slug}.html`;
 const date=dateOnly(p.published_at);
 const ogimg=`${SITE}/assets/img/chandradwip-banner-${slug.split("chandradwip-")[1]||"writing"}.jpg`;
 const schema={"@context":"https://schema.org","@type":"Article","headline":pageTitle,"description":desc,"url":url,"mainEntityOfPage":{"@type":"WebPage","@id":url},"author":{"@type":"Person","name":"Mostafa Auvi","alternateName":"মোস্তফা অভি"},"datePublished":date,"inLanguage":"bn","image":ogimg};
 const extraMeta=[
  `<link rel="alternate" hreflang="bn" href="${url}">`,
  `<link rel="alternate" hreflang="x-default" href="${url}">`,
  `<meta property="og:type" content="article">`,
  `<meta property="og:site_name" content="Mostafa Auvi">`,
  `<meta property="og:title" content="${esc(pageTitle)}">`,
  `<meta property="og:description" content="${esc(desc)}">`,
  `<meta property="og:url" content="${url}">`,
  `<meta property="og:locale" content="bn_BD">`,
  `<meta property="og:image" content="${ogimg}">`,
  `<meta property="og:image:alt" content="${esc(pageTitle)}">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<meta name="twitter:title" content="${esc(pageTitle)}">`,
  `<meta name="twitter:description" content="${esc(desc)}">`,
  `<meta name="twitter:image" content="${ogimg}">`,
  `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
 ].join("\n");
 const bodyRewritten=String(p.body).replace(/\bsrc=("|')assets\//g,'src=$1../assets/').replace(/\bhref=("|')assets\//g,'href=$1../assets/');
 const html=TPL
  .replaceAll("@@TITLE@@",esc(pageTitle))
  .replaceAll("@@TITLE2@@",esc(pageTitle))
  .replaceAll("@@DESC@@",esc(desc))
  .replaceAll("@@URL@@",url)
  .replaceAll("@@EXTRA_META@@",extraMeta)
  .replaceAll("@@BANNER_IMG@@",BANNER_IMG[slug])
  .replaceAll("@@PAGE_NAV@@",PAGE_NAV[slug]||pageNavHtml(slug))
  .replaceAll("@@DATE@@",esc(date))
  .replaceAll("@@BODY@@",bodyRewritten)
  .replaceAll("@@SIDEBAR@@",sideHtml(slug));
 await fs.writeFile("posts/"+slug+".html",html,"utf8");
}
console.log("Generated 3 crawlable Chandradwip pages (live design preserved).");
