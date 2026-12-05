// Homepage v2 QA: per width checks + full-page screenshots, plus header,
// anchor, motion and no-JS behaviour. Local URLs only.
// Usage: node tools/qa/v2-qa.mjs <outJson> [--shots] [--only=a,b] [--widths=1440,390]
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { settle } from './settle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = 'http://127.0.0.1:9400';
const argv = process.argv.slice(2);
const outJson = argv.find((a) => !a.startsWith('--'));
const shots = argv.includes('--shots');
const arg = (k) => (argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1];
const only = arg('only')?.split(',') || ['a', 'b', 'c'];
const WIDTHS = (arg('widths') || '1440,1080,768,390,375').split(',').map(Number);
const HIDE_ADMIN = '#wpadminbar{display:none!important} html{margin-top:0!important} body.lgx2{--wp-admin--admin-bar--height:0px} html{scroll-behavior:auto!important}';
// Scroll like a reader (one viewport at a time) so IntersectionObserver reveals fire.
const readThrough = (page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += Math.round(innerHeight * 0.8)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = {};
for (const o of only) {
  const url = `${BASE}/option-${o}-v2/`;
  report[o] = { url, widths: {}, behaviour: {} };
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(240000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 160)));
    const resp = await page.goto(url, { waitUntil: 'load', timeout: 240000 });
    await page.addStyleTag({ content: HIDE_ADMIN });
    const broken = await settle(page);
    await readThrough(page);
    await page.waitForTimeout(700); // let reveals finish
    const m = await page.evaluate(() => {
      const hdr = document.getElementById('lgx2-header');
      const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const hidden = [...document.querySelectorAll('.lgx-reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length;
      const wraps = [...document.querySelectorAll('.lgx2-link, .lgx2-trigger, .lgx2-cta, .elementor-button')].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return e.querySelector('.elementor-button-text') ? e.querySelector('.elementor-button-text').getClientRects().length > 1 || e.getBoundingClientRect().height > 2.2 * lh + 40 : r.height > 2.2 * lh + 24; }).map((e) => e.innerText.trim());
      return {
        overflowX: document.documentElement.scrollWidth > innerWidth,
        wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && vis(e)).slice(0, 3).map((e) => e.tagName + '.' + String(e.className).slice(0, 40)),
        h1: document.querySelectorAll('h1').length,
        h1Text: document.querySelector('h1')?.innerText,
        h1Lines: (() => { const h = document.querySelector('h1'); return h ? Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) : 0; })(),
        headings: [...document.querySelectorAll('h1,h2,h3')].map((h) => h.tagName).join(''),
        headers: [...document.querySelectorAll('header')].filter(vis).length,
        navs: document.querySelectorAll('nav').length,
        mainNavs: document.querySelectorAll('nav[aria-label="Main"]').length,
        mains: document.querySelectorAll('main').length,
        forms: document.querySelectorAll('form').length,
        reviewIds: document.querySelectorAll('#website-review').length,
        workIds: document.querySelectorAll('#featured-work').length,
        compactNav: hdr ? getComputedStyle(hdr.querySelector('.lgx2-toggle')).display !== 'none' : null,
        headerHeight: hdr ? Math.round(hdr.getBoundingClientRect().height) : null,
        revealHidden: hidden,
        wrappedControls: wraps,
        robots: document.querySelector('meta[name=robots]')?.content ?? null,
        height: document.body.scrollHeight,
        imgsNoDims: [...document.querySelectorAll('main img')].filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).length,
      };
    });
    report[o].widths[w] = { status: resp.status(), ...m, brokenImages: broken, jsErrors: errors };
    if (shots && (w === 1440 || w === 390)) {
      const dir = path.join(root, 'previews', `option-${o}-v2`);
      mkdirSync(dir, { recursive: true });
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(dir, `homepage-${w === 1440 ? 'desktop' : 'mobile'}.jpg`), fullPage: true, type: 'jpeg', quality: 62 });
    }
    console.log(o, w, JSON.stringify({ status: resp.status(), overflow: m.overflowX, h1: m.h1, h1Lines: m.h1Lines, hidden: m.revealHidden, wraps: m.wrappedControls, broken: broken.length, js: errors.length }));
    await ctx.close();
  }
}
await browser.close();
if (outJson) writeFileSync(outJson, JSON.stringify(report, null, 1));
