/* Subscribe box — injected on every public page (Bengali + English).
   Uses the same Supabase "subscription" edge function as subscribe.html. */
(function () {
  "use strict";
  if (document.getElementById("auvi-subscribe-box")) return;

  var SUPABASE_URL = "https://voswrndbxrsaqfzwffhh.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";

  var lang = ((document.documentElement.getAttribute("lang") || "bn").toLowerCase().indexOf("en") === 0) ? "en" : "bn";
  var qs = new URLSearchParams(location.search);
  if (qs.get("lang") === "en") lang = "en";

  /* site root, worked out from this script's own URL */
  var me = document.currentScript || document.querySelector('script[src*="subscribe-box.js"]');
  var ROOT = me ? me.src.replace(/assets\/js\/subscribe-box\.js.*$/, "") : "./";
  var PAGE = ROOT + (lang === "en" ? "subscribe-en.html" : "subscribe.html");

  var T = {
    bn: {
      nav: "সাবস্ক্রাইব",
      kicker: "নতুন লেখার খবর",
      title: "নতুন লেখা প্রকাশিত হলেই ইমেইলে পান",
      text: "গল্প, উপন্যাস, প্রবন্ধ ও অনুবাদ — নতুন কিছু প্রকাশ হলে সরাসরি আপনার ইনবক্সে। যখন ইচ্ছা আনসাবস্ক্রাইব করা যাবে।",
      ph: "আপনার ইমেইল ঠিকানা",
      btn: "সাবস্ক্রাইব করুন",
      sending: "পাঠানো হচ্ছে…",
      empty: "অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।",
      bad: "একটি বৈধ ইমেইল ঠিকানা দিন।",
      ok: "ধন্যবাদ! আপনার ইমেইলে একটি নিশ্চিতকরণ লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে সাবস্ক্রিপশন সম্পন্ন করুন (স্প্যাম ফোল্ডারও দেখুন)।",
      fail: "সাবস্ক্রিপশন সম্পন্ন হয়নি। একটু পরে আবার চেষ্টা করুন।",
      more: "বিস্তারিত পেজ →",
      privacy: "আপনার ইমেইল শুধু নতুন লেখার খবর পাঠাতে ব্যবহার হবে।",
      label: "ইমেইল ঠিকানা"
    },
    en: {
      nav: "Subscribe",
      kicker: "New writing, by email",
      title: "Get new writing in your inbox",
      text: "Stories, novel updates, essays and translations — delivered when something new is published. Unsubscribe any time.",
      ph: "Your email address",
      btn: "Subscribe",
      sending: "Sending…",
      empty: "Please enter your email address.",
      bad: "Please enter a valid email address.",
      ok: "Thank you! A confirmation link has been sent to your email. Click it to complete your subscription (check your spam folder too).",
      fail: "Subscription failed. Please try again in a moment.",
      more: "Full subscribe page →",
      privacy: "Your email is used only to send notices of new writing.",
      label: "Email address"
    }
  }[lang];

  /* ---------- styles ---------- */
  var css = [
    "#auvi-subscribe-box{margin:48px auto;max-width:1080px;padding:0 16px;box-sizing:border-box;font-family:inherit}",
    "#auvi-subscribe-box .asb-card{background:linear-gradient(135deg,#153624,#245a3b);color:#f6f1e3;border-radius:16px;padding:32px 28px;box-shadow:0 8px 24px rgba(0,0,0,.14);text-align:center}",
    "#auvi-subscribe-box .asb-kicker{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#e3c97f;margin:0 0 8px}",
    "#auvi-subscribe-box h2{margin:0 0 10px;font-size:clamp(22px,3.2vw,30px);line-height:1.35;color:#fff;border:0;padding:0}",
    "#auvi-subscribe-box .asb-text{margin:0 auto 20px;max-width:60ch;color:#e8e2cf;line-height:1.7;font-size:16px}",
    "#auvi-subscribe-box form{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;max-width:560px;margin:0 auto}",
    "#auvi-subscribe-box input[type=email]{flex:1 1 260px;min-width:0;padding:13px 16px;font:inherit;font-size:16px;border-radius:10px;border:2px solid transparent;background:#fffdf6;color:#222;box-sizing:border-box}",
    "#auvi-subscribe-box input[type=email]:focus{outline:none;border-color:#e3c97f}",
    "#auvi-subscribe-box button{flex:0 0 auto;padding:13px 24px;font:inherit;font-size:16px;font-weight:700;border:0;border-radius:10px;background:#e3c97f;color:#153624;cursor:pointer}",
    "#auvi-subscribe-box button:hover{background:#f0d98f}",
    "#auvi-subscribe-box button:disabled{opacity:.65;cursor:wait}",
    "#auvi-subscribe-box .asb-status{min-height:1.4em;margin:14px auto 0;max-width:560px;font-size:15px;line-height:1.6}",
    "#auvi-subscribe-box .asb-status.ok{color:#bff0c8}",
    "#auvi-subscribe-box .asb-status.err{color:#ffc9c0}",
    "#auvi-subscribe-box .asb-foot{margin-top:12px;font-size:13px;color:#cfc9b4}",
    "#auvi-subscribe-box .asb-foot a{color:#e3c97f}",
    "html.dark #auvi-subscribe-box .asb-card{background:linear-gradient(135deg,#0e2418,#18402a)}",
    "@media(max-width:520px){#auvi-subscribe-box .asb-card{padding:26px 18px}#auvi-subscribe-box button{width:100%}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- box ---------- */
  function build() {
    var box = document.createElement("section");
    box.id = "auvi-subscribe-box";
    box.setAttribute("aria-labelledby", "asb-title");
    box.innerHTML =
      '<div class="asb-card">' +
        '<p class="asb-kicker"></p>' +
        '<h2 id="asb-title"></h2>' +
        '<p class="asb-text"></p>' +
        '<form novalidate>' +
          '<label for="asb-email" style="position:absolute;left:-9999px"></label>' +
          '<input id="asb-email" type="email" name="email" autocomplete="email" inputmode="email" required>' +
          '<button type="submit"></button>' +
        '</form>' +
        '<div class="asb-status" role="status" aria-live="polite"></div>' +
        '<div class="asb-foot"><span class="asb-priv"></span> · <a class="asb-more"></a></div>' +
      '</div>';
    box.querySelector(".asb-kicker").textContent = T.kicker;
    box.querySelector("h2").textContent = T.title;
    box.querySelector(".asb-text").textContent = T.text;
    box.querySelector("label").textContent = T.label;
    box.querySelector("input").placeholder = T.ph;
    box.querySelector("button").textContent = T.btn;
    box.querySelector(".asb-priv").textContent = T.privacy;
    var more = box.querySelector(".asb-more");
    more.textContent = T.more;
    more.href = PAGE;

    var form = box.querySelector("form"),
        input = box.querySelector("input"),
        btn = box.querySelector("button"),
        status = box.querySelector(".asb-status");

    function say(msg, cls) { status.textContent = msg; status.className = "asb-status " + (cls || ""); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = input.value.trim().toLowerCase();
      if (!email) { say(T.empty, "err"); input.focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { say(T.bad, "err"); input.focus(); return; }
      if (btn.disabled) return;
      btn.disabled = true;
      var orig = btn.textContent;
      btn.textContent = T.sending;
      say(T.sending, "");
      fetch(SUPABASE_URL + "/functions/v1/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
        body: JSON.stringify({ action: "subscribe", email: email })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
      }).then(function (res) {
        if (res.ok) { say(T.ok, "ok"); input.value = ""; }
        else { say((res.d && res.d.error) || T.fail, "err"); }
      }).catch(function () {
        say(T.fail, "err");
      }).then(function () {
        btn.disabled = false;
        btn.textContent = orig;
      });
    });
    return box;
  }

  function mount() {
    var box = build();
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) footer.parentNode.insertBefore(box, footer);
    else document.body.appendChild(box);

    /* menu + footer links */
    var navUl = document.querySelector(".main-nav ul");
    if (navUl && !navUl.querySelector(".asb-nav")) {
      var li = document.createElement("li");
      li.className = "asb-nav";
      li.innerHTML = '<a href="#auvi-subscribe-box"></a>';
      li.firstChild.textContent = T.nav;
      navUl.appendChild(li);
    }
    var fn = document.querySelector(".footer-nav");
    if (fn && !fn.querySelector(".asb-foot-link")) {
      var a = document.createElement("a");
      a.className = "asb-foot-link";
      a.href = "#auvi-subscribe-box";
      a.textContent = T.nav;
      fn.insertBefore(a, fn.children[2] || null);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
