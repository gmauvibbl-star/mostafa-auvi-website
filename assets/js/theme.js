/* ============================================================
 *  theme.js — Auvi Theme Pro  ·  v1.1 (2026-12)
 *  ------------------------------------------------------------
 *  Progressive enhancement for the redesigned site:
 *    0. Readability override stylesheet (readability.css) — loaded
 *       last on every page so font-size fixes win the cascade.
 *    1. Dark ("night reading") mode — persisted, respects OS
 *       preference, applied before paint via an inline snippet.
 *    2. Theme toggle button — binds to #themeToggle if present,
 *       otherwise injects a button into the page header.
 *    3. Sticky header shadow on scroll.
 *    4. Scroll-reveal animations (IntersectionObserver).
 *    5. Scrollspy for the home section nav (.zai-nav).
 *    6. Unified text-size toolbar (A−/A+) for reading pages +
 *       sitewide page-zoom control in the header.
 *  Does NOT touch auth.js / main.js behaviour; safe on every page.
 * ============================================================ */
(function () {
  "use strict";

  /* ---------- 0. পাঠ-স্বচ্ছন্দ্য সংশোধনী (readability.css) ----------
     সব পেজে, সব স্টাইলশিটের পরে লোড হয় — পুরোনো CSS ফাইল অক্ষত রেখেই
     অক্ষরের আরামদায়ক আকার, AA কনট্রাস্ট ও জুম-নিয়ন্ত্রণের স্টাইল প্রয়োগ করে। */
  try {
    var scriptEl = document.currentScript;
    var cssBase = scriptEl && scriptEl.src
      ? scriptEl.src.replace(/js\/theme\.js(?:\?.*)?$/, "css/readability.css?v=1.0")
      : null;
    if (cssBase && !document.getElementById("auviReadability")) {
      var fix = document.createElement("link");
      fix.id = "auviReadability";
      fix.rel = "stylesheet";
      fix.href = cssBase;
      /* CSS আসার পরে পাঠ-মাপ আবার প্রয়োগ করতে হয় — নইলে আগের ভিত্তি (১৪px)
         দিয়ে হিসাব করা inline মাপ আটকে থাকে */
      fix.addEventListener("load", function () {
        try {
          var el = document.getElementById("articleBody") ||
                   document.querySelector(".article .body") ||
                   document.querySelector(".article-body");
          if (el) { delete el.dataset.auviApplied; el.style.fontSize = ""; if (window.__auviSyncText) window.__auviSyncText(); }
        } catch (e2) {}
      });
      document.head.appendChild(fix);
    }
  } catch (e) {}

  var STORAGE_KEY = "auvi-theme";
  var docEl = document.documentElement;

  /* ---------- 1. apply persisted/OS theme immediately ---------- */
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  var prefersDark = false;
  try { prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) {}
  if (saved === "dark" || (!saved && prefersDark)) {
    docEl.classList.add("dark");
  }
  syncMetaTheme();

  function syncMetaTheme() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.appendChild(meta); }
    meta.setAttribute("content", docEl.classList.contains("dark") ? "#0C2426" : "#0F3D3E");
  }

  /* ---------- 2. toggle button ---------- */
  var TOGGLE_HTML =
    '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
    '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function buildToggle() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "themeToggle";
    btn.className = "theme-toggle";
    btn.setAttribute("aria-label", "দিন/রাত থিম পরিবর্তন · Toggle theme");
    btn.setAttribute("title", "দিন/রাত পাঠ মোড");
    btn.innerHTML = TOGGLE_HTML;
    return btn;
  }

  function mountToggle() {
    var existing = document.getElementById("themeToggle");
    if (existing) { existing.innerHTML = TOGGLE_HTML; existing.classList.add("theme-toggle"); return existing; }

    var slot = document.querySelector(".theme-toggle-slot");
    var btn = buildToggle();
    if (slot) { slot.appendChild(btn); return btn; }

    var homeTools = document.querySelector(".hdr .tools");
    if (homeTools) { homeTools.appendChild(btn); return btn; }

    var utilityLang = document.querySelector(".utility-bar .lang");
    if (utilityLang) { utilityLang.appendChild(btn); return btn; }

    var headerRow = document.querySelector(".site-header .header-row");
    if (headerRow) { headerRow.appendChild(btn); return btn; }

    var pageHeader = document.querySelector(".page > header");
    if (pageHeader) { pageHeader.appendChild(btn); return btn; }

    var classicHeader = document.querySelector(".page-wrap > .site-header");
    if (classicHeader) { classicHeader.appendChild(btn); return btn; }

    var plainHeader = document.querySelector("body.doc-page header .in");
    if (plainHeader) { plainHeader.appendChild(btn); return btn; }

    // last resort — fixed in a corner
    btn.classList.add("theme-toggle-fixed");
    document.body.appendChild(btn);
    return btn;
  }

  var toggle = null;
  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  onReady(function () {
    toggle = mountToggle();
    if (toggle) {
      toggle.addEventListener("click", function () {
        document.body.classList.add("theme-fade");
        var dark = docEl.classList.toggle("dark");
        try { localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light"); } catch (e) {}
        syncMetaTheme();
        setTimeout(function () { document.body.classList.remove("theme-fade"); }, 500);
      });
    }
    initHeaderShadow();
    initReveal();
    initScrollSpy();
    initHubOrnaments();
  });

  /* ---------- 6. literary ornaments for archive category cards ---------- */
  function initHubOrnaments() {
    var GLYPHS = {
      "কথাসাহিত্য": "❦", "fiction": "❦",
      "প্রবন্ধ ও সাহিত্যসমালোচনা": "§", "essays & literary criticism": "§",
      "আইন ও আদালত": "§", "law & judiciary": "§",
      "ভ্রমণ ও অনুবাদ সাহিত্য": "❧", "travel & translated literature": "❧",
      "চন্দ্রদ্বীপ": "❀", "chandradwip": "❀",
      "ব্যাংকিং ও অর্থনীতি": "◐", "banking & economics": "◐",
      "প্রকাশনা": "▤", "publications": "▤",
      "ছোটগল্প": "❦", "বড়গল্প": "❦", "সম্পূর্ণ উপন্যাস": "❦", "ধারাবাহিক উপন্যাস": "❦",
      "প্রবন্ধ": "§", "সাহিত্যসমালোচনা": "§"
    };
    document.querySelectorAll(".essay-hub-card").forEach(function (card) {
      var art = card.querySelector(".hub-art");
      var labelEl = card.querySelector(".hub-card-content strong");
      if (!art || !labelEl) return;
      var glyph = GLYPHS[labelEl.textContent.trim().toLowerCase()] || GLYPHS[labelEl.textContent.trim()] || "❦";
      art.innerHTML = '<span class="hub-orn" aria-hidden="true">' + glyph + "</span>";
    });
  }

  /* ---------- 3. header shadow ---------- */
  function initHeaderShadow() {
    var sticky = document.querySelector(".v2") || document.querySelector(".hdr");
    if (!sticky) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (window.scrollY > 8) sticky.classList.add("scrolled");
        else sticky.classList.remove("scrolled");
        ticking = false;
      });
    }, { passive: true });

    // keep the section nav (.zai-nav) glued below the sticky header
    function syncHeaderH() {
      var h = sticky.getBoundingClientRect().height;
      document.documentElement.style.setProperty("--hdr-h", Math.round(h) + "px");
    }
    syncHeaderH();
    window.addEventListener("resize", syncHeaderH);
    if ("ResizeObserver" in window) { new ResizeObserver(syncHeaderH).observe(sticky); }
  }

  /* ---------- 4. scroll reveal ---------- */
  function initReveal() {
    var targets = document.querySelectorAll(
      ".zai-heading, .auvi-section-head, .auvi-about-link .auvi-wrap, .zai-book, " +
      ".auvi-writing-card, .lw-card, .grid .card, .essay-hub-card, .archive-seo-intro, " +
      ".author-hero-text, .author-photo-wrap, .bio-article, .sidebox, .book-item, " +
      ".intro, .status-row, .grid, .action-view .card, .subscription-details"
    );
    if (!targets.length) return;

    // tag every element once; stagger siblings inside the same grid
    targets.forEach(function (el) { el.classList.add("reveal"); });
    document.querySelectorAll(".zai-book-rail, .auvi-writing-grid, .lw-grid, .essay-hub-grid, .sidebar, .books-list").forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (child, i) {
        if (child.classList.contains("reveal")) {
          child.style.setProperty("--reveal-delay", Math.min(i * 0.08, 0.4) + "s");
        }
      });
    });

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 5. scrollspy for .zai-nav ---------- */
  function initScrollSpy() {
    var nav = document.querySelector(".zai-nav");
    if (!nav) return;
    var links = Array.prototype.filter.call(nav.querySelectorAll("a"), function (a) {
      return (a.getAttribute("href") || "").charAt(0) === "#";
    });
    if (!links.length) return;
    var sections = links
      .map(function (a) { return document.getElementById((a.getAttribute("href") || "").slice(1)); })
      .filter(Boolean);
    if (!sections.length) return;

    var current = null;
    function update() {
      var pos = window.scrollY + 140;
      var active = null;
      sections.forEach(function (sec) {
        if (sec.offsetTop <= pos) active = sec;
      });
      // bottom of page → last section
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 60) active = sections[sections.length - 1];
      if (active !== current) {
        current = active;
        links.forEach(function (a) {
          a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id);
        });
      }
    }
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    update();
  }
})();

