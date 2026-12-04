import fs from "node:fs/promises";
import vm from "node:vm";
const SITE="https://gmauvibbl-star.github.io/mostafa-auvi-website";
const source=await fs.readFile("read.html","utf8");
const m=source.match(/const STATIC_CHANDRADWIP = (\{[\s\S]*?\n\});/);
const me=source.match(/const STATIC_CHANDRADWIP_EN = (\{[\s\S]*?\n\});/);
if(!m) throw new Error("STATIC_CHANDRADWIP not found");
if(!me) throw new Error("STATIC_CHANDRADWIP_EN not found");
const data=vm.runInNewContext("("+m[1]+")");
const dataEn=vm.runInNewContext("("+me[1]+")");
const slugs=["chandradwip-writing","chandradwip-characters","chandradwip-settlement"];
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const SIDE=[
 ["chandradwip-writing","চন্দ্রদ্বীপ লেখার অভিজ্ঞতা"],
 ["chandradwip-characters","চন্দ্রদ্বীপের মানুষ: নদী, মাটি ও মানুষের স্বপ্ন"],
 ["chandradwip-settlement","জনপদের কথা"],
 ["murakami-samsa-in-love-kafka-metamorphosis","মুরাকামি, সামসা ও প্রেম"],
 ["one-hundred-years-of-solitude-review","একশ বছর একাকীত্বের পাঠ"],
 ["abdullah-upannyas-akter-juger-atmojagoron","আবদুল্লাহ: একটি যুগের আত্মজাগরণ"],
 ["moshari-prashanta-mridha","মশারি"],
 ["ai-in-world-literature-authorship-ownership-and-literatures-new-crisis","বিশ্বসাহিত্যে এআই, লেখকত্ব ও মালিকানা"]
];
const CSS=String.raw`
html,body{margin:0;background:#7f875f;color:#222;font-family:'Noto Serif Bengali','Noto Serif',serif}
*{box-sizing:border-box}a{color:inherit}.page-wrap{max-width:1200px;margin:0 auto;background:#fff;min-height:100vh;box-shadow:0 0 0 1px rgba(0,0,0,.06)}
.site-header{padding:20px 28px 14px;text-align:center;background:#fff}.brand{display:inline-block;text-decoration:none}
.brand-name{font-family:'Noto Serif Bengali',serif;font-size:58px;line-height:1;font-weight:800;color:#a91920;letter-spacing:-.035em}.brand-tag{margin-top:5px;font-size:11px;color:#777}
.nav{height:42px;background:#98938d;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 10px}.nav-links{display:flex;height:100%;gap:0}.nav-links a{padding:11px 12px;text-decoration:none;font-size:13px;font-weight:600;white-space:nowrap}.nav-links a:hover{background:#858078}.search{font-size:20px;padding:0 8px}
.reader-shell{background:#f3f1e9;padding:0 0 35px}.crumb{padding:6px 18px;color:#999;font-size:10px}.reader-grid{max-width:1140px;margin:auto;display:grid;grid-template-columns:minmax(0,810px) 300px;gap:28px;align-items:start;padding:0 12px}
.article{background:#fff;padding:18px 34px 52px}.title{text-align:center;font-size:29px;line-height:1.45;font-weight:700;margin:0 0 8px;color:#171717}.meta{text-align:center;color:#888;font-size:10px;padding-bottom:8px;border-bottom:1px solid #dedbd4}
.cover{display:block;max-width:68%;max-height:430px;margin:22px auto 30px}.body{max-width:760px;margin:auto;font-size:17px;line-height:1.92;color:#27231f;text-align:justify;text-justify:inter-word;hyphens:none}.body p{margin:0 0 1.15em;text-align:justify}.body img{max-width:100%;height:auto}.body h2,.body h3{font-size:20px;border-bottom:1px solid #ddd;padding-bottom:5px}
.sidebar{padding:0 10px;background:#f3f1e9}.side-head{font-size:15px;font-weight:700;border-bottom:2px solid #b51d25;padding:0 0 6px;margin-bottom:10px}.side-head span{background:#eee9df;padding:2px 8px;border-left:3px solid #b51d25}
.side-list{display:flex;flex-direction:column;gap:8px}.side-card{display:grid;grid-template-columns:72px minmax(0,1fr);gap:9px;padding:7px;background:#fff;border:1px solid #dcd7cf;border-radius:4px;text-decoration:none}.side-card img,.side-placeholder{width:72px;height:58px;object-fit:cover;background:#eee}.side-cat{font-size:9px;color:#b51d25}.side-title{font-size:11.5px;line-height:1.45;font-weight:700}.side-date{font-size:9px;color:#888;margin-top:2px}
.comments{background:#fff;border-top:1px solid #ddd;padding:26px 0 38px}.comments-inner{max-width:1140px;margin:auto}.comments-heading{max-width:810px;border-bottom:2px solid #b51d25;padding-bottom:7px;margin-bottom:15px}.comments-heading h2{display:inline-block;margin:0;padding:3px 9px;background:#eee9df;font-size:17px}.comments-heading p{font-size:11px;color:#777}.comment-form{max-width:810px;padding:15px;background:#faf9f6;border:1px solid #ddd7cd;border-radius:4px}.comment-form label{display:block;font-size:12px;margin:0 0 4px}.comment-form input,.comment-form textarea{width:100%;padding:9px;border:1px solid #d7d1c7;border-radius:3px;margin:0 0 12px;font:inherit}.comment-form button{background:#b51d25;color:#fff;border:0;padding:8px 14px;border-radius:3px;font:inherit}
.footer{background:#98938d;color:#fff;padding:16px 22px;font-size:11px;display:flex;justify-content:space-between}.footer a{text-decoration:none}
@media(max-width:1000px){body{background:#fff}.reader-grid{grid-template-columns:1fr}.sidebar{padding:22px 18px}.side-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.comments-inner{padding:0 18px}}
@media(max-width:600px){body{background:#fff}.brand-name{font-size:44px}.nav{overflow:auto}.nav-links{min-width:max-content}.nav-links a{font-size:12px;padding:10px 9px}.article{padding:18px 14px 42px}.title{font-size:22px}.cover{max-width:100%}.body{font-size:16px;line-height:1.9}.side-list{grid-template-columns:1fr}.footer{flex-direction:column;gap:8px}}`;
const sideHtml=(current)=>SIDE.filter(x=>x[0]!==current).slice(0,7).map(([s,t])=>{
 const q=data[s];
 const img=q?.cover_image_url?(String(q.cover_image_url).startsWith("assets/")?"../"+String(q.cover_image_url).slice(7):String(q.cover_image_url)):"";
 const media=img?'<img src="'+esc(img)+'" alt="">':'<div class="side-placeholder">গ</div>';
 const cat=s.startsWith("chandradwip-")?"চন্দ্রদ্বীপ":"আরও লেখা";
 return '<a class="side-card" href="./'+encodeURIComponent(s)+'.html">'+media+'<div><div class="side-cat">'+esc(cat)+'</div><div class="side-title">'+esc(t)+'</div><div class="side-date">'+esc(q?.published_at||"")+'</div></div></a>';
}).join("");
for(const slug of slugs){
 const p=data[slug]; if(!p?.title||!p?.body||p.body.length<1000) throw new Error("Missing article content: "+slug);
 const plain=String(p.excerpt||p.body).replace(/<[^>]*>/g," ").replace(/\\s+/g," ").trim();
 const desc=plain.slice(0,155); const url=SITE+"/posts/"+slug+".html";
 const body=String(p.body).replace(/\\bsrc=(["'])assets\\//g,'src=$1../assets/').replace(/\\bhref=(["'])assets\\//g,'href=$1../assets/');
 const schema={"@context":"https://schema.org","@type":"Article","headline":p.title,"description":desc,"url":url,"mainEntityOfPage":{"@type":"WebPage","@id":url},"author":{"@type":"Person","name":"Mostafa Auvi"},"datePublished":p.published_at,"inLanguage":"bn"};
 const img=p.cover_image_url?(String(p.cover_image_url).startsWith("assets/")?"../"+String(p.cover_image_url).slice(7):String(p.cover_image_url)):"";
 const coverHtml=img?'<img class="cover" src="'+esc(img)+'" alt="'+esc(p.title)+'">':"";
 const html=`<!-- GENERATED-CHANDRADWIP-ARTICLE: source is read.html -->
<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>\${esc(p.title)} | Mostafa Auvi</title><meta name="description" content="\${esc(desc)}"><meta name="author" content="Mostafa Auvi"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="\${url}"><meta property="og:type" content="article"><meta property="og:title" content="\${esc(p.title)}"><meta property="og:description" content="\${esc(desc)}"><meta property="og:url" content="\${url}">
<script type="application/ld+json">\${JSON.stringify(schema)}</script><link rel="stylesheet" href="../assets/css/site-wide-theme.css"><link rel="stylesheet" href="../assets/css/reader-article-layout.css?v=20261205"><style>\${CSS}</style></head><body><div class="page-wrap">
<header class="site-header"><a class="brand" href="../index.html"><div class="brand-name">Mostafa Auvi</div><div class="brand-tag">কথাসাহিত্যিক ◆ সাহিত্যসমালোচক</div></a></header>
<nav class="nav"><div class="nav-links"><a href="../index.html">Home</a><a href="../posts.html?category=kothasahitya">কথাসাহিত্য</a><a href="../posts.html?category=probandho-sahityasamalochona">প্রবন্ধ ও সাহিত্যসমালোচনা</a><a href="../posts.html?category=ain-oadalot">আইন ও আদালত</a><a href="../about.html">লেখক পরিচিতি</a><a href="../posts.html">সব লেখা</a></div><span class="search">⌕</span></nav>
<main class="reader-shell"><div class="crumb">Mostafa Auvi · প্রকাশিত লেখা</div><div class="reader-grid"><article class="article"><h1 class="title">\${esc(p.title)}</h1><div class="meta">মোস্তফা অভি · \${esc(p.published_at||"")}</div>\${img?`<img class="cover" src="\${esc(img)}" alt="\${esc(p.title)}">`:""}<div class="body">\${body}</div></article>
<aside class="sidebar"><div class="side-head"><span>আরও পড়ুন</span></div><div class="side-list">\${sideHtml(slug)}</div></aside></div></main>
<section class="comments"><div class="comments-inner"><div class="comments-heading"><h2>পাঠকের কথা</h2><p>লেখাটি নিয়ে আপনার ভাবনা জানাতে পারেন।</p></div><form class="comment-form" onsubmit="return false"><label>আপনার নাম</label><input type="text" placeholder="নাম লিখুন"><label>আপনার মন্তব্য</label><textarea rows="4" placeholder="লেখাটি পড়ে আপনার মতামত লিখুন…"></textarea><button type="submit">মন্তব্য প্রকাশ করুন</button></form></div></section>
<footer class="footer"><span>Mostafa Auvi · মোস্তফা অভি</span><span><a href="../posts.html">সব লেখা</a> · <a href="../about.html">লেখক পরিচিতি</a></span></footer></div></body></html>`;
 await fs.writeFile("posts/"+slug+".html",html,"utf8");
}
console.log("Generated 3 crawlable Chandradwip pages.");