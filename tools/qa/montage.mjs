// Put several slice images side by side for review. Usage: node montage.mjs out.jpg in1.jpg in2.jpg ...
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const [out, ...ins] = process.argv.slice(2);
const html = `<body style="margin:0;display:flex;gap:8px;background:#888">${ins.map((f) => `<img src="${pathToFileURL(f).href}" style="width:${process.env.W||390}px;align-self:flex-start">`).join('')}</body>`;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: ins.length * ((+process.env.W||390)+8), height: 800 } });
writeFileSync(out + '.html', html); await page.goto(pathToFileURL(out + '.html').href); await page.waitForTimeout(500);
await page.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 70 });
await browser.close();
