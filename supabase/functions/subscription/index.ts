import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/*
 * Subscription Edge Function — 2026-12-18 audit fix.
 *
 * Root cause of the failed subscribe / confirm / unsubscribe flows: the live
 * `subscribers` table stores raw random tokens in the columns
 * `confirmation_token` and `unsubscribe_token`, while the previously deployed
 * code queried SHA-256 columns (`confirmation_token_hash` /
 * `unsubscribe_token_hash`) that do not exist there (Postgres error 42703).
 *
 * This version detects the token column layout at request time and works with
 * BOTH schemas:
 *   - "plain": confirmation_token / unsubscribe_token      (live database)
 *   - "hash" : confirmation_token_hash / unsubscribe_token_hash
 *              (supabase/schema.sql, optional future hardening)
 * No subscriber rows are ever deleted or rewritten beyond the fields the
 * subscription flow owns, so the existing subscriber list stays intact.
 *
 * Required Edge Function secrets:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (injected automatically),
 *   RESEND_API_KEY, RESEND_FROM_EMAIL (optional), SITE_URL (optional),
 *   TURNSTILE_SECRET_KEY (optional — verification is skipped when unset),
 *   RATE_LIMIT_SALT (optional, used to salt the hashed IP).
 */
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Content-Type":"text/html; charset=utf-8"};
const html=(status:number,title:string,message:string)=>new Response("<!doctype html><html lang=\"bn\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+title+"</title><body style=\"font:18px/1.7 system-ui;max-width:650px;margin:40px auto;padding:0 18px\"><h1>"+title+"</h1><p>"+message+"</p><a href=\""+(Deno.env.get("SITE_URL")||"https://gmauvibbl-star.github.io/mostafa-auvi-website")+"\">মূল ওয়েবসাইটে ফিরুন</a></body></html>",{status,headers:cors});
const actionPage=(title:string,message:string,action:string,token:string)=>new Response("<!doctype html><html lang=\"bn\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+title+"</title><body style=\"font:18px/1.7 system-ui;max-width:650px;margin:40px auto;padding:0 18px\"><h1>"+title+"</h1><p>"+message+"</p><form method=\"post\" action=\""+(Deno.env.get("SUPABASE_URL")||"")+"/functions/v1/subscription\"><input type=\"hidden\" name=\"action\" value=\""+action+"\"><input type=\"hidden\" name=\"token\" value=\""+token+"\"><button type=\"submit\" style=\"padding:12px 20px;font-size:16px;cursor:pointer\">"+(action==="confirm"?"সাবস্ক্রিপশন নিশ্চিত করুন":"আনসাবস্ক্রাইব নিশ্চিত করুন")+"</button></form><p><a href=\""+(Deno.env.get("SITE_URL")||"https://gmauvibbl-star.github.io/mostafa-auvi-website")+"\">মূল ওয়েবসাইটে ফিরুন</a></p></body></html>",{status:200,headers:cors});
const json=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function hash(s:string){return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))}

/* ---------- token column detection (plain vs hash schema) ---------- */
type TokenMode="hash"|"plain";
type TokenKind="confirm"|"unsubscribe";
const RATE_LIMIT_ERROR_CODES=new Set(["PGRST202","42703","42501","404","42P01"]);
async function detectTokenMode(db:ReturnType<typeof createClient>):Promise<TokenMode>{
  // A cheap probe: selecting the hash column succeeds on the hardened schema
  // and fails with 42703 ("column does not exist") on the live plain schema.
  const probe=await db.from("subscribers").select("confirmation_token_hash").limit(1);
  return probe.error?"plain":"hash";
}
function tokenColumn(mode:TokenMode,kind:TokenKind):string{
  if(mode==="hash")return kind==="confirm"?"confirmation_token_hash":"unsubscribe_token_hash";
  return kind==="confirm"?"confirmation_token":"unsubscribe_token";
}
function tokenValue(mode:TokenMode,raw:string,hashed:string):string{return mode==="hash"?hashed:raw}

