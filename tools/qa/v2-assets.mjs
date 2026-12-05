// Capture original "Lugenix Concept" screenshots from the local mockup previews
// (Lugenix's own concept work) for the homepage-v2 portfolio and hero imagery.
// The admin bar and the mockup switcher header are hidden so crops show only the
// page body. Local URLs only.
// Usage: node tools/qa/v2-assets.mjs <outDir> [key ...]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { settle } from './settle.mjs';

const BASE = 'http://127.0.0.1:9400';
// key, page path, viewport, deviceScaleFactor, element to scroll to (top aligned) or y offset, clip height.
export const SHOTS = [
  { key: 'hero-desktop', path: '/option-c/', w: 1440, h: 960, dpr: 1, y: 0 },
  { key: 'hero-mobile', path: '/option-c/', w: 390, h: 780, dpr: 2, y: 0 },
  { key: 'work-construction', path: '/option-a/construction/', w: 1080, h: 720, dpr: 1.333, y: 0 },
  { key: 'work-review', path: '/option-b/', w: 1440, h: 960, dpr: 1, sel: '#request-review', dy: -40 },
  { key: 'walk-service', path: '/option-c/website-design-wordpress-development/', w: 1440, h: 960, dpr: 1, y: 0 },
  { key: 'walk-reading', path: '/option-c-idx-websites-and-seo-what-real-estate-agents-need-to-know/', w: 390, h: 780, dpr: 2, sel: 'h2', dy: -24 },
  { key: 'walk-inquiry', path: '/option-b/', w: 390, h: 780, dpr: 2, sel: '#request-review .fluentform, #request-review form', dy: -120 },
  { key: 'hero-alt', path: '/option-a/', w: 1440, h: 960, dpr: 1, y: 0 },
  { key: 'story-evaluate', path: '/option-c/construction/', w: 1440, h: 960, dpr: 1, y: 1740 },
];

const [outDir, ...only] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
for (const s of SHOTS.filter((x) => !only.length || only.includes(x.key))) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr });
  const page = await ctx.newPage();
  page.setDefaultTimeout(240000);
  await page.goto(BASE + s.path, { waitUntil: 'load', timeout: 240000 });
  await page.addStyleTag({ content: '#wpadminbar{display:none!important} html{margin-top:0!important} .lgx-preview-note{display:none!important} #site-header{display:none!important}' });
  await settle(page);
  const y = s.sel ? await page.evaluate(({ sel, dy }) => { const e = document.querySelector(sel); return e ? Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY + dy)) : 0; }, s) : s.y;
  await page.evaluate((yy) => scrollTo(0, yy), y);
  await page.waitForTimeout(400);
  const file = path.join(outDir, `v2-${s.key}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
  console.log(file, `${s.w * s.dpr}x${s.h * s.dpr}`, 'y=' + y);
  await ctx.close();
}
await browser.close();
