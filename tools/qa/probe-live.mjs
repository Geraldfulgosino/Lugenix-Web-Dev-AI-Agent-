// Read-only computed-style probe of the live Lugenix reference pages.
import { chromium } from 'playwright-core';
const urls = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
for (const width of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 500 });
  const page = await ctx.newPage();
  for (const url of urls) {
    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => ({ status: () => 'ERR ' + e.message }));
    const data = await page.evaluate(() => {
      const cs = (el) => { if (!el) return null; const s = getComputedStyle(el); return { font: s.fontFamily.split(',')[0], size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, color: s.color, bg: s.backgroundColor, radius: s.borderRadius, pad: s.padding, tt: s.textTransform }; };
      const h1 = document.querySelector('h1'); const h2 = document.querySelector('main h2, .elementor h2'); const p = document.querySelector('.elementor-widget-text-editor p, .elementor p');
      const btn = [...document.querySelectorAll('.elementor-button')].find(b => b.offsetParent);
      const header = document.querySelector('header, .elementor-location-header, #masthead');
      const cont = document.querySelector('.e-con-boxed > .e-con-inner');
      return { title: document.title, h1: h1 && h1.textContent.trim().slice(0, 70), h1s: document.querySelectorAll('h1').length, h1Style: cs(h1), h2Style: cs(h2), body: cs(p), button: cs(btn), buttonText: btn && btn.textContent.trim(), headerBg: header && getComputedStyle(header).backgroundColor, containerMax: cont && getComputedStyle(cont).maxWidth, docW: document.documentElement.scrollWidth, vw: innerWidth };
    });
    console.log(JSON.stringify({ width, url: url.replace('https://lugenixdigitalservices.com', ''), status: resp.status(), ...data }));
  }
  await ctx.close();
}
await browser.close();
