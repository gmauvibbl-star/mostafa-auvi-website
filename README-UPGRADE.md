# মোস্তফা অভির ওয়েবসাইট — ১১-দফা আপগ্রেড প্যাকেজ
# Mostafa Auvi Website — 11-Point Upgrade Package
v1.0 · 2026-12-17

---

## ১ · কী কী করা হয়েছে (১১-দফা চেকলিস্ট)

| # | চাহিদা | কী করা হয়েছে |
|---|--------|----------------|
| ১ | **বড় ভাষা সুইচার** | হোমপেজে হেডারের ডানে বড় গোল-পিল সুইচার (বাংলা / English, ১.০৫rem+, bold)। unified পৃষ্ঠাগুলোর `.auvi-hd-lang` বড় করা হয়েছে — সক্রিয় ভাষা সোনালি পিলে। posts.html-এর পুরনো ডুপ্লিকেট সুইচবার সরানো হয়েছে। |
| ২ | **ডান পাশে শেয়ার আইকন** (Neil Gaiman স্টাইল) | প্রতিটি পৃষ্ঠায় ডান প্রান্তে উল্লম্ব শেয়ার-রেল: Facebook, X, WhatsApp, Email, লিংক-কপি। মোবাইলে নিচে অনুভূমিক বার হয়। লেবেল ভাষা-সচেতন। |
| ৩ | **আল্পনা অলংকরণ সব পৃষ্ঠায়** | `main`-এর শুরুতে আল্পনা-বর্ডার, ফুটারের উপরে ফুলকি, সেকশন-শিরোনামের নিচে ডিভাইডার, বই-কার্ড ও চন্দ্রদ্বীপ প্যানেলে কোণ-পাখা, পাঠ-পার্শ্ববারে স্প্রিগ। হোমপেজেও একই সেট। আগের `alpona.css` কার্যত অনাথ ছিল (পুরনো সেলেক্টরের শিকার) — এখন বর্তমান মার্কআপ অনুযায়ী পুনর্লিখিত। |
| ৪ | **সুন্দর ও পাঠযোগ্য ফন্ট** | বাংলা: Noto Serif Bengali (শিরোনাম) + Hind Siliguri (বডি, ১৭px); ইংরেজি: Newsreader + Inter (১৬.৫px)। unified পৃষ্ঠায় theme.js-এর readability.css আগের মতোই চলছে। |
| ৫ | **ফুটার চওড়া নয় + Dashboard ডানে** | ফুটার কমপ্যাক্ট (২২px প্যাডিং); ডান প্রান্তে সোনালি **ড্যাশবোর্ড** লিংক (dashboard.html)। JS যেকোনো পৃষ্ঠার ফুটারে লিংকটি যোগ করে; footer নেই এমন পৃষ্ঠায় স্লিম ফুটার-বার তৈরি হয়। |
| ৬ | **পাঠের প্রস্থ A4-এর চেয়ে সামান্য চওড়া** | `.article-body` / `.a4-body` এখন ৯০০px-এ লক (A4 ≈ ৭৯৪px এর +১৩%)। |
| ৭ | **শুধু লেখার শিরোনাম লাল** | প্রবন্ধ/গল্পের মূল শিরোনাম (`main > h1`, `.a4-title`) ও হোমপেজের "সাম্প্রতিক লেখা"-র কার্ড-শিরোনাম লাল (#8A1818; নাইট-মোডে #e0908f)। বডি টেক্সট, সেকশন-শিরোনাম, বইয়ের নাম — কিছুই লাল নয়। |
| ৮ | **পাঠের সময় ডানে অন্য লেখার তালিকা** | read.html-এ "Further Reading" আগের মতো চলছে; সব standalone লেখা পৃষ্ঠায় "আরও পড়ুন" পার্শ্ববার এখন **ভাষা-সংগত** (নিচে দেখুন)। |
| ৯ | **ভাষা-সংগতি** | ইংরেজি পৃষ্ঠায় আর বাংলা লিংক নেই: `auvi-upgrade.js` পেজের ভাষা বুঝে (i) পার্শ্ববারের লিংক সেই ভাষার লেখায় বদলায়, (ii) হেডার/ফুটারের লিংকে সঠিক `?lang=` / `-en` ভ্যারিয়েন্ট বসায়, (iii) bn↔en লেখা-জোড়ার ম্যাপিং ব্যবহার করে। ভাষা-সুইচারের নিজের লিংক কখনো রিরাইট হয় না। |
| ১০ | **হেডারে ডানে চাঁদ (নাইট-মোড)** | হোমপেজে theme.js + টগল-স্লট যোগ করা হয়েছে — চাঁদ/সূর্য বোতাম সব পৃষ্ঠার হেডারের ডানে। সেটিং `auvi-theme` কী-তে সংরক্ষিত (সব পৃষ্ঠায় একই), OS-পছন্দও সম্মানিত। হোমপেজের নিজস্ব ডার্ক-ভ্যারিয়েবল সম্পূরক CSS-এ যোগ করা হয়েছে। |
| ১১ | **আন্তর্জাতিক মানের উন্নতি** | skip-link, aria-label, reduced-motion সম্মান, ফোকাস-মোডে শেয়ার-রেল লুকায়, সব পৃষ্ঠায় ধারাবাহিক টোকেন, নির্ভরযোগ্য ডার্ক-মোড ফ্ল্যাশ-প্রতিরোধ (inline snippet যেসব পৃষ্ঠায় ছিল না সেগুলোতেও)। |

## ২ · হিরো ব্যানার সমস্যার সমাধান

- **মাথা কাটা সমস্যা**: আগের `hero-banner-en/bn.jpeg` ছবিতে হেডার (লোগো, মেনু, শেয়ার আইকন) **ছবির ভেতরেই বেক করা** ছিল; বিভিন্ন স্ক্রিনে cover-crop হলে উপরের অংশ—মাথাসহ—কেটে যেত।
- **সমাধান**: নতুন হোমপেজে হিরো এখন CSS + আলাদা প্রতিকৃতি (`assets/img/author-portrait.jpg`) দিয়ে তৈরি — `object-position: 50% 8%`, aspect 3:4; মাথা **সব স্ক্রিনে পুরো দৃশ্যমান** (যাচাইকৃত)। পয়েন্ট-ভিত্তিক লেখা আগের মতোই আছে, উন্নত কনট্রাস্টসহ।
- **ডাবল-হেড ছবিগুলো এখন আর কোথাও ব্যবহৃত হচ্ছে না।** চাইলে রিপোজিটরি থেকে মুছে দিতে পারেন (ঐচ্ছিক):
  - `assets/img/Hero banar update en.jpeg`
  - `assets/img/hero banar bangla update bn.jpeg`
  - `hero-banner-en.jpeg`, `hero-banner-bn.jpeg` (রুট)
  - `assets/img/hero-banner-en.jpeg`, `assets/img/hero-banner-bn.jpeg`
  - `mockup-full-en.jpeg`, `mockup-full-bn.jpeg` (রুট ও assets/img-এ)
  - `assets/img/hero-final.webp En.png`, `assets/img/hero-final.webp ban.png` (একই ফাইল দুই নামে)
  - `assets/img/hero-banner.png` (3.2MB), `assets/img/banner_en.png`, `assets/img/banner_bn.png` (2.7MB)
  > মোছার আগে চাইলে এক কপি ব্যাকআপ রাখুন। এগুলো ছাড়া কোনো পৃষ্ঠা এখন ভাঙবে না।

## ৩ · কীভাবে ডেপ্লয় হলো (রিপোজিটরির বর্তমান অবস্থা)

**নতুন ফাইল (2):**
- `assets/css/auvi-upgrade.css` — ১১-দফার স্টাইল স্তর
- `assets/js/auvi-upgrade.js` — ভাষা-সংগতি, শেয়ার-রেল, পার্শ্ববার, ফুটার, নাইট-মোড বুস্টার (৩২টি লেখার দ্বিভাষিক সূচি এমবেড করা)

**লোডার বুটস্ট্র্যাপ যুক্ত হয়েছে (3):** `assets/js/theme.js`, `assets/js/reader-sidebar.js`, `assets/js/reader-comments.js` — যেসব পৃষ্ঠায় স্ট্যাটিক ট্যাগ নেই, লোডার পেজ-লোডে নিজেই `auvi-upgrade.css` + `auvi-upgrade.js` যোগ করে দেয়। ফলাফল স্ট্যাটিক ট্যাগের মতোই; ডাবল-লোড গার্ড আছে, তাই দুই পদ্ধতি একসাথেও নিরাপদ। `dashboard.html` ও লিগ্যাসি `en.html` লোডার ইচ্ছাকৃতভাবে বাদ দেয়।

**স্ট্যাটিকভাবে আপগ্রেড হয়েছে (10 পৃষ্ঠা):** `index.html`, `index-en.html`, `404.html`, `posts/index.html` এবং ৫টি স্বল্প-JS লেখা (`hemingway-love-war…`, `বাংলার-কৃষক…`, `sarala-erendira…`, `Innocent-Er-ndira…`, `history-of-bengal…`)।

**লোডার-কভার হওয়া পৃষ্ঠা (৩৯+):** বাকি সব — `read.html`, `posts.html`, `about*`, `subscribe*`, `privacy*`, `books/` ৩টি এবং `posts/`-এর ৩০টি লেখা।

**একটি পৃষ্ঠা ম্যানুয়াল প্রয়োজন:** `posts/bajpakhir-punorjonmo.html` (৩.০MB — ওয়ার্ড-পেস্ট ইনলাইন-স্টাইলের কারণে ফাইলটি বিশাল)। GitHub ওয়েব ইন্টারফেসে এই ৩টি লাইন যোগ করুন (অথবা zip-এর ফাইলটি আপলোড করুন):
1. `</title>`-এর ঠিক পরে: `<script>try{var t=localStorage.getItem('auvi-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}</script>`
2. `</head>`-এর ঠিক আগে: `<link rel="stylesheet" href="../assets/css/auvi-upgrade.css?v=1.0" />`
3. `</body>`-এর ঠিক আগে: `<script src="../assets/js/auvi-upgrade.js?v=1.0" defer></script>`

## ৪ · কমিট ও ডেপ্লয়

GitHub Pages স্বয়ংক্রিয়ভাবে ডেপ্লয় করে (১–২ মিনিট)। ক্যাশ সমস্যা হলে Ctrl+Shift+R (হার্ড রিফ্রেশ) দিন — `?v=1.0` কোয়েরি ভার্সনিং যোগ করা আছে।

## ৫ · নোট ও সীমাবদ্ধতা

- **read.html-এর পার্শ্ববার**: হেডিং ভাষা-সচেতন, তবে কার্ডের শিরোনাম read.html-এর নিজস্ব ডেটাবেস-লজিক থেকে আসে — বাংলা-only লেখা কার্ডে বাংলা শিরোনামই থাকবে। এটি পেজের নিজস্ব লজিক; পরে চাইলে সেটিও ভাষা-ফিল্টার করা যাবে।
- `dashboard.html`, `supabase/`, `sw.js`, `sitemap.xml` — অপরিবর্তিত (প্রশাসনিক/কনফিগ ফাইল)।
- `en.html` (২.১MB পুরনো one-pager) — কোথাও লিংক করা নেই (orphan); স্পর্শ করা হয়নি। চাইলে মুছে দিতে পারেন।
- নাইট-মোড রঙ পরিবর্তনের পর কোনো পৃষ্ঠা যদি আটকে যায়, শুধু চাঁদ-বোতামে ক্লিক করলেই আগের অবস্থায় ফেরে।

---

## EN summary

This package implements all 11 requested improvements site-wide (EN + BN): a large prominent language switcher; a Neil Gaiman–style vertical share rail on the right; alpona ornamentation on every page; harmonised readable typography; a compact footer with a Dashboard link on the right; a reading column slightly wider than A4 (900px); red colour reserved for article titles only; a language-consistent reading sidebar; full language-consistency link fixing; a moon-shaped dark-mode toggle in the header; and general accessibility/polish improvements. The hero head-cropping issue is fixed by using the standalone author portrait (head always fully visible) instead of the baked-header banner JPEGs — the old banner/mockup images are now unused and safe to delete from the repo.
