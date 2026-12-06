// Page shell: <head>, top navigation, sidebar, table of contents and footer.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { ANALYTICS, MILESTONE, SITE, SOCIAL, SUPPORT } from '../site.config.mjs';
import { UI } from '../content/ui.mjs';
import { esc, rel } from './html.mjs';
import { icon, logo } from './icons.mjs';
import { jsonLd, pageTitle } from './seo.mjs';

/** Google's hosts for Analytics 4: the gtag script, and where it sends page views. */
const GA_SCRIPT = 'https://www.googletagmanager.com';
const GA_COLLECT = [
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
];
const ga = ANALYTICS.measurementId !== '';

/**
 * Content Security Policy. GitHub Pages can't send headers, so it goes in a <meta> tag. Only our
 * own scripts run (no inline script), plus Google Analytics when ANALYTICS is set; the playground
 * worker comes from this site, and the only network requests allowed are Analytics page views.
 */
const CSP = [
  "default-src 'none'",
  ga ? `script-src 'self' ${GA_SCRIPT}` : "script-src 'self'",
  "worker-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  ga ? `img-src 'self' data: ${GA_COLLECT.join(' ')}` : "img-src 'self' data:",
  "manifest-src 'self'",
  ga ? `connect-src ${GA_COLLECT.join(' ')}` : "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

// Geist for text, Red Hat Display for headings, Geist Mono for code, Noto Sans Bengali for Assamese.
const FONTS =
  'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Red+Hat+Display:ital,wght@0,500;0,700;1,500;1,700&family=Geist+Mono:wght@400;500&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Instrument+Serif:ital@1&display=swap';

const ROOT = new URL('../', import.meta.url);
const fingerprints = new Map();

/**
 * URL of a static asset with a content hash (`assets/site.js?v=1a2b3c4d`), so browsers fetch the
 * new file after a deploy instead of a stale cached copy.
 */
function asset(page, path) {
  if (!fingerprints.has(path)) {
    const source = path === 'assets/styles.css' ? 'styles.css' : `dist/${path}`;
    const file = new URL(source, ROOT);
    const hash = existsSync(file)
      ? createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)
      : 'dev';
    fingerprints.set(path, hash);
  }
  return `${rel(page.url, path)}?v=${fingerprints.get(path)}`;
}

