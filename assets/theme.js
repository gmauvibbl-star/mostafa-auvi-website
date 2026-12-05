/* ============================================================
 *  theme.js — Auvi Theme Pro  ·  v1.0 (2026-12)
 *  ------------------------------------------------------------
 *  Progressive enhancement for the redesigned site:
 *    1. Dark ("night reading") mode — persisted, respects OS
 *       preference, applied before paint via an inline snippet.
 *    2. Theme toggle button — binds to #themeToggle if present,
 *       otherwise injects a button into the page header.
 *    3. Sticky header shadow on scroll.
 *    4. Scroll-reveal animations (IntersectionObserver).
 *    5. Scrollspy for the home section nav (.zai-nav).
 *  Does NOT touch auth.js / main.js behaviour; safe on every page.
 * ============================================================ */
(function () {
  "use strict";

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
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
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
 *  read.html পাঠ-সংশোধনী (v1.1)
 * ------------------------------------------------------------
 *  শুধু /read.html-এ চলে। read.html-এর ইনলাইন স্ক্রিপ্ট "পাঠক:" ব্যাজটি
 *  শিরোনামের উপরে এঁকে দেয় এবং অক্ষরের ভিত্তি-আকার পুরোনো ১৯px-এ রাখে।
 *  রেন্ডার হওয়ার সাথে সাথেই এই মডিউল:
 *    • #readerCount ব্যাজটি শিরোনাম ও তারিখ-লেখক লাইনের নিচে বসায়
 *      (না থাকলে তৈরি করে — fallback পাথ ঢাকা পড়ে না)
 *    • .reader-tools বারটি ১৪px-ভিত্তিক নিজের সংস্করণ দিয়ে বদলায়;
 *      স্ট্যাটিক প্রকাশনা পেইজের সঙ্গে একই localStorage কী শেয়ার করে,
 *      তাই অক্ষরের পছন্দ সব প্রকাশনা পেইজে একসঙ্গে মনে থাকে
 *  MutationObserver rAF-থ্রটল করা — পেইন্টের আগেই বসে যায়, ঝলক নেই।
 * ============================================================ */
(function () {
  "use strict";
  if (!/\/read\.html$/.test(location.pathname)) return;

  var SVG_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

  function placeBadge(header) {
    if (!header) return;
    var badge = document.getElementById("readerCount");
    if (!badge) {
      badge = document.createElement("div");
      badge.className = "reader-count";
      badge.id = "readerCount";
      badge.setAttribute("aria-live", "polite");
      badge.innerHTML = SVG_EYE + '<span>পাঠক:</span><strong class="reader-count-value">—</strong>';
    } else {
      badge.classList.remove("reader-count-top");
    }
    if (!header.contains(badge)) {
      var d0 = header.querySelector(".a4-divider");
      if (d0) d0.parentNode.insertBefore(badge, d0);
      else header.appendChild(badge);
      return;
    }
    var divider = header.querySelector(".a4-divider");
    if (divider && badge.nextElementSibling === divider) return; /* ঠিক জায়গাতেই আছে */
    if (divider) divider.parentNode.insertBefore(badge, divider);
    else header.appendChild(badge);
  }

  function isEnglishPage() {
    return (document.documentElement.lang || "bn") === "en";
  }

  function ensureTools() {
    var page = document.querySelector(".a4-page");
    var body = document.getElementById("articleBody");
    if (!page || !body) return;
    var old = page.querySelector(".reader-tools");
    if (old && old.getAttribute("data-auvi-tools") === "1") return; /* আমাদের বারই আছে */

    var isEn = isEnglishPage();
    var bar = document.createElement("div");
    bar.className = "reader-tools";
    bar.setAttribute("data-auvi-tools", "1");
    bar.setAttribute("aria-label", isEn ? "Reading controls" : "পাঠের নিয়ন্ত্রণ");
    bar.innerHTML =
      '<span class="reader-tools-label">' + (isEn ? "Text size" : "অক্ষরের আকার") + '</span>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="smaller" aria-label="' + (isEn ? "Decrease text size" : "অক্ষর ছোট করুন") + '">A−</button>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="larger" aria-label="' + (isEn ? "Increase text size" : "অক্ষর বড় করুন") + '">A+</button>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="reset">' + (isEn ? "Reset" : "স্বাভাবিক") + '</button>' +
      '<button type="button" class="reader-tool-btn" data-reader-action="focus" aria-pressed="false">' + (isEn ? "Focus mode" : "মনোযোগ দিয়ে পড়ুন") + '</button>';

    if (old) old.parentNode.replaceChild(bar, old);
    else {
      var header = page.querySelector(".a4-header");
      if (header) header.insertAdjacentElement("afterend", bar);
      else page.insertBefore(bar, body);
    }

    var min = .9, max = 1.7, step = .1, base = 14;
    var storageKey = "auvi-reader-font-scale-" + (isEn ? "en" : "bn");
    var scale = 1;
    try {
      var s = parseFloat(localStorage.getItem(storageKey) || "");
      if (Number.isFinite(s)) scale = Math.min(max, Math.max(min, s));
    } catch (e) {}

    function apply() {
      body.style.fontSize = (base * scale).toFixed(1) + "px";
      bar.querySelector('[data-reader-action="smaller"]').disabled = scale <= min;
      bar.querySelector('[data-reader-action="larger"]').disabled = scale >= max;
      try { localStorage.setItem(storageKey, scale.toFixed(2)); } catch (e) {}
    }

    bar.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-reader-action]");
      if (!b) return;
      var a = b.getAttribute("data-reader-action");
      if (a === "smaller") scale = Math.max(min, +(scale - step).toFixed(2));
      else if (a === "larger") scale = Math.min(max, +(scale + step).toFixed(2));
      else if (a === "reset") scale = 1;
      else if (a === "focus") {
        var active = document.body.classList.toggle("reader-focus-mode");
        b.setAttribute("aria-pressed", String(active));
        b.textContent = active ? (isEn ? "Exit focus mode" : "স্বাভাবিক ভিউ") : (isEn ? "Focus mode" : "মনোযোগ দিয়ে পড়ুন");
        return;
      }
      apply();
    });
    apply();
  }

  function sync() {
    placeBadge(document.querySelector(".a4-page .a4-header"));
    ensureTools();
  }

  var frame = null;
  function queue() {
    if (frame) return;
    frame = requestAnimationFrame(function () { frame = null; sync(); });
  }

  function start() {
    var target = document.getElementById("article") || document.body;
    if ("MutationObserver" in window) {
      new MutationObserver(queue).observe(target, { childList: true, subtree: true });
    }
    sync();
    /* দেরিতে রেন্ডার (Supabase ফেচ)-এর জন্য একটি নিরাপদ পোল পর্যন্ত চেক */
    var tries = 0;
    var poll = setInterval(function () {
      tries += 1;
      sync();
      if (tries >= 20 || document.querySelector('.reader-tools[data-auvi-tools="1"]')) clearInterval(poll);
    }, 500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
