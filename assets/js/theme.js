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
