(function(){
  const m=location.pathname.match(/\/posts\/([^/]+)\.html$/); const slug=m?decodeURIComponent(m[1]):"";
  if(!slug)return;
  const url=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_URL)||"https://voswrndbxrsaqfzwffhh.supabase.co";
  const key=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_ANON_KEY)||"sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
  const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  const bn=n=>String(n).replace(/[0-9]/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
  let section=document.getElementById("readerComments");
  if(!section){
    section=document.createElement("section"); section.className="reader-comments"; section.id="readerComments";
    section.innerHTML='<div class="reader-comments-inner"><div class="comments-heading"><span class="comments-kicker">Readers\' voices</span><h2>পাঠকের কথা</h2><p>লেখাটি নিয়ে আপনার ভাবনা জানাতে পারেন। সাইন ইন লাগবে না।</p></div><form id="commentForm" class="comment-form"><label for="commentName">আপনার নাম</label><input id="commentName" maxlength="60" required placeholder="নাম লিখুন"><label for="commentText">আপনার মন্তব্য</label><textarea id="commentText" rows="5" maxlength="2000" required placeholder="লেখাটি পড়ে আপনার মতামত লিখুন…"></textarea><div class="comment-help-row"><span>শালীন ও বিষয়ভিত্তিক মন্তব্য করুন।</span><span id="commentCount">০ / ২০০০</span></div><label class="comment-honeypot" for="commentWebsite">ওয়েবসাইট</label><input class="comment-honeypot" id="commentWebsite" type="text" tabindex="-1" autocomplete="off"><div class="comment-form-bottom"><span id="commentStatus"></span><button type="submit" id="commentSubmit">মন্তব্য প্রকাশ করুন</button></div></form><div class="comments-list"><h3 class="comments-list-title">পাঠকের মন্তব্য</h3><div id="commentsList"><p class="comments-loading">মন্তব্য লোড হচ্ছে…</p></div></div></div>';
    const article=document.querySelector(".article-body,.article");
    const back=document.querySelector(".back");
    if(article) article.insertAdjacentElement("afterend",section);
    else if(back&&back.parentNode) back.parentNode.insertBefore(section,back);
    else document.body.appendChild(section);
  }
  const article=document.querySelector(".article-body,.article");
  if(article && !document.getElementById("readerStats")){
    const stats=document.createElement("div"); stats.id="readerStats"; stats.className="reader-stats";
    stats.innerHTML='<a href="#readerComments"><span class="reader-stats-label">পাঠকসংখ্যা</span> <strong id="readerViewCount">…</strong><span class="reader-stats-sep">·</span><span>পাঠকের মন্তব্য</span> <strong id="readerCommentCount">…</strong><span class="reader-stats-arrow">↓</span></a>';
    // শিরোনাম ও তারিখ-লেখক লাইনের ঠিক নিচে বসানো (আগে পুরো লেখার নিচে ছিল)
    const metaEl=article.querySelector(".meta")||article.querySelector(".title");
    if(metaEl) metaEl.insertAdjacentElement("afterend",stats);
    else article.insertAdjacentElement("afterend",stats);
  }

  // অক্ষর বড়/ছোট করার বাটন — read.html-এর setupReadingTools-এর মতোই;
  // একই localStorage কী, তাই পছন্দ দুই ধরনের পেইজেই মনে থাকে
  (function(){
    const bodyEl=document.querySelector(".article .body,.article-body");
    const barHost=document.getElementById("readerStats")||article;
    if(!bodyEl||!barHost)return;
    const isEn=(document.documentElement.lang||"bn")==="en";
    const bar=document.createElement("div");
    bar.className="reader-tools";
    bar.setAttribute("aria-label",isEn?"Text size controls":"অক্ষরের আকার");
    bar.innerHTML='<span class="reader-tools-label">'+(isEn?'Text size':'অক্ষরের আকার')+'</span>'
      +'<button type="button" class="reader-tool-btn" data-reader-action="smaller" aria-label="'+(isEn?'Decrease text size':'অক্ষর ছোট করুন')+'">A−</button>'
      +'<button type="button" class="reader-tool-btn" data-reader-action="larger" aria-label="'+(isEn?'Increase text size':'অক্ষর বড় করুন')+'">A+</button>'
      +'<button type="button" class="reader-tool-btn" data-reader-action="reset">'+(isEn?'Reset':'স্বাভাবিক')+'</button>';
    barHost.insertAdjacentElement("afterend",bar);
    const min=.9,max=1.7,step=.1,base=14,storageKey='auvi-reader-font-scale-'+(isEn?'en':'bn');
    let scale=1;
    try{const s=parseFloat(localStorage.getItem(storageKey)||'');if(Number.isFinite(s))scale=Math.min(max,Math.max(min,s));}catch(e){}
    const apply=()=>{
      bodyEl.style.fontSize=(base*scale).toFixed(1)+'px';
      bar.querySelector('[data-reader-action="smaller"]').disabled=scale<=min;
      bar.querySelector('[data-reader-action="larger"]').disabled=scale>=max;
      try{localStorage.setItem(storageKey,scale.toFixed(2));}catch(e){}
    };
    bar.addEventListener('click',ev=>{
      const b=ev.target.closest('button[data-reader-action]');
      if(!b)return;
      const a=b.dataset.readerAction;
      if(a==='smaller')scale=Math.max(min,+(scale-step).toFixed(2));
      if(a==='larger')scale=Math.min(max,+(scale+step).toFixed(2));
      if(a==='reset')scale=1;
      apply();
    });
    apply();
  })();
  const form=document.getElementById("commentForm"), list=document.getElementById("commentsList");
  const status=document.getElementById("commentStatus"), submit=document.getElementById("commentSubmit");
  const name=document.getElementById("commentName"), input=document.getElementById("commentText");
  const hp=document.getElementById("commentWebsite"), count=document.getElementById("commentCount");
  if(!form)return;
  const setStatus=(s,e)=>{status.textContent=s;status.style.color=e?"#9b2c2c":"#6B5A48"};
  input.addEventListener("input",()=>count.textContent=bn(input.value.length)+" / ২০০০");
  async function load(){
    try{
      const r=await fetch(url+"/rest/v1/comments?select=id,author_name,comment_text,created_at&post_slug=eq."+encodeURIComponent(slug)+"&order=created_at.desc&limit=100",{headers:{apikey:key,Authorization:"Bearer "+key}});
      if(!r.ok)throw new Error("load");
      const data=await r.json();
      const cc=document.getElementById("readerCommentCount"); if(cc)cc.textContent=bn(data.length);
      if(!data.length){list.innerHTML='<p class="comments-empty">এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি আপনিই করুন।</p>';return;}
      list.innerHTML=data.map(x=>'<article class="reader-comment"><div class="reader-comment-head"><span class="reader-comment-name">'+esc(x.author_name)+'</span><time class="reader-comment-date">'+esc(new Date(x.created_at).toLocaleDateString("bn-BD",{year:"numeric",month:"short",day:"numeric"}))+'</time></div><div class="reader-comment-text">'+esc(x.comment_text)+'</div></article>').join("");
    }catch(e){const cc=document.getElementById("readerCommentCount");if(cc)cc.textContent="০";list.innerHTML='<p class="comments-empty">মন্তব্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।</p>';}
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
    if(hp.value.trim()){form.reset();return;} if(!n||!t){setStatus("নাম ও মন্তব্য দুটোই লিখুন।",true);return;}
    submit.disabled=true;setStatus("মন্তব্য পাঠানো হচ্ছে…",false);
    try{
      const r=await fetch(url+"/functions/v1/comments",{method:"POST",headers:{"Content-Type":"application/json",apikey:key},body:JSON.stringify({slug,name:n,comment:t,website:hp.value})});
      const out=await r.json().catch(()=>({})); if(!r.ok)throw new Error(out.error||"submit");
      input.value="";count.textContent="০ / ২০০০";setStatus(out.message||"আপনার মন্তব্য প্রকাশিত হয়েছে। ধন্যবাদ!",false);load();
    }catch(e){setStatus("মন্তব্য পাঠানো যায়নি। পরে আবার চেষ্টা করুন।",true)}finally{submit.disabled=false}
  });
  load(); views();
})();