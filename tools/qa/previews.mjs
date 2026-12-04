// Responsive QA + preview screenshots for every layout in docs/preview-urls.json.
// For each layout and width (1440, 1080, 768, 390, 375): horizontal overflow,
// H1 count, broken images, robots meta. Saves full-page JPEGs at 1440 (desktop)
// and 390 (mobile) to previews/option-x/<page>-{desktop,mobile}.jpg.
// Usage: node previews.mjs [--no-shots]   -> JSON report on stdout (local site only)
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { settle } from './settle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const shots = !process.argv.includes('--no-shots');
const WIDTHS = [1440, 1080, 768, 390, 375];
const rows = JSON.parse(readFileSync(path.join(root, 'docs/preview-urls.json'), 'utf8'));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = [];
for (const r of rows) {
  if (!/^http:\/\/127\.0\.0\.1:9400\//.test(r.url)) throw new Error('local URLs only: ' + r.url);
  const res = { option: r.option, page: r.page, url: r.url, widths: {} };
  for (const w of WIDTHS) {
    // Logged-out context: what a reviewer sees, without the admin bar.
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
page.setDefaultTimeout(240000); page.setDefaultNavigationTimeout(240000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 160)));
    const resp = await page.goto(r.url, { waitUntil: 'load', timeout: 120000 });
    const broken = await settle(page);
    const m = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > innerWidth,
      wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed').slice(0, 3).map((e) => e.className.toString().slice(0, 50)),
      h1: document.querySelectorAll('h1').length,
      robots: document.querySelector('meta[name=robots]')?.content ?? null,
      height: document.body.scrollHeight,
    }));
    res.widths[w] = { status: resp.status(), ...m, brokenImages: broken, jsErrors: errors };
    if (shots && (w === 1440 || w === 390)) {
      const dir = path.join(root, 'previews', `option-${r.option}`);
      mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${r.page}-${w === 1440 ? 'desktop' : 'mobile'}.jpg`), fullPage: true, type: 'jpeg', quality: 62 });
    }
    await ctx.close();
  }
  report.push(res);
  console.error(`[qa] ${r.option} ${r.page}: ` + WIDTHS.map((w) => `${w}:${res.widths[w].overflowX ? 'OVERFLOW' : 'ok'}/h1=${res.widths[w].h1}/img=${res.widths[w].brokenImages.length}`).join(' '));
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
