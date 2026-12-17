(function(){
  const SUPABASE_URL="https://voswrndbxrsaqfzwffhh.supabase.co";
  const KEY="sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
  const box=document.querySelector(".auvi-side-list,.side-list");
  if(!box) return;
  const pageLang=((document.documentElement.getAttribute("lang")||"bn").slice(0,2)==="en")?"en":"bn";
  const current=(location.pathname.match(/\/posts\/([^/]+)\.html$/)||[])[1]||"";
  function esc(v){var t=String(v??"");var out="";for(var i=0;i<t.length;i++){var ch=t.charAt(i);if(ch==="&"){out+="&amp;";}else if(ch==="<"){out+="&lt;";}else if(ch===">"){out+="&gt;";}else if(ch==='"'){out+="&quot;";}else{out+=ch;}}return out;}
  fetch(SUPABASE_URL+"/rest/v1/posts?select=title,category,slug,language,published_at,cover_image,cover_image_url&published=eq.true&order=published_at.asc.nullslast,slug.asc&limit=500",{headers:{apikey:KEY}})
    .then(r=>r.ok?r.json():[])
    .then(async rows=>{
      if(!Array.isArray(rows)||!rows.length) return;
      const visible=rows.filter(p=>p&&p.slug&&p.slug!==current&&p.language===pageLang); /* item 9: language-consistent sidebar */
      const counts=await Promise.all(visible.map(async p=>{
        try{const r=await fetch(SUPABASE_URL+"/rest/v1/rpc/get_post_reader_count?p_slug="+encodeURIComponent(p.slug),{headers:{apikey:KEY,Authorization:"Bearer "+KEY}});const n=await r.json();return Number(n)||0}catch(e){return 0}
      }));
      const html=visible.map((p,i)=>{
        const title=esc(p.title||"Mostafa Auvi");
        const cat=esc(p.category||(p.language==="en"?"Writing":"লেখা"));
        const date=p.published_at?esc(String(p.published_at).slice(0,10)):"";
        const img=p.cover_image||p.cover_image_url||"";
        const media=img?'<img class="auvi-side-thumb" src="'+esc(img)+'" alt="" loading="lazy">':'<div class="auvi-side-thumb auvi-side-placeholder">গ</div>';
        return '<a class="auvi-side-card" href="./'+encodeURIComponent(String(p.slug).replace(/[^a-zA-Z0-9._-]/g,"-"))+'.html">'+media+'<span class="auvi-side-info"><span class="kicker">'+(i+1)+'. '+cat+'</span><span class="title">'+title+'</span>'+(date?'<span class="side-date">'+date+'</span>':'')+'<span class="side-readers">পাঠক '+String(counts[i]).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d])+'</span></span><span class="arrow">›</span></a>';
      }).join("");
      if(html&&!box.dataset.auviFilled) box.innerHTML=html; /* do not overwrite auvi-upgrade.js language-consistent cards */
    }).catch(()=>{});
})();

/* ── Auvi 11-point upgrade bootstrap (auto-injects the upgrade layer on pages
   that don't carry the static <link>/<script> tags). Safe & idempotent. ── */
(function () {
  try {
    if (window.__auviLoaderBound) return;
    window.__auviLoaderBound = true;
    var page = location.pathname.split("/").pop();
    if (page === "dashboard.html" || page === "en.html") return; /* admin & legacy pages stay untouched */
    var src = (document.currentScript && document.currentScript.src) || "";
    if (!src) return;
    var base = src.replace(/js\/(?:theme|reader-sidebar|reader-comments)\.js(?:\?.*)?$/, "");
    function go() {
      if (document.querySelector('script[src*="auvi-upgrade.js"]')) return; /* static layer already present */
      if (!document.querySelector('link[href*="auvi-upgrade.css"]')) {
        var l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = base + "css/auvi-upgrade.css?v=1.0";
        document.head.appendChild(l);
      }
      var s = document.createElement("script");
      s.src = base + "js/auvi-upgrade.js?v=20261218-1";
      document.head.appendChild(s);
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", go);
    } else { go(); }
  } catch (e) { /* silent */ }
})();