/* ============================================================
 *  অক্ষরের আকার (text size) — একক বাস্তবায়ন v2.0
 * ------------------------------------------------------------
 *  আগে একই ফিচারের ৩টি প্রতিযোগী বাস্তবায়ন ছিল — read.html-এর ইনলাইন
 *  স্ক্রিপ্ট (ভিত্তি ১৯px), theme.js-এর পুরোনো read-module (ভিত্তি ১৪px,
 *  যেটি read.html-এর টুলবার বদলে নিজেরটি বসিয়ে লেখা ছোট করে দিত) এবং
 *  reader-comments.js (ভিত্তি ১৪px)। এখন শুধু এই মডিউলই টুলবার আঁকে ও
 *  মাপ প্রয়োগ করে:
 *    • read.html (.a4-page) ও স্ট্যাটিক প্রকাশনা পেইজ (posts/*.html) দুটোতেই চলে
 *    • ভিত্তি-আকার CSS-এর হিসাব করা মান থেকে নেয় (হার্ডকোড নেই)
 *    • লেখা পুনরায় রেন্ডার হলে (ক্যাশ→নেটওয়ার্ক, ভাষা বদল) মাপ আবার বসে যায়
 *    • পছন্দ localStorage-এ থাকে — সব প্রকাশনা পেইজে একসঙ্গে মনে থাকে
 * ============================================================ */
