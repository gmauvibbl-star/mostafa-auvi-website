/* ══════════════════════════════════════════════════════════════════
 * auvi-upgrade.js — v1.0 (2026-12-17)
 * ১১-দফা উন্নয়ন: ভাষা সুইচার · শেয়ার-রেল · পাঠ-পার্শ্ববার (ভাষা-সংগত)
 * · ফুটার Dashboard লিংক · ভাষা-সংগত লিংক · নাইট-মোড বুস্টার
 * Safe on every page; complements theme.js (same auvi-theme storage).
 * ══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  if (window.__auviUpgradeBooted) return; /* idempotence guard */
  window.__auviUpgradeBooted = true;
  var docEl = document.documentElement;
  var pageLang = (docEl.getAttribute("lang") || "bn").slice(0, 2) === "en" ? "en" : "bn";
  var isReaderLike = /read\.html|\/posts\/|\/books\//.test(location.pathname) ||
                     !!document.querySelector(".article-body, .a4-body, .auvi-reader-layout");

  /* ---------- site-root prefix (works under GitHub Pages subpath) --- */
  function siteRoot() {
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      var here = location.pathname;
      var can = canonical.getAttribute("href");
      if (can.indexOf(location.origin) === 0) can = can.slice(location.origin.length);
      var pageInCan = here.substring(here.lastIndexOf("/") + 1);
      if (can.endsWith("/" + pageInCan) || can.endsWith("/")) {
        var base = can.replace(/[^/]*$/, "");
        /* Canonical URLs for article pages end in /posts/ or /books/.
           Those folders are not the site root: INDEX paths already include them. */
        return base.replace(/(?:posts|books)\/$/, "");
      }
      return can.replace(/[^/]*$/, "");
    }
    return location.pathname.replace(/[^/]*$/, "").replace(/(posts|books)\/$/, "");
  }
  var ROOT = siteRoot();
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src || "")
    .replace(/js\/auvi-upgrade\.js(?:\?.*)?$/, ""); /* captured at load: currentScript is null inside boot() */

  /* ---------- bilingual content index (site-root relative paths) ---- */
  var INDEX = [
    ["বাজপাখির পুনর্জন্ম — গল্পগ্রন্থ | মোস্তফা অভি","/books/bajpakhir-punorjonmo.html",null,null],
    ["বেড়ালের কোয়ারেন্টাইন — মহামারিকালীন গল্পগ্রন্থ | মোস্তফা অভি","/books/beraler-quarantine.html",null,null],
    ["সিএস খতিয়ান ও একটি মামলার ইতিবৃত্ত — আইন ও ভূমি-রেকর্ড বিষয়ক সাহিত্যিক আখ্যান | মোস্তফা অভি","/books/cs-khotiyan-o-ekti-mamlar-itibrityo.html",null,null],
    [null,null,"The Circle of Shadows","/posts/The-circle-of-shadows.html"],
    ["১০০ টাকার অরেজিস্ট্রিকৃত দলিল","/posts/100-takar-unregistered-deed.html",null,null],
    [null,null,"Abdullah: A Story of an Age Awakening to Itself","/posts/abdullah-a-story-of-an-age-awakening.html"],
    ["আবদুল্লাহ: এক যুগের আত্মজাগরণের গল্প","/posts/abdullah-upannyas-akter-juger-atmojagoron.html",null,null],
    [null,null,"AI in World Literature: Authorship, Ownership, and Literature’s New Crisis","/posts/ai-in-world-literature-authorship-ownership-and-literatures-new-crisis.html"],
    ["বাজপাখির পুনর্জন্ম","/posts/bajpakhir-punorjonmo.html",null,null],
    [null,null,"Beyond Eleven Minutes: Maria&#39;s Search for the Body, Love, and God","/posts/beyond-eleven-minutes-maria-body-love-god.html"],
    ["বিশ্বসাহিত্যে এআই: লেখকত্ব, মালিকানা আর সাহিত্যের নতুন সংকট","/posts/bishwasahitye-ai-lekhokotto-malikana-sangkot.html",null,null],
    ["চন্দ্রদ্বীপের মানুষ: নদী, মাটি ও মানুষের স্বপ্ন","/posts/chandradwip-characters.html",null,null],
    ["জনপদের কথা","/posts/chandradwip-settlement.html",null,null],
    ["চন্দ্রদ্বীপ লেখার অভিজ্ঞতা","/posts/chandradwip-writing.html",null,null],
    ["ছায়ার বৃত্ত","/posts/circle-of-shadows.html",null,null],
    [null,null,"Clouds and Sunshine: Separation and the Possibility of Return On Rabindranath Tagore’s “Megh O Roudra”","/posts/clouds-and-sunshine.html"],
    ["এগারো মিনিটের বাইরে: শরীর, প্রেম ও ঈশ্বরের খোঁজে মারিয়া","/posts/eleven-minutes-beyond-maria.html",null,null],
    ["হেমিংওয়ে: প্রেম, যুদ্ধ আর শব্দের এক বর্ণাঢ্য জীবন","/posts/hemingway-prem-juddha-o-shobder-ontorale.html",null,null],
    [null,null,"Hemingway: Love, War and the World Beyond Words","/posts/hemingway-love-war-and-the-world-beyond-words.html"],
    [null,null,"The History of Bengal’s Soil, Land Deeds and Hunger","/posts/history-of-bengal-peasantry-land-rights-and-famine.html"],
    ["বাঙলার মাটি, দলিল ও ক্ষুধার ইতিহাস","/posts/বাংলার-কৃষক-ভূমি-ও-দুর্ভিক্ষের-ইতিহাস.html",null,null],
    [null,null,"Human Faces Within Stone: My Life by Sergei Konenkov","/posts/human-faces-within-stone.html"],
    [null,null,"Innocent Eréndira and Her Heartless Grandmother: A Story of Debt, Love and Freedom","/posts/Innocent-Eréndira-and-Her-Heartless-Grandmother.html"],
    ["মেঘ ও রৌদ্র: রবীন্দ্রগল্পের এক অন্তর্লীন বেদনা","/posts/megh-o-roudra-rabindranath.html",null,null],
    ["মশারি: দারিদ্র্য, অসহায়ত্ব ও বেঁচে থাকার গল্প","/posts/moshari-prashanta-mridha.html",null,null],
    ["শেকড়ের টান","/posts/mostafa-auvi-bn.html",null,null],
    [null,null,"The Pull of the Roots","/posts/mostafa-auvi-en.html"],
    ["হারুকি মুরাকামির গল্প : &quot;সামসা ইন লাভ&quot; ও এক মানুষ হয়ে ওঠার গল্প","/posts/murakami-samsa-in-love-kafka-metamorphosis.html",null,null],
    [null,null,"One Hundred Years of Solitude: Memory, Destiny and the Fall of Macondo","/posts/one-hundred-years-of-solitude-memory-destiny-macondo.html"],
    ["নিঃসঙ্গতার একশ বছর: স্মৃতি, নিয়তি ও মাকোন্দোর বিলুপ্তি","/posts/one-hundred-years-of-solitude-review.html",null,null],
    ["সের্গেই কনিওনকভের ‘আমার জীবন’ : স্মৃতি, শিল্প, বিপ্লব ও মানুষের মুক্তির আকাঙ্ক্ষা","/posts/pathorer-bhetor-manusher-mukh.html",null,null],
    ["সরলা এরেন্দিরা ও তার ভয়ংকরী দাদিমা: ঋণ, ভালোবাসা ও মুক্তির গল্প","/posts/sarala-erendira-o-tar-bhoyongkori-dadima.html",null,null],
    [null,null,"Haruki Murakami’s “Samsa in Love”: A Story of Becoming Human","/posts/samsa-in-love-kafka-metamorphosis.html"],
    ["বই আলোচনা","/posts/sudurer-odur-duar-bn.html",null,null],
    [null,null,"Beyond the Itinerary: A Review of Faruk Moinuddin’s Sudurer Odur Duar (“Near Doors of Distant Lands”)","/posts/sudurer-odur-duar-en.html"],
    [null,null,"The Mosquito Net: A Story of Poverty, Helplessness, and the Will to Survive","/posts/the-mosquito-net-prashanta-mridha.html"],
    [null,null,"The Hawk’s Rebirth","/posts/the-rebirth-of-a-hawk.html"]
  ];

  function linkFor(entry, lang) {
    if (!entry) return null;
    var pick = lang === "en" ? (entry[3] ? [entry[2], entry[3]] : null)
                             : (entry[1] ? [entry[0], entry[1]] : null);
    if (!pick) return null;
    return { title: pick[0], href: ROOT + pick[1].replace(/^\//, "") };
  }

  /* ---------- 1 · ভাষা-সংগত লিংক (item 9) -------------------------- */
  var PAIRS = [
    ["index.html", "index-en.html"],
    ["about.html", "about-en.html"],
    ["subscribe.html", "subscribe-en.html"],
    ["privacy.html", "privacy-en.html"]
  ];
  function fixLanguageLinks() {
    document.querySelectorAll("a[href]").forEach(function (a) {
      /* the language switcher's own links must never be rewritten */
      if (a.closest && a.closest(".auvi-lang-switch, .auvi-hd-lang, #archiveLanguageSwitch")) return;
      var href = a.getAttribute("href") || "";
      if (/^(mailto:|https?:\/\/(?!gmauvibbl-star\.github\.io)|#|javascript:)/.test(href)) return;
      var file = href.split("/").pop().split("?")[0].split("#")[0];
      PAIRS.forEach(function (p) {
        if (file === p[0] && pageLang === "en") {
          a.setAttribute("href", href.replace(file, p[1]).replace(/([?&])lang=bn(&|$)/, "$1$2"));
        } else if (file === p[1] && pageLang === "bn") {
          a.setAttribute("href", href.replace(file, p[0]));
        }
      });
      if (/posts\.html/.test(file)) {
        var abs = href;
        if (pageLang === "en" && abs.indexOf("lang=en") === -1) {
          abs += (abs.indexOf("?") === -1 ? "?" : "&") + "lang=en";
        } else if (pageLang === "bn") {
          abs = abs.replace(/([?&])lang=en(&|$)/, "$1$2").replace(/\?&$/, "?");
        }
        a.setAttribute("href", abs);
      }
      if (/read\.html/.test(file) && pageLang === "en" && href.indexOf("lang=") === -1) {
        a.setAttribute("href", href + (href.indexOf("?") === -1 ? "?" : "&") + "lang=en");
      }
      /* posts/… bn-en pair rewrite on English pages */
      if (pageLang === "en" && /posts\/[\w-]+\.html/.test(href)) {
        var tail = href.split("/").pop().split("?")[0];
        for (var i = 0; i < INDEX.length; i++) {
          var e = INDEX[i];
          if (e[1] && e[1].indexOf(tail) > -1 && e[3]) {
            a.setAttribute("href", ROOT + e[3].replace(/^\//, ""));
            if (e[2]) a.textContent = e[2];
            break;
          }
        }
      }
    });
  }

  /* ---------- 2 · শেয়ার-রেল — ডান পাশে (item 2) --------------------- */
  function injectShareRail() {
    if (document.querySelector(".auvi-share-rail")) return;
    if (/dashboard|auth|login/i.test(location.pathname) || document.body.classList.contains("auvi-admin")) return;
    var url = encodeURIComponent(location.href.split("#")[0]);
    var title = encodeURIComponent(document.title.split("|")[0].split("—")[0].trim());
    var html =
      '<nav class="auvi-share-rail" aria-label="' + (pageLang === "en" ? "Share this page" : "পৃষ্ঠাটি শেয়ার করুন") + '">' +
      '<a href="https://www.facebook.com/sharer/sharer.php?u=' + url + '" target="_blank" rel="noopener" aria-label="Facebook">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.8h2.62l.4-3.04H13.5V8.22c0-.88.24-1.48 1.5-1.48h1.6V4.06c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.41-3.9 4.02v2.2H7.72v3.04h2.64V21h3.14z"/></svg>' +
      '<span class="auvi-sr-label">Facebook</span></a>' +
      '<a href="https://twitter.com/intent/tweet?url=' + url + '&text=' + title + '" target="_blank" rel="noopener" aria-label="X">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.53 3H21l-7.6 8.7L22.3 21h-6.98l-5.47-6.4L3.6 21H.12l8.13-9.3L-.3 3h7.16l4.94 5.86L17.53 3zm-1.22 16h1.94L7.4 4.9H5.3L16.31 19z"/></svg>' +
      '<span class="auvi-sr-label">X · Twitter</span></a>' +
      '<a href="https://api.whatsapp.com/send?text=' + title + '%20' + url + '" target="_blank" rel="noopener" aria-label="WhatsApp">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9a9.8 9.8 0 0 0 1.36 5L2 22l5.24-1.37a9.9 9.9 0 0 0 4.8 1.22h.01a9.9 9.9 0 0 0 9.94-9.9A9.86 9.86 0 0 0 12.04 2zm5.8 14.14c-.24.68-1.4 1.3-1.94 1.35-.5.05-1.12.24-3.77-.78-3.18-1.25-5.2-4.5-5.36-4.72-.16-.2-1.28-1.7-1.28-3.24s.8-2.3 1.09-2.6c.29-.31.63-.38.84-.38h.6c.2 0 .46-.07.71.54.26.63.88 2.17.96 2.33.08.16.13.35.02.55-.1.2-.16.33-.31.5l-.47.55c-.16.16-.32.33-.14.65.18.31.8 1.32 1.72 2.14 1.18 1.06 2.18 1.38 2.49 1.54.31.16.5.13.68-.08.19-.2.78-.9.99-1.21.2-.31.41-.26.68-.15.28.1 1.76.83 2.07.98.3.16.5.23.58.36.08.13.08.74-.16 1.42z"/></svg>' +
      '<span class="auvi-sr-label">' + (pageLang === "en" ? "WhatsApp" : "হোয়াটসঅ্যাপ") + '</span></a>' +
      '<a href="mailto:?subject=' + title + '&body=' + url + '" aria-label="Email">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>' +
      '<span class="auvi-sr-label">' + (pageLang === "en" ? "Email" : "ইমেইল") + '</span></a>' +
      '<button type="button" aria-label="' + (pageLang === "en" ? "Copy link" : "লিংক কপি") + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>' +
      '<span class="auvi-sr-label">' + (pageLang === "en" ? "Copy link" : "লিংক কপি") + '</span></button>' +
      '</nav>';
    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    var rail = wrap.firstChild;
    rail.querySelector("button").addEventListener("click", function () {
      var done = function () {
        var b = this;
        var old = this.querySelector(".auvi-sr-label").textContent;
        this.querySelector(".auvi-sr-label").textContent = pageLang === "en" ? "Copied!" : "কপি হয়েছে!";
        var self = this;
        setTimeout(function () { self.querySelector(".auvi-sr-label").textContent = old; }, 1600);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href.split("#")[0]).then(done.bind(this), function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = location.href; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done.call(this); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
    document.body.appendChild(rail);
  }

  /* ---------- 3 · পাঠ-পার্শ্ববার ভাষা-সংগত (items 8 & 9) -------------- */
  function fixSidebar() {
    var list = document.querySelector(".auvi-reader-sidebar .auvi-side-list");
    if (!list) return;
    var here = location.pathname.split("/").pop();
    var items = [];
    INDEX.forEach(function (e) {
      var pick = linkFor(e, pageLang);
      if (!pick) return;
      if (pick.href.split("/").pop() === here) return;
      items.push(pick);
    });
    if (items.length < 3) {
      INDEX.forEach(function (e) { /* top up with same-language favourites */
        var pick = linkFor(e, pageLang);
        if (pick && pick.href.split("/").pop() !== here && items.indexOf(pick) === -1) items.push(pick);
      });
    }
    var head = document.querySelector(".auvi-reader-sidebar .auvi-side-heading span");
    if (head) head.textContent = pageLang === "en" ? "Read more" : "আরও পড়ুন";
    list.innerHTML = items.slice(0, 8).map(function (it) {
      return '<a class="auvi-side-card" href="' + it.href + '"><span class="kicker">' +
             (pageLang === "en" ? "More writing" : "আরও লেখা") + '</span><span class="title">' +
             it.title + '</span><span class="arrow">›</span></a>';
    }).join("");
    list.dataset.auviFilled = "1"; /* reader-sidebar.js must not overwrite these language-consistent cards */
  }

  /* ---------- 4 · ফুটারে Dashboard লিংক (item 5) -------------------- */
  function injectFooterDashboard() {
    if (document.querySelector(".auvi-ft-dash")) return;
    var target = document.querySelector(".site-footer .footer-nav, .auvi-ft-bar, .footer-nav, .footer-wrap, .footer-strip") ||
                 document.querySelector("footer");
    if (!target) {
      /* standalone article pages have no footer — give them a slim one (item 5) */
      target = document.createElement("div");
      target.className = "auvi-ft-bar";
      var note = document.createElement("span");
      note.className = "auvi-ft-note";
      note.textContent = pageLang === "en" ? "\u00A9 Mostafa Auvi" : "\u00A9 \u09AE\u09CB\u09B8\u09CD\u09A4\u09AB\u09BE \u0985\u09AD\u09BF";
      target.appendChild(note);
      document.body.appendChild(target);
    }
    var a = document.createElement("a");
    a.href = ROOT + "dashboard.html";
    a.className = "auvi-ft-dash";
    a.textContent = pageLang === "en" ? "Dashboard" : "ড্যাশবোর্ড";
    target.appendChild(a);
  }

  /* ---------- 5 · ভাষা সুইচার নিশ্চিত (item 1) ----------------------- */
  function ensureLanguageSwitcher() {
    if (document.querySelector(".auvi-hd-lang, #archiveLanguageSwitch, .auvi-lang-switch")) return;
    var mount = document.createElement("div");
    mount.className = "auvi-lang-switch";
    mount.style.cssText = "position:fixed;top:12px;right:60px;z-index:9997";
    mount.innerHTML =
      '<a href="' + ROOT + (pageLang === "en" ? "index.html" : "index.html") + '"' + (pageLang === "bn" ? ' class="on"' : '') + ' lang="bn">বাংলা</a>' +
      '<a href="' + ROOT + (pageLang === "en" ? "index-en.html" : "index-en.html") + '"' + (pageLang === "en" ? ' class="on"' : '') + ' lang="en">English</a>';
    document.body.appendChild(mount);
  }

  /* ---------- 6 · নাইট-মোড বুস্টার (item 10) ------------------------ */
  function ensureThemeEngine() {
    var hasInline = false;
    document.querySelectorAll("script").forEach(function (s) {
      if (s.textContent && s.textContent.indexOf("auvi-theme") > -1) hasInline = true;
    });
    if (!hasInline) {
      var sn = document.createElement("script");
      sn.textContent = "try{var t=localStorage.getItem('auvi-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}";
      document.head.insertBefore(sn, document.head.firstChild);
    }
    var hasThemeJs = false;
    document.querySelectorAll("script[src]").forEach(function (s) {
      if (/theme\.js/.test(s.getAttribute("src") || "")) hasThemeJs = true;
    });
    if (!hasThemeJs && !document.querySelector(".theme-toggle, .theme-toggle-slot")) {
      var base = SCRIPT_BASE;
      var s = document.createElement("script");
      s.src = base + "js/theme.js?v=1.0";
      s.defer = true;
      document.body.appendChild(s);
    }
  }

  function boot() {
    fixLanguageLinks();
    injectShareRail();
    fixSidebar();
    injectFooterDashboard();
    ensureLanguageSwitcher();
    ensureThemeEngine();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
