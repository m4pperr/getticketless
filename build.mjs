#!/usr/bin/env node
/* GetTicketless — static i18n build.
 *
 * Source of truth: src/pages/*.html (bilingual templates) + src/partials/*.html.
 * Output (committed, served as-is by Vercel): /fr/... and /en/... — one language per file.
 *
 * Template syntax
 *   <span lang="fr">…</span><span lang="en">…</span>   element kept only for its language
 *   [[texte fr||english text]]                           inline alternative (attributes, URLs)
 *   <!--#include name-->                                 inlines src/partials/name.html
 *   {{lang}} {{path}} {{alt}} {{home}} {{trust}} {{careers}} {{path.fr}} {{path.en}}
 *
 * Usage: node build.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const ORIGIN = "https://getticketless.com";
const LANGS = ["fr", "en"];

const PAGES = [
  { key: "home", src: "home.html", fr: "/fr/", en: "/en/" },
  { key: "trust", src: "trust.html", fr: "/fr/securite/", en: "/en/security/" },
  { key: "careers", src: "careers.html", fr: "/fr/carrieres/", en: "/en/careers/" },
];

const VOID = new Set(["meta", "link", "input", "img", "br", "hr", "source"]);
const ATTRS = String.raw`(?:\s+[\w:-]+(?:="[^"]*")?)*?`;
const LANG_TAG = new RegExp(String.raw`<([a-zA-Z][\w-]*)(${ATTRS})\s+lang="(fr|en)"(${ATTRS})\s*(/?)>`);

function include(html) {
  const re = /<!--#include ([\w-]+)-->/g;
  let prev;
  do {
    prev = html;
    html = html.replace(re, (_, name) => readFileSync(join(ROOT, "src/partials", name + ".html"), "utf8").trimEnd());
  } while (html !== prev);
  return html;
}

/* Index just past the closing tag matching an element whose opening tag ends at `from`. */
function findClose(html, tag, from) {
  const re = new RegExp(String.raw`<(/?)${tag}\b[^>]*>`, "g");
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { start: m.index, end: m.index + m[0].length };
  }
  throw new Error(`Unclosed <${tag} lang=…> near: ${html.slice(from - 80, from + 80)}`);
}

function filterLang(html, lang) {
  let m;
  while ((m = LANG_TAG.exec(html))) {
    const [open, tag, before, tagLang, after] = m;
    const openEnd = m.index + open.length;
    const keep = tagLang === lang;
    const otherAttrs = (before + after).trim();
    if (VOID.has(tag.toLowerCase())) {
      html = html.slice(0, m.index) + (keep ? `<${tag} ${otherAttrs}>` : "") + html.slice(openEnd);
      continue;
    }
    const close = findClose(html, tag, openEnd);
    if (!keep) {
      html = html.slice(0, m.index) + html.slice(close.end);
    } else if (tag === "span" && !otherAttrs) {
      html = html.slice(0, m.index) + html.slice(openEnd, close.start) + html.slice(close.end);
    } else {
      html = html.slice(0, m.index) + `<${tag}${otherAttrs ? " " + otherAttrs : ""}>` + html.slice(openEnd);
    }
  }
  return html;
}

function render(page, lang) {
  const other = lang === "fr" ? "en" : "fr";
  const route = key => PAGES.find(p => p.key === key)[lang];
  const tokens = {
    lang,
    path: page[lang],
    alt: page[other],
    "path.fr": page.fr,
    "path.en": page.en,
    origin: ORIGIN,
    home: route("home"),
    trust: route("trust"),
    careers: route("careers"),
  };
  let html = include(readFileSync(join(ROOT, "src/pages", page.src), "utf8"));
  html = html.replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, (_, fr, en) => (lang === "fr" ? fr : en));
  html = filterLang(html, lang);
  html = html.replace(/\{\{([\w.]+)\}\}/g, (all, k) => {
    if (!(k in tokens)) throw new Error(`Unknown token ${all} in ${page.src}`);
    return tokens[k];
  });
  if (/\slang="(fr|en)"/.test(html.replace(/<html lang="[a-z]+"/, ""))) throw new Error(`Leftover lang attribute in ${page.src} (${lang})`);
  return html;
}

for (const page of PAGES) {
  for (const lang of LANGS) {
    const out = join(ROOT, page[lang], "index.html");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, render(page, lang));
    console.log("built", page[lang]);
  }
}

/* sitemap.xml with hreflang alternates */
const today = new Date().toISOString().slice(0, 10);
const urls = PAGES.flatMap(page => LANGS.map(lang => `  <url>
    <loc>${ORIGIN}${page[lang]}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.key === "home" ? "weekly" : "monthly"}</changefreq>
    <priority>${page.key === "home" ? "1.0" : "0.7"}</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${ORIGIN}${page.fr}" />
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${page.en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${page.key === "home" ? "/" : page.fr}" />
  </url>`));
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`);
console.log("built /sitemap.xml");
