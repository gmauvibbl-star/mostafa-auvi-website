(function(){
  const slug=(location.pathname.match(/\/posts\/([^/]+)\.html$/)||[])[1]||"";
  if(!slug)return;
  let section=document.getElementById('readerComments');
  if(!section){
    const back=document.querySelector('.back');
    section=document.createElement('section'); section.className='reader-comments'; section.id='readerComments';
    section.innerHTML='<div class="reader-comments-inner"><div class="comments-heading"><span class="comments-kicker">Readers\' voices</span><h2>পাঠকের কথা</h2><p>লেখাটি নিয়ে আপনার ভাবনা জানাতে পারেন। শুধু নাম লিখুন, সাইন ইন লাগবে না।</p></div><form id="commentForm" class="comment-form"><label for="commentName">আপনার নাম</label><input id="commentName" maxlength="60" required placeholder="নাম লিখুন"><label for="commentText">আপনার মন্তব্য</label><textarea id="commentText" rows="4" maxlength="2000" required placeholder="লেখাটি পড়ে আপনার মতামত লিখুন…"></textarea><div class="comment-help-row"><span>শালীন ও বিষয়ভিত্তিক মন্তব্য করুন।</span><span id="commentCount">০ / ২০০০</span></div><label class="comment-honeypot" for="commentWebsite">ওয়েবসাইট</label><input class="comment-honeypot" id="commentWebsite" type="text" tabindex="-1" autocomplete="off"><div class="comment-form-bottom"><span id="commentStatus"></span><button type="submit" id="commentSubmit">মন্তব্য প্রকাশ করুন</button></div></form><div class="comments-list"><h3 class="comments-list-title">পাঠকদের মন্তব্য</h3><div id="commentsList"><p class="comments-loading">মন্তব্য লোড হচ্ছে…</p></div></div></div>';
    (back?.parentNode||document.querySelector('.auvi-reader-layout')||document.body).insertBefore(section,back||null);
  }
  const form=document.getElementById('commentForm'); if(!form||!window.supabase)return;
  const url=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_URL)||"https://voswrndbxrsaqfzwffhh.supabase.co";
  const key=(window.SITE_CONFIG&&window.SITE_CONFIG.SUPABASE_ANON_KEY)||"sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
  const client=window.supabase.createClient(url,key), list=document.getElementById('commentsList'), status=document.getElementById('commentStatus');
  const submit=document.getElementById('commentSubmit'), name=document.getElementById('commentName'), text=document.getElementById('commentText'), hp=document.getElementById('commentWebsite'), count=document.getElementById('commentCount');
  const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  const bn=n=>String(n).replace(/[0-9]/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
  const setStatus=(s,e)=>{status.textContent=s;status.style.color=e?"#9b2c2c":"#6B5A48"};
  text.addEventListener('input',()=>count.textContent=bn(text.value.length)+" / ২০০০");
  async function load(){
    if(!slug)return;
    const {data,error}=await client.from('comments').select('id,author_name,comment_text,created_at').eq('post_slug',slug).order('created_at',{ascending:false}).limit(100);
    if(error){list.innerHTML='<p class="comments-empty">মন্তব্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।</p>';return;}
    if(!data||!data.length){list.innerHTML='<p class="comments-empty">এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি আপনিই করুন।</p>';return;}
    list.innerHTML=data.map(x=>'<article class="reader-comment"><div class="reader-comment-head"><span class="reader-comment-name">'+esc(x.author_name)+'</span><time class="reader-comment-date">'+esc(new Date(x.created_at).toLocaleDateString('bn-BD',{year:'numeric',month:'short',day:'numeric'}))+'</time></div><div class="reader-comment-text">'+esc(x.comment_text)+'</div></article>').join('');
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault(); if(!slug)return;
    const n=name.value.trim(), t=text.value.trim(); if(hp.value.trim()){form.reset();return;}
    if(!n||!t){setStatus('নাম ও মন্তব্য দুটোই লিখুন।',true);return;}
    submit.disabled=true;setStatus('মন্তব্য পাঠানো হচ্ছে…',false);
    try{
      const r=await fetch(url+'/functions/v1/comments',{method:'POST',headers:{'Content-Type':'application/json','apikey':key},body:JSON.stringify({slug,name:n,comment:t,website:hp.value})});
      const out=await r.json().catch(()=>({}));
      if(!r.ok){setStatus(out.error||'মন্তব্য পাঠানো যায়নি। পরে আবার চেষ্টা করুন।',true);return;}
      text.value='';count.textContent='০ / ২০০০';setStatus(out.message||'আপনার মন্তব্য প্রকাশিত হয়েছে। ধন্যবাদ!',false);await load();
    }catch(err){setStatus('সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।',true)}finally{submit.disabled=false}
  });
  load();
})();