/**
 * Generate a Google sitemap from the site's public, published Supabase posts.
 * Runs in GitHub Actions; never exposes draft or private content.
 */
const SITE = "https://gmauvibbl-star.github.io/mostafa-auvi-website";
const SUPABASE_URL = "https://voswrndbxrsaqfzwffhh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lsz4V4nlZIbrFKi43YhOEg_m_pf0E5I";
const PAGE_SIZE = 1000;

function xmlEscape(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}
function dateOnly(value) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}
function safeSlug(value) {
  // Keep Unicode letters/numbers (Bengali slugs) exactly like
  // scripts/generate-static-articles.mjs so sitemap URLs always match
  // the generated static filenames.
  const slug = String(value || "").trim().normalize("NFC")
    .replace(/[^\p{L}\p{N}\p{M}._-]/gu, "-").replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) throw new Error(`Cannot generate a sitemap URL from slug: ${value}`);
  return slug;
}
function articleUrl(post) {
  return `${SITE}/posts/${safeSlug(post.slug)}.html`;
}

async function fetchPublishedPosts() {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    // This narrowly scoped SECURITY DEFINER RPC returns only public sitemap
    // fields for published posts. It avoids granting anon access to admin_users.
    const url = new URL("/rest/v1/rpc/get_sitemap_published_posts", SUPABASE_URL);
    const response = await fetch(url, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        "Range-Unit": "items",
        Range: `${offset}-${offset + PAGE_SIZE - 1}`
      },
      body: "{}"
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(
        `Supabase sitemap RPC failed (${response.status}). ` +
        `Confirm migration 20261105_sitemap_public_rpc.sql has been run in Supabase SQL Editor. ${detail.slice(0, 500)}`
      );
    }
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error("Supabase sitemap RPC returned an unexpected response.");
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return rows.filter(p => p && typeof p.slug === "string" && p.slug.trim()
    && (p.language === "bn" || p.language === "en"));
}

function buildSitemap(posts) {
  // Static pages: Bengali/English pairs keep reciprocal hreflang alternates.
  const SITE_PAIRS = [
    { bn: SITE + "/", en: SITE + "/index-en.html" },
    { bn: SITE + "/about.html", en: SITE + "/about-en.html" },
    { bn: SITE + "/privacy.html", en: SITE + "/privacy-en.html" },
    { bn: SITE + "/subscribe.html", en: SITE + "/subscribe-en.html" }
  ];
  const staticUrls = [
    SITE + "/",
    SITE + "/index-en.html",
    SITE + "/posts.html",
    SITE + "/about.html",
    SITE + "/about-en.html",
    SITE + "/privacy.html",
    SITE + "/privacy-en.html",
    SITE + "/subscribe.html",
    SITE + "/subscribe-en.html",
    SITE + "/posts/",
    // Individual book pages (Book SEO).
    SITE + "/books/bajpakhir-punorjonmo.html",
    SITE + "/books/cs-khotiyan-o-ekti-mamlar-itibrityo.html",
    SITE + "/books/beraler-quarantine.html"
  ];
  const pairByLoc = new Map();
  for (const pair of SITE_PAIRS) {
    pairByLoc.set(pair.bn, pair); pairByLoc.set(pair.en, pair);
  }
  const staticEntries = staticUrls.map(loc => ({ loc, pair: pairByLoc.get(loc) }));
  const articleEntries = posts.map(post => ({
    loc: articleUrl(post),
    lastmod: dateOnly(post.updated_at || post.published_at),
    post
  }));

  // Add reciprocal language alternates only when both translations share group_id.
  const groups = new Map();
  for (const entry of articleEntries) {
    const group = entry.post.group_id;
    if (!group) continue;
    if (!groups.has(group)) groups.set(group, {});
    groups.get(group)[entry.post.language] = entry.loc;
  }
  for (const entry of articleEntries) {
    const pair = entry.post.group_id ? groups.get(entry.post.group_id) : null;
    entry.alternates = pair && pair.bn && pair.en ? pair : null;
  }

  // Curated Chandradwip articles are published as standalone crawlable HTML.
  const staticArticles = [
    "chandradwip-writing",
    "chandradwip-characters",
    "chandradwip-settlement"
  ].map(slug => ({ loc: `${SITE}/posts/${slug}.html` }));

  const entries = [...staticEntries, ...staticArticles, ...articleEntries];
  const seen = new Set();
  const unique = entries.filter(entry => {
    if (seen.has(entry.loc)) return false;
    seen.add(entry.loc);
    return true;
  });

  const body = unique.map(entry => {
    // Percent-encode non-ASCII (e.g. Bengali filenames) for sitemap <loc> per spec.
    const encodedLoc = encodeURI(entry.loc);
    const lines = ["  <url>", `    <loc>${xmlEscape(encodedLoc)}</loc>`];
    if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    const pair = entry.pair || entry.alternates;
    if (pair && pair.bn && pair.en) {
      lines.push(`    <xhtml:link rel="alternate" hreflang="bn" href="${xmlEscape(encodeURI(pair.bn))}" />`);
      lines.push(`    <xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(encodeURI(pair.en))}" />`);
    }
    lines.push("  </url>");
    return lines.join("\n");
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

const posts = await fetchPublishedPosts();
if (posts.length === 0) {
  throw new Error(
    "Supabase returned zero published posts. Refusing to overwrite sitemap.xml; " +
    "check the sitemap RPC migration and published rows."
  );
}
const xml = buildSitemap(posts);
await import("node:fs/promises").then(fs => fs.writeFile("sitemap.xml", xml, "utf8"));
console.log(`Generated sitemap.xml: ${13} static URLs, 3 Chandradwip articles, ${posts.length} published bilingual post records.`);
