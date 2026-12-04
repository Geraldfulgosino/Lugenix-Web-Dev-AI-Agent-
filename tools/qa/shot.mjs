// Screenshot helper. Usage: node shot.mjs <url> <width> <out.png> [full|viewport] [navigator]
import { chromium } from 'playwright-core';
import { settle } from './settle.mjs';
const [url, width, out, mode = 'full', extra] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const w = Number(width);
const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, isMobile: w < 800, hasTouch: w < 800, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
if (url.includes('action=elementor')) {
  await page.waitForFunction(() => window.elementor && document.querySelector('#elementor-preview-iframe') && getComputedStyle(document.querySelector('#elementor-loading')).display === 'none', null, { timeout: 180000 });
  await page.waitForTimeout(3000);
  if (extra === 'navigator') { await page.evaluate(() => $e.run('navigator/open')); await page.waitForTimeout(1500); await page.evaluate(() => $e.run('navigator/expand-all') ); await page.waitForTimeout(1000); }
} else {
  // trigger lazy images / entrance animations
  const broken = await settle(page);
  if (broken.length) console.error('BROKEN IMAGES', broken);
}
await page.screenshot({ path: out, fullPage: mode === 'full', type: out.endsWith('.jpg') ? 'jpeg' : 'png', ...(out.endsWith('.jpg') ? { quality: 72 } : {}) });
await browser.close();
console.log('saved', out);