/* ---------- rate limiting: RPC first, table fallback, fail open ---------- */
async function consumeRateLimit(db:ReturnType<typeof createClient>,ipHash:string):Promise<boolean>{
  // Preferred path: the SECURITY DEFINER RPC from
  // supabase/migrations/20261109_subscription_rate_limit.sql.
  const {data:allowed,error:rpcError}=await db.rpc("consume_subscription_rate_limit",{
    p_ip_hash:ipHash,p_max_attempts:5,p_window_minutes:60
  });
  if(!rpcError)return allowed===true;
  if(!RATE_LIMIT_ERROR_CODES.has(String((rpcError as {code?:string}).code||rpcError.code||"")))throw rpcError;
  // The RPC (or its schema cache entry) is missing on this project. Fall back
  // to writing the attempt table directly with the service role key.
  const {error:insertError}=await db.from("subscription_rate_limits").insert({ip_hash:ipHash});
  if(insertError){
    if(RATE_LIMIT_ERROR_CODES.has(String((insertError as {code?:string}).code||insertError.code||""))){
      console.warn("subscription rate limiting storage unavailable (run supabase/migrations/20261109_subscription_rate_limit.sql); allowing request");
      return true; // fail open so subscriptions keep working until the migration is applied
    }
    throw insertError;
  }
  const since=new Date(Date.now()-60*60*1000).toISOString();
  const {count,error:countError}=await db.from("subscription_rate_limits")
    .select("ip_hash",{count:"exact",head:true})
    .eq("ip_hash",ipHash).gt("attempted_at",since);
  if(countError){
    console.warn("subscription rate limit count failed; allowing request");
    return true;
  }
  return (count??0)<=5;
}

Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 const url=Deno.env.get("SUPABASE_URL")!,key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,mailKey=Deno.env.get("RESEND_API_KEY");
 const site=(Deno.env.get("SITE_URL")||"https://gmauvibbl-star.github.io/mostafa-auvi-website").replace(/\/$/,"");
 const endpoint=url.replace(/\/$/,"")+"/functions/v1/subscription",db=createClient(url,key);
 try{
  const mode=await detectTokenMode(db);
  if(req.method==="GET"){
   const u=new URL(req.url),action=u.searchParams.get("action"),token=u.searchParams.get("token");
   if(!token)return html(400,"লিংকটি সঠিক নয়","অনুগ্রহ করে ইমেইলে পাওয়া সম্পূর্ণ লিংক ব্যবহার করুন।");
   const tokenHash=await hash(token);
   if(action==="confirm"){
    const {data:sub,error}=await db.from("subscribers").select("id").eq(tokenColumn(mode,"confirm"),tokenValue(mode,token,tokenHash)).maybeSingle();
    if(error||!sub)return html(400,"লিংকের মেয়াদ শেষ","এই নিশ্চিতকরণ লিংকটি ভুল বা ইতিমধ্যে ব্যবহার করা হয়েছে। আবার সাবস্ক্রাইব করতে পারেন।");
    return actionPage("সাবস্ক্রিপশন নিশ্চিত করুন","নিচের বোতামে ক্লিক করে আপনার ইমেইল সাবস্ক্রিপশন নিশ্চিত করুন।","confirm",token);
   }
   if(action==="unsubscribe"){
    const {data:sub,error}=await db.from("subscribers").select("id").eq(tokenColumn(mode,"unsubscribe"),tokenValue(mode,token,tokenHash)).maybeSingle();
    if(error||!sub)return html(400,"লিংকটি কাজ করছে না","এই আনসাবস্ক্রাইব লিংকটি ভুল বা ইতিমধ্যে ব্যবহার করা হয়েছে।");
    return actionPage("ইমেইল আপডেট বন্ধ করুন","আপনি কি সত্যিই নতুন লেখার ইমেইল আপডেট বন্ধ করতে চান?","unsubscribe",token);
   }
   return html(400,"অনুরোধটি বোঝা যায় নি","সঠিক ইমেইল লিংক ব্যবহার করুন।");
  }
  if(req.method!=="POST")return json(405,{error:"Method not allowed"});
  const contentType=req.headers.get("content-type")||"";
  let body:any;
  if(contentType.includes("application/x-www-form-urlencoded")){
   const form=new URLSearchParams(await req.text());
   body={action:form.get("action"),token:form.get("token")};
  }else{
   body=await req.json();
  }
  if(body.action==="confirm"||body.action==="unsubscribe"){
   const rawToken=String(body.token||"");
   if(!rawToken||rawToken.length>200)return html(400,"লিংকটি সঠিক নয়","অনুগ্রহ করে ইমেইলে পাওয়া সম্পূর্ণ লিংক ব্যবহার করুন।");
   const tokenHash=await hash(rawToken);
   if(body.action==="confirm"){
    const {data:sub,error}=await db.from("subscribers").select("id").eq(tokenColumn(mode,"confirm"),tokenValue(mode,rawToken,tokenHash)).maybeSingle();
    if(error||!sub)return html(400,"লিংকের মেয়াদ শেষ","এই নিশ্চিতকরণ লিংকটি ভুল বা ইতিমধ্যে ব্যবহার করা হয়েছে। আবার সাবস্ক্রাইব করতে পারেন।");
    const {error:updateError}=await db.from("subscribers").update({confirmed_at:new Date().toISOString(),[tokenColumn(mode,"confirm")]:null}).eq("id",sub.id);
    if(updateError)throw updateError;
    return html(200,"সাবস্ক্রিপশন নিশ্চিত হয়েছে","ধন্যবাদ! নতুন লেখা প্রকাশিত হলে আপনার ইমেইলে আপডেট পাঠানো হবে। প্রতিটি আপডেট ইমেইলে আনসাবস্ক্রাইব লিংক থাকবে।");
   }
   const {data:sub,error}=await db.from("subscribers").select("id").eq(tokenColumn(mode,"unsubscribe"),tokenValue(mode,rawToken,tokenHash)).maybeSingle();
   if(error||!sub)return html(400,"লিংকটি কাজ করছে না","এই আনসাবস্ক্রাইব লিংকটি ভুল বা ইতিমধ্যে ব্যবহার করা হয়েছে।");
   const {error:updateError}=await db.from("subscribers").update({unsubscribed_at:new Date().toISOString(),[tokenColumn(mode,"unsubscribe")]:null}).eq("id",sub.id);
   if(updateError)throw updateError;
   return html(200,"সাবস্ক্রিপশন বন্ধ হয়েছে","আপনাকে আর নতুন লেখার ইমেইল আপডেট পাঠানো হবে না।");
  }
  if(body.action!=="subscribe")return json(400,{error:"Invalid action"});
  // Quietly discard bot submissions caught by the off-screen honeypot.
  if(String(body.website||"").trim())return json(200,{message:"আপনার ইমেইলে নিশ্চিতকরণ লিংক পাঠানো হয়েছে।"});
  if(!mailKey)return json(503,{error:"Email service is not configured yet. Please set RESEND_API_KEY (and RESEND_FROM_EMAIL) in the Supabase Edge Function secrets."});
  const email=String(body.email||"").trim().toLowerCase();
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(400,{error:"একটি সঠিক ইমেইল ঠিকানা দিন।"});

  // Database-backed limit: at most five subscription attempts per IP per hour.
  const forwarded=req.headers.get("cf-connecting-ip")
    || req.headers.get("x-real-ip")
    || (req.headers.get("x-forwarded-for")||"").split(",")[0].trim()
    || "unknown";
  const ipHash=await hash(forwarded+"|"+(Deno.env.get("RATE_LIMIT_SALT")||""));
  const allowed=await consumeRateLimit(db,ipHash);
  if(allowed!==true)return json(429,{error:"অনেকবার চেষ্টা করা হয়েছে। এক ঘণ্টা পর আবার চেষ্টা করুন।"});
  // Verify Cloudflare Turnstile when the secret is configured.
  const turnstileSecret=Deno.env.get("TURNSTILE_SECRET_KEY");
  if(turnstileSecret){
    const captchaToken=String(body.captchaToken||"");
    if(!captchaToken)return json(400,{error:"অনুগ্রহ করে CAPTCHA যাচাই সম্পন্ন করুন।"});
    const verifyResponse=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
      method:"POST",
      headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({secret:turnstileSecret,response:captchaToken,remoteip:forwarded})
    });
    const verification=await verifyResponse.json().catch(()=>({success:false}));
    if(!verifyResponse.ok||verification.success!==true)return json(403,{error:"CAPTCHA যাচাই করা যায় নি। আবার চেষ্টা করুন।"});
  }

  // Check if email is already confirmed (active subscriber)
  const {data:existing,error:checkErr}=await db.from("subscribers").select("id,confirmed_at,unsubscribed_at").eq("email",email).maybeSingle();
  if(checkErr)throw checkErr;
  if(existing&&existing.confirmed_at&&!existing.unsubscribed_at){
    return json(409,{error:"এই ইমেইলটি ইতিমধ্যে সাবস্ক্রাইব করা আছে।"});
  }
  const token=crypto.randomUUID()+crypto.randomUUID(),tokenHash=await hash(token);
  const {error}=await db.from("subscribers").upsert(
    mode==="hash"
      ?{email,confirmation_token_hash:tokenHash,confirmed_at:null,unsubscribed_at:null,unsubscribe_token_hash:null}
      :{email,confirmation_token:token,confirmed_at:null,unsubscribed_at:null,unsubscribe_token:null},
    {onConflict:"email"});
  if(error)throw error;
  const confirmUrl=endpoint+"?action=confirm&token="+encodeURIComponent(token);
  const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+mailKey,"Content-Type":"application/json"},body:JSON.stringify({from:Deno.env.get("RESEND_FROM_EMAIL")||"Mostafa Auvi <onboarding@resend.dev>",to:[email],subject:"ইমেইল সাবস্ক্রিপশন নিশ্চিত করুন",html:'<p>নতুন লেখা প্রকাশের ইমেইল পেতে নিচের লিংকে ক্লিক করুন।</p><p><a href="'+confirmUrl+'">সাবস্ক্রিপশন নিশ্চিত করুন</a></p><p>আপনি অনুরোধ না করলে এই ইমেইল উপেক্ষা করুন।</p>'})});
  if(!sent.ok)return json(502,{error:"নিশ্চিতকরণ ইমেইল পাঠানো যায় নি। পরে চেষ্টা করুন।"});
  return json(200,{message:"আপনার ইমেইলে নিশ্চিতকরণ লিংক পাঠানো হয়েছে।"});
 }catch(e){console.error(e);return req.method==="GET"?html(500,"সমস্যা হয়েছে","অনুরোধ সম্পন্ন করা যায় নি।"):json(500,{error:"অনুরোধ সম্পন্ন করা যায় নি।"});}
});
