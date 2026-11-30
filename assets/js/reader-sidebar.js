(function(){
  const SUPABASE_URL="https://voswrndbxrsaqfzwffhh.supabase.co";
  const KEY="sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
  const box=document.querySelector(".auvi-side-list,.side-list");
  if(!box) return;
  const current=(location.pathname.match(/\/posts\/([^/]+)\.html$/)||[])[1]||"";
  const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  fetch(SUPABASE_URL+"/rest/v1/posts?select=title,category,slug,language,published_at,cover_image,cover_image_url&published=eq.true&order=published_at.asc.nullslast,slug.asc&limit=500",{headers:{apikey:KEY}})
    .then(r=>r.ok?r.json():[])
    .then(async rows=>{
      if(!Array.isArray(rows)||!rows.length) return;
      const visible=rows.filter(p=>p&&p.slug&&p.slug!==current&&(p.language==="bn"||p.language==="en"));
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
      if(html) box.innerHTML=html;
    }).catch(()=>{});
})();