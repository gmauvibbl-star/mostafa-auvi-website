(function(){
  const m=location.pathname.match(/\/posts\/([^/]+)\.html$/); const slug=m?decodeURIComponent(m[1]):"";
  if(!slug)return;
  const url=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_URL)||"https://voswrndbxrsaqfzwffhh.supabase.co";
  const key=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_ANON_KEY)||"sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
  function esc(v){var t=String(v??"");var out="";for(var i=0;i<t.length;i++){var ch=t.charAt(i);if(ch==="&"){out+="&amp;";}else if(ch==="<"){out+="&lt;";}else if(ch===">"){out+="&gt;";}else if(ch==='"'){out+="&quot;";}else{out+=ch;}}return out;}
  const isEnglish=(document.documentElement.lang||"").toLowerCase().startsWith("en") || /-en$/.test(slug);
  const bn=n=>isEnglish?String(n):String(n).replace(/[0-9]/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
  const copy=isEnglish?{heading:"Readers’ Voices",intro:"Share your thoughts on this piece. No sign-in required.",name:"Your Name",namePlaceholder:"Enter your name",comment:"Your Comment",commentPlaceholder:"Write your thoughts about this piece…",guideline:"Please keep comments respectful and relevant.",website:"Website",publish:"Post Comment",listTitle:"Reader Comments",loading:"Loading comments…",empty:"No comments yet. Be the first to leave one.",loadError:"Comments could not be loaded. Please try again later.",required:"Please enter both your name and comment.",sending:"Submitting your comment…",success:"Your comment has been published. Thank you!",failure:"Your comment could not be submitted. Please try again later.",views:"Views",count:"Comments",dateLocale:"en-GB"}:{heading:"পাঠকের কথা",intro:"লেখাটি নিয়ে আপনার ভাবনা জানাতে পারেন। সাইন ইন লাগবে না।",name:"আপনার নাম",namePlaceholder:"নাম লিখুন",comment:"আপনার মন্তব্য",commentPlaceholder:"লেখাটি পড়ে আপনার মতামত লিখুন…",guideline:"শালীন ও বিষয়ভিত্তিক মন্তব্য করুন।",website:"ওয়েবসাইট",publish:"মন্তব্য প্রকাশ করুন",listTitle:"পাঠকের মন্তব্য",loading:"মন্তব্য লোড হচ্ছে…",empty:"এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি আপনিই করুন।",loadError:"মন্তব্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।",required:"নাম ও মন্তব্য দুটোই লিখুন।",sending:"মন্তব্য পাঠানো হচ্ছে…",success:"আপনার মন্তব্য প্রকাশিত হয়েছে। ধন্যবাদ!",failure:"মন্তব্য পাঠানো যায়নি। পরে আবার চেষ্টা করুন।",views:"পাঠকসংখ্যা",count:"পাঠকের মন্তব্য",dateLocale:"bn-BD"};
  let section=document.getElementById("readerComments");
  if(!section){
    section=document.createElement("section"); section.className="reader-comments"; section.id="readerComments";
    section.innerHTML='<div class="reader-comments-inner"><div class="comments-heading"><span class="comments-kicker">Readers\' voices</span><h2>'+copy.heading+'</h2><p>'+copy.intro+'</p></div><form id="commentForm" class="comment-form"><label for="commentName">'+copy.name+'</label><input id="commentName" maxlength="60" required placeholder="'+copy.namePlaceholder+'"><label for="commentText">'+copy.comment+'</label><textarea id="commentText" rows="5" maxlength="2000" required placeholder="'+copy.commentPlaceholder+'"></textarea><div class="comment-help-row"><span>'+copy.guideline+'</span><span id="commentCount">0 / 2000</span></div><label class="comment-honeypot" for="commentWebsite">'+copy.website+'</label><input class="comment-honeypot" id="commentWebsite" type="text" tabindex="-1" autocomplete="off"><div class="comment-form-bottom"><span id="commentStatus"></span><button type="submit" id="commentSubmit">'+copy.publish+'</button></div></form><div class="comments-list"><h3 class="comments-list-title">'+copy.listTitle+'</h3><div id="commentsList"><p class="comments-loading">'+copy.loading+'</p></div></div></div>'
    const article=document.querySelector(".article-body,.article");
    const back=document.querySelector(".back");
    if(article) article.insertAdjacentElement("afterend",section);
    else if(back&&back.parentNode) back.parentNode.insertBefore(section,back);
    else document.body.appendChild(section);
  }
  const article=document.querySelector(".article-body,.article");
  if(article && !document.getElementById("readerStats")){
    const stats=document.createElement("div"); stats.id="readerStats"; stats.className="reader-stats";
    stats.innerHTML='<a href="#readerComments"><span class="reader-stats-label">'+copy.views+'</span> <strong id="readerViewCount">…</strong><span class="reader-stats-sep">·</span><span>'+copy.count+'</span> <strong id="readerCommentCount">…</strong><span class="reader-stats-arrow">↓</span></a>';
    // শিরোনাম ও তারিখ-লেখক লাইনের ঠিক নিচে বসানো (আগে পুরো লেখার নিচে ছিল)
    const metaEl=article.querySelector(".meta")||article.querySelector(".title");
    if(metaEl) metaEl.insertAdjacentElement("afterend",stats);
    else article.insertAdjacentElement("afterend",stats);
  }

  /* অক্ষর বড়/ছোট করার বাটন এখন theme.js-এর একীভূত text-size মডিউল আঁকে ও পরিচালনা করে। */
  const form=document.getElementById("commentForm"), list=document.getElementById("commentsList");
  const status=document.getElementById("commentStatus"), submit=document.getElementById("commentSubmit");
  const name=document.getElementById("commentName"), input=document.getElementById("commentText");
  const hp=document.getElementById("commentWebsite"), count=document.getElementById("commentCount");
  if(!form)return;
  const setStatus=(s,e)=>{status.textContent=s;status.style.color=e?"#9b2c2c":"#6B5A48"};
  input.addEventListener("input",()=>count.textContent=bn(input.value.length)+" / 2000");
  async function load(){
    try{
      const r=await fetch(url+"/rest/v1/comments?select=id,author_name,comment_text,created_at&post_slug=eq."+encodeURIComponent(slug)+"&order=created_at.desc&limit=100",{headers:{apikey:key,Authorization:"Bearer "+key}});
      if(!r.ok)throw new Error("load");
      const data=await r.json();
      const cc=document.getElementById("readerCommentCount"); if(cc)cc.textContent=bn(data.length);
      if(!data.length){list.innerHTML='<p class="comments-empty">'+copy.empty+'</p>';return;}
      list.innerHTML=data.map(x=>'<article class="reader-comment"><div class="reader-comment-head"><span class="reader-comment-name">'+esc(x.author_name)+'</span><time class="reader-comment-date">'+esc(new Date(x.created_at).toLocaleDateString(copy.dateLocale,{year:"numeric",month:"short",day:"numeric"}))+'</time></div><div class="reader-comment-text">'+esc(x.comment_text)+'</div></article>').join("");
    }catch(e){const cc=document.getElementById("readerCommentCount");if(cc)cc.textContent="০";list.innerHTML='<p class="comments-empty">'+copy.loadError+'</p>';}
  }
  async function views(){
    try{
      await fetch(url+"/rest/v1/rpc/record_post_view",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug})}).catch(()=>{});
      const r=await fetch(url+"/rest/v1/rpc/get_post_reader_count?p_slug="+encodeURIComponent(slug),{headers:{apikey:key,Authorization:"Bearer "+key}});
      const n=await r.json(); const vc=document.getElementById("readerViewCount"); if(vc)vc.textContent=bn(Number(n)||0);
    }catch(e){
      try{const r=await fetch(url+"/rest/v1/rpc/get_post_reader_count",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug})});const n=await r.json();const vc=document.getElementById("readerViewCount");if(vc)vc.textContent=bn(Number(n)||0)}catch(_){}
    }
  }
  form.addEventListener("submit",async e=>{
    e.preventDefault(); const n=name.value.trim(), t=input.value.trim();
    if(hp.value.trim()){form.reset();return;} if(!n||!t){setStatus(copy.required,true);return;}
    submit.disabled=true;setStatus(copy.sending,false);
    try{
      const r=await fetch(url+"/functions/v1/comments",{method:"POST",headers:{"Content-Type":"application/json",apikey:key},body:JSON.stringify({slug,name:n,comment:t,website:hp.value})});
      const out=await r.json().catch(()=>({})); if(!r.ok)throw new Error(out.error||"submit");
      input.value="";count.textContent="0 / 2000";setStatus(out.message||(isEnglish?"Your comment has been published. Thank you!":copy.success),false);load();
    }catch(e){setStatus(copy.failure,true)}finally{submit.disabled=false}
  });
  load(); views();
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
      s.src = base + "js/auvi-upgrade.js?v=1.0";
      document.head.appendChild(s);
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", go);
    } else { go(); }
  } catch (e) { /* silent */ }
})();