/** Path of a page in the other language. */
export function otherLangPath(path, lang) {
  return lang === 'en' ? `as/${path}` : path.replace(/^as\//, '');
}

/**
 * The downloads milestone (MILESTONE in site.config.mjs): a thin bar above the top menu, and a
 * popup kept in a <template> that site.js opens once (src/client/milestone.ts), in English on every page. Closing the bar
 * is remembered; theme.js hides it before the page paints, so it doesn't flash.
 */
function announceBar(page, lang) {
  if (MILESTONE.id === '') return '';
  const t = UI.en.milestone;
  const install = rel(page.url, lang === 'as' ? 'as/learn/installation/' : 'learn/installation/');
  return `<div class="announce" data-announce lang="en">
  <div class="announce-inner">
    <span class="announce-chip">${esc(t.chip)}</span>
    <p class="announce-text">${t.bar(esc(MILESTONE.total))}</p>
    <a class="announce-cta" href="${install}">${esc(t.barCta)} <span aria-hidden="true">→</span></a>
  </div>
  <button class="announce-close" type="button" data-announce-close aria-label="${esc(t.close)}">${icon('close')}</button>
</div>`;
}

function milestoneDialog(page, lang) {
  if (MILESTONE.id === '') return '';
  const t = UI.en.milestone;
  const prefix = lang === 'as' ? 'as/' : '';
  const sum = MILESTONE.parts.reduce((n, p) => n + p.count, 0);
  // The breakdown bar is an SVG (the CSP allows no inline styles), drawn at build time.
  let x = 0;
  const segments = MILESTONE.parts
    .map((p, i) => {
      const w = Math.max(6, (p.count / sum) * 1000);
      const rect = `<rect class="ms-seg-${i}" x="${x.toFixed(1)}" y="0" width="${Math.max(0, w - 6).toFixed(1)}" height="12" rx="6"/>`;
      x += w;
      return rect;
    })
    .join('');
  const legend = MILESTONE.parts
    .map(
      (p, i) =>
        `<li><span class="ms-dot ms-seg-${i}" aria-hidden="true"></span><span class="ms-leg-name">${esc(p.name)}<small>${esc(p.note)}</small></span><span class="ms-leg-num">${p.count.toLocaleString('en-US')}</span></li>`,
    )
    .join('');
  const features = t.features
    .map(
      ([ic, title, text]) =>
        `<li><span class="ms-ficon" aria-hidden="true">${icon(ic)}</span><span><strong>${esc(title)}</strong><span>${esc(text)}</span></span></li>`,
    )
    .join('');
  return `<template id="milestone-template">
<dialog class="ms" aria-labelledby="ms-title" lang="en" tabindex="-1">
  <div class="ms-card">
    <div class="ms-side">
      <div class="ms-brand">${logo(28)}<span>asomiya</span></div>
      <div class="ms-hero">
        <p class="ms-hero-label">${esc(t.heroLabel)}</p>
        <p class="ms-hero-num">${esc(MILESTONE.total)}</p>
        <p class="ms-hero-sub">${esc(t.heroSub(MILESTONE.launched))}</p>
      </div>
      <div class="ms-split">
        <svg class="ms-bar" viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">${segments}</svg>
        <ul class="ms-legend">${legend}</ul>
      </div>
    </div>
    <div class="ms-main">
      <button class="ms-close" type="button" data-ms-close aria-label="${esc(t.close)}">${icon('close')}</button>
      <p class="ms-eyebrow"><span aria-hidden="true"></span>${esc(t.eyebrow)}</p>
      <h2 class="ms-title" id="ms-title">${t.title}</h2>
      <p class="ms-text">${esc(t.text)}</p>
      <ul class="ms-features">${features}</ul>
      <div class="ms-actions">
        <a class="ms-cta" href="${rel(page.url, `${prefix}learn/installation/`)}" data-ms-go>${esc(t.cta)} <span aria-hidden="true">→</span></a>
        <a class="ms-link" href="${rel(page.url, `${prefix}lessons/`)}" data-ms-go>${esc(t.secondary)}</a>
      </div>
      <p class="ms-source">${esc(t.source(MILESTONE.countedOn))}</p>
    </div>
  </div>
</dialog>
</template>`;
}

function navLinks(page, lang) {
  const t = UI[lang];
  const prefix = lang === 'as' ? 'as/' : '';
  const items = [
    ['learn', `${prefix}learn/`, t.nav.learn],
    ['lessons', `${prefix}lessons/`, t.nav.lessons, t.newTag],
    ['reference', `${prefix}reference/`, t.nav.reference],
    ['playground', `${prefix}playground/`, t.nav.playground],
    ['extension', `${prefix}extension/`, t.nav.extension],
    ['ai', `${prefix}ai/`, t.nav.ai],
    ['community', `${prefix}community/`, t.nav.community],
    ['join', `${prefix}join/`, t.nav.join],
  ];
  return items
    .map(
      ([section, href, label, tag]) =>
        `<a href="${rel(page.url, href)}"${page.section === section ? ' aria-current="page"' : ''}>${esc(label)}${tag ? `<span class="nav-new">${esc(tag)}</span>` : ''}</a>`,
    )
    .join('');
}

function header(page, lang) {
  const t = UI[lang];
  const home = rel(page.url, lang === 'as' ? 'as/' : '');
  const other = rel(page.url, otherLangPath(page.basePath, lang));
  return `<header class="topnav">
  <div class="topnav-inner">
    <button class="icon-btn menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="drawer" aria-label="${esc(t.menu)}">${icon('menu')}</button>
    <a class="brand" href="${home}" aria-label="Asomiya — ${esc(t.homeLabel)}">
      ${logo(34)}
      <span class="brand-name">asomiya</span>
      <span class="brand-version">${esc(SITE.version)}</span>
    </a>
    <nav class="topnav-links" aria-label="${esc(t.mainNav)}">${navLinks(page, lang)}</nav>
    <div class="topnav-actions">
      <a class="btn btn-secondary btn-nav" href="${rel(page.url, lang === 'as' ? 'as/learn/' : 'learn/')}">${esc(t.quickstart)}</a>
      <a class="btn btn-primary btn-nav" href="${rel(page.url, lang === 'as' ? 'as/learn/installation/' : 'learn/installation/')}">${esc(t.install)}</a>
      <a class="lang-switch" href="${other}" hreflang="${lang === 'en' ? 'as' : 'en'}" lang="${lang === 'en' ? 'as' : 'en'}" title="${esc(t.switchLangTitle)}">${icon('globe')}<span>${esc(t.switchLang)}</span></a>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="${esc(t.toggleTheme)}" title="${esc(t.toggleTheme)}">${icon('sun', 'icon-sun')}${icon('moon', 'icon-moon')}</button>
      <a class="icon-btn" href="${SITE.repo}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icon('github')}</a>
    </div>
  </div>
</header>`;
}

/** Docs sidebar: grouped links of one section. */
export function sidebar(page, lang, groups) {
  return groups
    .map(
      (group) => `<div class="side-group">
  <p class="side-title">${esc(group.title[lang])}</p>
  <ul>${group.pages
    .map(
      (p) =>
        `<li><a href="${rel(page.url, p.localUrl(lang))}"${p.id === page.id ? ' aria-current="page"' : ''}>${esc(p.title[lang])}</a></li>`,
    )
    .join('')}</ul>
</div>`,
    )
    .join('');
}

function drawer(page, lang, groups) {
  const t = UI[lang];
  return `<div class="drawer" id="drawer">
  <nav class="drawer-nav" aria-label="${esc(t.mainNav)}">${navLinks(page, lang)}</nav>
  ${groups.length > 0 ? `<div class="drawer-side">${sidebar(page, lang, groups)}</div>` : ''}
</div>`;
}

function footer(page, lang, sections) {
  const t = UI[lang];
  const col = (title, links) =>
    `<div><p class="foot-title">${esc(title)}</p><ul>${links
      .map(
        ([label, href, external]) =>
          `<li><a href="${external ? href : rel(page.url, href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}</a></li>`,
      )
      .join('')}</ul></div>`;
  const socials = Object.entries(SOCIAL)
    .filter(([, url]) => url !== '')
    .map(
      ([name, url]) =>
        `<a class="icon-btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer me" aria-label="${esc(name)}">${icon(name)}</a>`,
    )
    .join('');
  return `<footer class="footer">
  <div class="footer-inner">
    <div class="foot-brand">
      <a class="brand" href="${rel(page.url, lang === 'as' ? 'as/' : '')}">${logo(34)}<span class="brand-name">asomiya</span></a>
      <p>${esc(t.footerTagline)}</p>
      <div class="socials">${socials}</div>
      <a class="support-card" href="${esc(SUPPORT.coffee)}" target="_blank" rel="noopener noreferrer"><span class="support-key" aria-hidden="true">${icon('coffee')}</span><span class="support-text"><strong>${esc(t.coffee)}</strong><span>${esc(t.coffeeNote)}</span></span></a>
    </div>
    ${sections
      .map((s) =>
        col(
          s.title[lang],
          s.pages.slice(0, 6).map((p) => [p.title[lang], p.localUrl(lang)]),
        ),
      )
      .join('')}
    ${col(t.footMore, [
      [t.nav.lessons, lang === 'as' ? 'as/lessons/' : 'lessons/', false],
      [t.joinUs, lang === 'as' ? 'as/join/' : 'join/', false],
      [t.extension, lang === 'as' ? 'as/extension/' : 'extension/', false],
      [t.aiFoot, lang === 'as' ? 'as/ai/' : 'ai/', false],
      ['GitHub', SITE.repo, true],
      ['npm', SITE.npm, true],
      [t.coffee, SUPPORT.coffee, true],
      [t.changelog, `${SITE.repo}/blob/main/CHANGELOG.md`, true],
      [t.security, `${SITE.repo}/blob/main/SECURITY.md`, true],
    ])}
  </div>
  <div class="footer-bottom">
    <p>${t.copyright(new Date().getFullYear())}${ga ? ` ${t.privacy}` : ''}</p>
    <p>${t.madeWith}</p>
  </div>
  <div class="foot-mark" aria-hidden="true" data-reveal><span>asomiya</span></div>
