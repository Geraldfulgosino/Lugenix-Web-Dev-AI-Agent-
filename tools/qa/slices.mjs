// Review helper: capture a page as consecutive viewport-height slices.
// Usage: node slices.mjs <url> <width> <outPrefix> [sliceHeight] [maxSlices]
import { chromium } from 'playwright-core';
import { settle } from './settle.mjs';
const [url, width, prefix, sh = '1100', max = '12'] = process.argv.slice(2);
const w = Number(width), h = Number(sh);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, isMobile: w < 800, hasTouch: w < 800 });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
const broken = await settle(page);
  if (broken.length) console.error('BROKEN IMAGES', broken);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const n = Math.min(Math.ceil(total / h), Number(max));
for (let i = 0; i < n; i++) {
  await page.screenshot({ path: `${prefix}-${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y: i * h, width: w, height: Math.min(h, total - i * h) } });
}
console.log(`total ${total}px -> ${n} slices`);
await browser.close();
