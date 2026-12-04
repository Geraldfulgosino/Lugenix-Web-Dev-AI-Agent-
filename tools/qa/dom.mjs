// Evaluate a JS expression on a page. Usage: node dom.mjs <url> <width> "<js expression>"
import { chromium } from 'playwright-core';
const [url, width, expr] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: Number(width), height: 900 }, isMobile: Number(width) < 800 });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
console.log(JSON.stringify(await page.evaluate(expr), null, 1));
await browser.close();