(function () {
  "use strict";

  var MIN = 0.85, MAX = 1.8, STEP = 0.1;
  var BASE_EN = 19, BASE_BN = 20; /* CSS-এর নতুন আরামদায়ক ভিত্তির সঙ্গে মিল */

  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function readingBody() {
    return document.getElementById("articleBody") ||
           document.querySelector(".article .body") ||
           document.querySelector(".article-body") ||
           null;
  }
  function isEn() { return (document.documentElement.lang || "bn") === "en"; }
  function storageKey() { return "auvi-reader-font-scale-" + (isEn() ? "en" : "bn"); }

  function readScale() {
    try {
      var s = parseFloat(localStorage.getItem(storageKey()) || "");
      if (Number.isFinite(s)) return Math.min(MAX, Math.max(MIN, s));
    } catch (e) {}
    return 1;
  }
  function writeScale(scale) {
    try { localStorage.setItem(storageKey(), scale.toFixed(2)); } catch (e) {}
  }

  function applyTextScale(el, scale) {
    if (!el) return;
    /* ভিত্তি-আকার প্রতিবার CSS থেকে নতুন করে নেওয়া হয় — পুরোনো read.html
       স্ক্রিপ্ট inline মাপ বসিয়ে রাখলে সেটি আগে মুছে CSS-এর প্রকৃত মান নেওয়া হয়
       (সিঙ্ক্রোনাস — ঝলক নেই); readability.css দেরিতে এলেও পরের প্রয়োগে ঠিক হয়। */
    if (el.style.fontSize) el.style.fontSize = "";
    var fromCss = parseFloat(getComputedStyle(el).fontSize);
    var base = (Number.isFinite(fromCss) && fromCss > 8) ? fromCss : (isEn() ? BASE_EN : BASE_BN);
    el.style.fontSize = (base * scale).toFixed(1) + "px";
    el.dataset.auviApplied = String(scale);
  }

  var bar = null, barScale = 1, barBody = null;

  function focusLabel(active) {
    return (isEn() ? (active ? "Exit focus mode" : "Focus mode")
                   : (active ? "স্বাভাবিক ভিউ" : "মনোযোগ দিয়ে পড়ুন"));
  }

  function buildBar() {
    var en = isEn();
    var el = document.createElement("div");
    el.className = "reader-tools";
    el.setAttribute("data-auvi-text-tools", "1");
    el.setAttribute("aria-label", en ? "Reading controls" : "পাঠের নিয়ন্ত্রণ");
    var html =
      '<span class="reader-tools-label">' + (en ? "Text size" : "অক্ষরের আকার") + "</span>" +
      '<button type="button" class="reader-tool-btn" data-reader-action="smaller" aria-label="' + (en ? "Decrease text size" : "অক্ষর ছোট করুন") + '">A−</button>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="larger" aria-label="' + (en ? "Increase text size" : "অক্ষর বড় করুন") + '">A+</button>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="reset">' + (en ? "Reset" : "স্বাভাবিক") + "</button>";
    /* মনোযোগ মোড শুধু read.html-এর A4 পাঠে */
    if (document.querySelector(".a4-page")) {
      html += '<button type="button" class="reader-tool-btn" data-reader-action="focus" aria-pressed="false">' + focusLabel(false) + "</button>";
    }
    el.innerHTML = html;
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-reader-action]");
      if (!b) return;
      var action = b.getAttribute("data-reader-action");
      if (action === "smaller") barScale = Math.max(MIN, +(barScale - STEP).toFixed(2));
      else if (action === "larger") barScale = Math.min(MAX, +(barScale + STEP).toFixed(2));
      else if (action === "reset") barScale = 1;
      else if (action === "focus") {
        var active = document.body.classList.toggle("reader-focus-mode");
        b.setAttribute("aria-pressed", String(active));
        b.textContent = focusLabel(active);
        return;
      } else return;
      writeScale(barScale);
      applyTextScale(barBody, barScale);
      syncBarButtons();
    });
    return el;
  }

  function syncBarButtons() {
    if (!bar) return;
    var sm = bar.querySelector('[data-reader-action="smaller"]');
    var lg = bar.querySelector('[data-reader-action="larger"]');
    if (sm) sm.disabled = barScale <= MIN;
    if (lg) lg.disabled = barScale >= MAX;
  }

  function mountBar(bodyEl) {
    if (bar && document.body.contains(bar)) { applyTextScale(bodyEl, barScale); return; }
    var anchor = document.querySelector(".a4-page .a4-header") ||
                 document.getElementById("readerStats") ||
                 null;
    var fresh = buildBar();
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement("afterend", fresh);
    else bodyEl.parentNode.insertBefore(fresh, bodyEl);
    bar = fresh;
    barBody = bodyEl;
    barScale = readScale();
    applyTextScale(bodyEl, barScale);
    syncBarButtons();
  }

  function sync() {
    var bodyEl = readingBody();
    if (!bodyEl) return;
    /* পুরোনো সংস্করণের পরজা টুলবার (read.html-এর ইনলাইন টুলবার) সরিয়ে ফেলি —
       পাঠের পাতায় একটি মাত্র টুলবারই থাকবে, দুটি বাস্তবায়ন আর পরস্পরের
       মাপ লুকিয়ে বদলে দিতে পারবে না। */
    document.querySelectorAll('.reader-tools:not([data-auvi-text-tools="1"])').forEach(function (foreign) { foreign.remove(); });
    /* পুরোনো সংস্করণ পুনরায় রেন্ডারে ডুপ্লিকেট অগ্রগতি-বার বানালে তা-ও পরিষ্কার */
    var prog = document.querySelectorAll('.reader-progress');
    for (var i = 1; i < prog.length; i++) prog[i].remove();
    if (!bar || !document.body.contains(bar) || barBody !== bodyEl) { mountBar(bodyEl); return; }
    if (!bodyEl.style.fontSize || bodyEl.dataset.auviApplied !== String(barScale)) applyTextScale(bodyEl, barScale);
  }

  var frame = null;
  function queue() {
    if (frame) return;
    frame = requestAnimationFrame(function () { frame = null; sync(); });
  }

  onReady(function () {
    window.__auviSyncText = function () { queue(); };
    sync();
    if ("MutationObserver" in window) {
      new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    }
    /* দেরিতে রেন্ডার (Supabase ফেচ)-এর জন্য একটি নিরাপদ পোল পর্যন্ত চেক */
    var tries = 0;
    var poll = setInterval(function () {
      tries += 1;
      sync();
      if (tries >= 24 || (bar && document.body.contains(bar))) clearInterval(poll);
    }, 500);
  });
})();