</footer>`;
}

function toc(page, lang, entries) {
  if (entries.length < 2) return '';
  return `<aside class="toc" aria-label="${esc(UI[lang].onThisPage)}">
  <p class="toc-title">${esc(UI[lang].onThisPage)}</p>
  <ul>${entries
    .map((e) => `<li class="toc-${e.level}"><a href="#${e.id}">${e.text}</a></li>`)
    .join('')}</ul>
</aside>`;
}

function pager(page, lang, prev, next) {
  if (prev === undefined && next === undefined) return '';
  const t = UI[lang];
  const card = (p, dir) =>
    p === undefined
      ? '<span></span>'
      : `<a class="pager-${dir}" href="${rel(page.url, p.localUrl(lang))}"><span>${esc(dir === 'prev' ? t.previous : t.next)}</span><strong>${esc(p.title[lang])}</strong></a>`;
  return `<nav class="pager" aria-label="${esc(t.pagination)}">${card(prev, 'prev')}${card(next, 'next')}</nav>`;
}

/**
 * A full HTML document.
 * @param {object} o
 */
export function renderPage({
  page,
  lang,
  body,
  tocEntries,
  groups,
  sections,
  prev,
  next,
  scriptDefault,
}) {
  const t = UI[lang];
  const title = pageTitle(page, lang);
  const description = page.description[lang];
  const canonical = `${SITE.url}/${page.url}`;
  const alternates = ['en', 'as']
    .map(
      (l) =>
        `<link rel="alternate" hreflang="${l}" href="${SITE.url}/${l === 'en' ? page.basePath : `as/${page.basePath}`}" />`,
    )
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE.url}/${page.basePath}" />`)
    .join('\n    ');
  const notFound = page.id === 'not-found';
  const layout = page.layout ?? 'docs';
  let main;
  if (layout === 'docs') {
    main = `<div class="docs">
  <aside class="sidebar" aria-label="${esc(t.sectionNav)}">${sidebar(page, lang, groups)}</aside>
  <article class="article">
    ${page.eyebrow ? `<p class="eyebrow">${esc(page.eyebrow[lang])}</p>` : ''}
    <h1>${esc(page.title[lang])}</h1>
    ${page.intro ? `<p class="lead">${page.intro[lang]}</p>` : ''}
    ${body}
    ${pager(page, lang, prev, next)}
    <p class="edit-link"><a href="${SITE.repo}/tree/main/website" target="_blank" rel="noopener noreferrer">${icon('github')} ${esc(t.editOnGithub)}</a></p>
  </article>
  ${toc(page, lang, tocEntries)}
</div>`;
  } else {
    main = body;
  }
  const scripts = [`<script src="${asset(page, 'assets/site.js')}" defer></script>`];
  if (layout === 'playground') {
    scripts.push(`<script src="${asset(page, 'assets/playground.js')}" defer></script>`);
  }
  // Pages with a script of their own after the playground's (the lessons page).
  for (const name of page.scripts ?? []) {
    scripts.push(`<script src="${asset(page, `assets/${name}.js`)}" defer></script>`);
  }
  return `<!doctype html>
<html lang="${lang}" data-script="${scriptDefault}"${MILESTONE.id === '' ? '' : ` data-milestone="${esc(MILESTONE.id)}"`}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta http-equiv="Content-Security-Policy" content="${CSP}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    ${ga ? `<meta name="ga-measurement-id" content="${esc(ANALYTICS.measurementId)}" />` : ''}
    ${
      notFound
        ? '<meta name="robots" content="noindex" />'
        : `<link rel="canonical" href="${canonical}" />
    ${alternates}`
    }
    <script type="application/ld+json">${jsonLd(page, lang)}</script>
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Asomiya" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${SITE.url}/${page.ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(title)}" />
    <meta property="og:locale" content="${lang === 'as' ? 'as_IN' : 'en_US'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SITE.url}/${page.ogImage}" />
    <meta name="theme-color" content="#fafaf9" />
    <link rel="icon" href="${rel(page.url, 'favicon.ico')}" sizes="any" />
    <link rel="icon" href="${rel(page.url, 'favicon.svg')}" type="image/svg+xml" />
    <link rel="icon" href="${rel(page.url, 'icon-48.png')}" type="image/png" sizes="48x48" />
    <link rel="icon" href="${rel(page.url, 'icon-192.png')}" type="image/png" sizes="192x192" />
    <link rel="apple-touch-icon" href="${rel(page.url, 'apple-touch-icon.png')}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="${FONTS}" />
    <link rel="stylesheet" href="${asset(page, 'assets/styles.css')}" />
    <script src="${asset(page, 'assets/theme.js')}"></script>
    ${scripts.join('\n    ')}
  </head>
  <body class="layout-${layout}">
    <a class="skip" href="#main">${esc(t.skip)}</a>
    ${layout === 'playground' ? '' : announceBar(page, lang)}
    ${header(page, lang)}
    ${drawer(page, lang, layout === 'docs' ? groups : [])}
    <main id="main">${main}</main>
    ${layout === 'playground' ? '' : footer(page, lang, sections)}
    ${layout === 'playground' ? '' : milestoneDialog(page, lang)}
  </body>
</html>
`;
}