/* ============================================================
 *  পুরো পেজের মাপ (page zoom) — হেডারের − / + নিয়ন্ত্রণ
 * ------------------------------------------------------------
 *  সাইটের যেকোনো পেজে পুরো পাতা জুম ইন/আউট (ব্রাউজার জুমের মতো)।
 *  ডেস্কটপে হেডারে দেখা যায়; মোবাইলে নেটিভ পিঞ্চ-জুম আছে, তাই CSS-এ লুকানো।
 * ============================================================ */
(function () {
  "use strict";
  var KEY = "auvi-page-zoom";
  var MIN = 0.9, MAX = 1.6, STEP = 0.1;

  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function readZoom() {
    try {
      var z = parseFloat(localStorage.getItem(KEY) || "");
      if (Number.isFinite(z)) return Math.min(MAX, Math.max(MIN, z));
    } catch (e) {}
    return 1;
  }

  var outBtn = null, inBtn = null;
  function applyZoom(z) {
    document.body.style.zoom = (z === 1) ? "" : String(z);
    if (outBtn) outBtn.disabled = z <= MIN;
    if (inBtn) inBtn.disabled = z >= MAX;
    try { localStorage.setItem(KEY, z.toFixed(2)); } catch (e) {}
  }

  function mount() {
    if (document.getElementById("auviZoom")) return;
    var slot = document.querySelector(".auvi-hd-tools .theme-toggle-slot") ||
               document.querySelector(".hdr .tools") ||
               null;
    if (!slot) return;
    var wrap = document.createElement("span");
    wrap.className = "auvi-zoom";
    wrap.id = "auviZoom";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "পুরো পেজ ছোট/বড় করুন");
    outBtn = document.createElement("button");
    outBtn.type = "button";
    outBtn.className = "auvi-zoom-btn";
    outBtn.textContent = "−";
    outBtn.setAttribute("aria-label", "পুরো পেজ ছোট করুন");
    outBtn.setAttribute("title", "পুরো পেজ ছোট করুন (জুম আউট)");
    inBtn = document.createElement("button");
    inBtn.type = "button";
    inBtn.className = "auvi-zoom-btn";
    inBtn.textContent = "+";
    inBtn.setAttribute("aria-label", "পুরো পেজ বড় করুন");
    inBtn.setAttribute("title", "পুরো পেজ বড় করুন (জুম ইন)");
    wrap.appendChild(outBtn);
    wrap.appendChild(inBtn);
    if (slot.classList.contains("theme-toggle-slot")) slot.parentNode.insertBefore(wrap, slot);
    else slot.appendChild(wrap);
    outBtn.addEventListener("click", function () { applyZoom(Math.max(MIN, +(readZoom() - STEP).toFixed(2))); });
    inBtn.addEventListener("click", function () { applyZoom(Math.min(MAX, +(readZoom() + STEP).toFixed(2))); });
    var z = readZoom();
    if (z !== 1) applyZoom(z);
    else { outBtn.disabled = false; inBtn.disabled = false; }
  }

  onReady(mount);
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
