// Read-only inspection of the homepage-v2 references (live Lugenix site + two
// layout references). Records computed styles, navigation structure and
// observed motion timing. Screenshots go to <outDir> (keep them OUT of the
// repo: reference-site artwork must not be redistributed).
// Usage: node tools/qa/probe-refs.mjs <outDir> [lugenix|wpromote|lusion ...]
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const [outDir, ...which] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const want = (k) => !which.length || which.includes(k);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const out = {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(url, width = 1440, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, userAgent: UA, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 }); } catch (e) { return { ctx, page, error: String(e.message).split('\n')[0] }; }
  try { await page.waitForLoadState('load', { timeout: 30000 }); } catch { /* third-party requests */ }
  await wait(2500);
  return { ctx, page };
}

// Computed style summary for the first element matching each selector.
const STYLE = (sels) => sels.map((sel) => {
  const e = document.querySelector(sel);
  if (!e) return { sel, missing: true };
  const s = getComputedStyle(e); const r = e.getBoundingClientRect();
  return { sel, text: (e.innerText || '').trim().slice(0, 80), fontFamily: s.fontFamily, fontWeight: s.fontWeight, fontSize: s.fontSize, lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing, color: s.color, background: s.backgroundColor, radius: s.borderRadius, padding: s.padding, transition: s.transition, rect: [r.x, r.y, r.width, r.height].map(Math.round) };
});

// ---------------------------------------------------------------- Lugenix
if (want('lugenix')) {
  const { ctx, page, error } = await open('https://lugenixdigitalservices.com/');
  if (error) out.lugenix = { error };
  else {
    out.lugenix = await page.evaluate(() => {
      const st = (e) => { const s = getComputedStyle(e); return { fontFamily: s.fontFamily, fontWeight: s.fontWeight, fontSize: s.fontSize, color: s.color, background: s.backgroundColor }; };
      const header = document.querySelector('header, .ehf-header, #masthead');
      const navLinks = [...(header || document).querySelectorAll('nav a, .menu a')].map((a) => ({ text: a.innerText.trim(), href: a.href, depth: a.closest('ul ul') ? 1 : 0 }));
      const logos = [...document.querySelectorAll('header img, footer img, .ehf-header img, .ehf-footer img, [data-elementor-type] img')].slice(0, 12).map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight, inHeader: !!i.closest('header, .ehf-header'), inFooter: !!i.closest('footer, .ehf-footer') }));
      const pick = (sel) => [...document.querySelectorAll(sel)].slice(0, 4).map((e) => ({ text: e.innerText.trim().slice(0, 60), ...st(e) }));
      const bgs = {};
      document.querySelectorAll('section, .e-con, .elementor-section, header, footer').forEach((e) => { const b = getComputedStyle(e).backgroundColor; if (b && b !== 'rgba(0, 0, 0, 0)') bgs[b] = (bgs[b] || 0) + 1; });
      const fontsLoaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`);
      return { title: document.title, header: header ? st(header) : null, navLinks, logos, h1: pick('h1'), h2: pick('h2'), p: pick('p'), buttons: pick('.elementor-button, a.elementor-button-link, button'), sectionBackgrounds: bgs, fontsLoaded: [...new Set(fontsLoaded)] };
    });
    await page.screenshot({ path: path.join(outDir, 'lugenix-1440.jpg'), type: 'jpeg', quality: 60 });
  }
  await ctx.close();
}

// ---------------------------------------------------------------- Wpromote
if (want('wpromote')) {
  const { ctx, page, error } = await open('https://www.wpromote.com/');
  if (error) out.wpromote = { error };
  else {
    const r = { nav: [], hero: null, dropdown: null };
    r.nav = await page.evaluate(() => [...document.querySelectorAll('header a, header button, nav a, nav button')].slice(0, 40).map((e) => ({ tag: e.tagName, text: e.innerText.trim().slice(0, 40), ariaExpanded: e.getAttribute('aria-expanded'), ariaHaspopup: e.getAttribute('aria-haspopup') })).filter((x) => x.text));
    r.header = await page.evaluate(() => { const h = document.querySelector('header'); if (!h) return null; const s = getComputedStyle(h); const b = h.getBoundingClientRect(); return { height: Math.round(b.height), position: s.position, background: s.backgroundColor, color: s.color }; });
    r.hero = await page.evaluate(() => {
      const h1 = document.querySelector('h1'); if (!h1) return null;
      const s = getComputedStyle(h1); const b = h1.getBoundingClientRect();
      let sec = h1; for (let i = 0; i < 8 && sec.parentElement; i++) { sec = sec.parentElement; if (sec.getBoundingClientRect().width >= innerWidth - 2 && sec.getBoundingClientRect().height > 300) break; }
      const ss = getComputedStyle(sec); const sb = sec.getBoundingClientRect();
      const btns = [...sec.querySelectorAll('a, button')].slice(0, 4).map((a) => { const t = getComputedStyle(a); return { text: a.innerText.trim().slice(0, 40), background: t.backgroundColor, color: t.color, radius: t.borderRadius, fontSize: t.fontSize, fontWeight: t.fontWeight }; });
      const imgs = [...sec.querySelectorAll('img, video, canvas, picture')].slice(0, 4).map((m) => { const q = m.getBoundingClientRect(); return { tag: m.tagName, rect: [q.x, q.y, q.width, q.height].map(Math.round) }; });
      return { h1: { text: h1.innerText.trim(), fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, color: s.color, rect: [b.x, b.y, b.width, b.height].map(Math.round) },
        section: { background: ss.backgroundColor, backgroundImage: ss.backgroundImage.slice(0, 80), rect: [sb.x, sb.y, sb.width, sb.height].map(Math.round) }, buttons: btns, media: imgs };
    });
    await page.screenshot({ path: path.join(outDir, 'wpromote-hero-1440.jpg'), type: 'jpeg', quality: 60 });
    // Services dropdown: hover the trigger and sample the panel over time.
    const trigger = page.locator('header').getByText(/^Services$/i).first();
    if (await trigger.count()) {
      const box = await trigger.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      const samples = [];
      const t0 = Date.now();
      for (const ms of [0, 60, 120, 200, 320, 500, 800]) {
        while (Date.now() - t0 < ms) await wait(10);
        samples.push(await page.evaluate(({ y }) => {
          const e0 = document.elementFromPoint(innerWidth / 2, y);
          let e = e0, best = null;
          for (let i = 0; e && i < 15; i++, e = e.parentElement) { const q = e.getBoundingClientRect(); if (q.width >= innerWidth * 0.7 && q.height > 150) { best = e; break; } }
          if (!best) return { at: e0 && e0.tagName };
          const s = getComputedStyle(best); const q = best.getBoundingClientRect();
          return { tag: best.tagName, cls: String(best.className).slice(0, 80), rect: [q.x, q.y, q.width, q.height].map(Math.round), opacity: s.opacity, transform: s.transform, background: s.backgroundColor, transition: s.transition.slice(0, 160) };
        }, { y: Math.round(box.y + box.height + 140) }));
        samples[samples.length - 1].ms = Date.now() - t0;
      }
      await wait(400);
      await page.screenshot({ path: path.join(outDir, 'wpromote-services-open-1440.jpg'), type: 'jpeg', quality: 60 });
      const panel = await page.evaluate(({ y }) => {
        let e = document.elementFromPoint(innerWidth / 2, y);
        for (let i = 0; e && i < 15; i++, e = e.parentElement) { const q = e.getBoundingClientRect(); if (q.width >= innerWidth * 0.7 && q.height > 150) break; }
        if (!e) return null;
        const heads = [...e.querySelectorAll('h2,h3,h4,h5,strong,[class*="title" i]')].slice(0, 30).map((h) => h.innerText.trim()).filter(Boolean);
        const links = [...e.querySelectorAll('a')].slice(0, 60).map((a) => { const q = a.getBoundingClientRect(); return { text: a.innerText.trim().replace(/\s+/g, ' ').slice(0, 70), x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.width) }; }).filter((l) => l.text);
        const xs = [...new Set(links.map((l) => l.x))].sort((a, b) => a - b);
        const bgs = [...e.querySelectorAll('*')].map((c) => getComputedStyle(c).backgroundColor).filter((b) => b !== 'rgba(0, 0, 0, 0)');
        const q = e.getBoundingClientRect();
        return { rect: [q.x, q.y, q.width, q.height].map(Math.round), background: getComputedStyle(e).backgroundColor, headings: heads, columnsX: xs, links, innerBackgrounds: [...new Set(bgs)].slice(0, 8) };
      }, { y: Math.round(box.y + box.height + 140) });
      // Move from trigger straight down into the panel: does it stay open?
      await page.mouse.move(box.x + box.width / 2, box.y + box.height + 160, { steps: 8 });
      await wait(300);
      const stillOpen = await page.evaluate(({ y }) => { let e = document.elementFromPoint(innerWidth / 2, y); for (let i = 0; e && i < 15; i++, e = e.parentElement) { const q = e.getBoundingClientRect(); if (q.width >= innerWidth * 0.7 && q.height > 150) return true; } return false; }, { y: Math.round(box.y + box.height + 140) });
      await page.keyboard.press('Escape'); await wait(400);
      r.dropdown = { trigger: await trigger.evaluate((t) => ({ tag: t.tagName, parentTag: t.parentElement.tagName, ariaExpanded: t.closest('[aria-expanded]')?.getAttribute('aria-expanded') ?? null })), samples, panel, stillOpenAfterMovingIntoPanel: stillOpen };
    } else r.dropdown = { error: 'Services trigger not found in <header>' };
    out.wpromote = r;
  }
  await ctx.close();
}

// ---------------------------------------------------------------- Lusion
if (want('lusion')) {
  const { ctx, page, error } = await open('https://lusion.co/');
  if (error) out.lusion = { error };
  else {
    await wait(4000);
    const r = { shots: [], headings: [], webgl: false, scrollSamples: [] };
    r.webgl = await page.evaluate(() => document.querySelectorAll('canvas').length);
    r.libs = await page.evaluate(() => ({ gsap: !!window.gsap, lenis: !!(window.lenis || document.documentElement.classList.contains('lenis')), three: !!window.THREE, scripts: [...document.scripts].map((s) => s.src.split('/').pop()).filter(Boolean).slice(0, 15) }));
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    r.scrollHeight = H;
    for (let i = 0, y = 0; i < 7 && y < H; i++, y += 900) {
      await page.mouse.wheel(0, i ? 900 : 0); await wait(1600);
      const f = path.join(outDir, `lusion-scroll-${i}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 55 });
      r.shots.push(path.basename(f));
      r.headings.push(await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((h) => { const q = h.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight && q.width; })
        .slice(0, 6).map((h) => { const s = getComputedStyle(h); const q = h.getBoundingClientRect(); return { tag: h.tagName, text: h.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, x: Math.round(q.x), w: Math.round(q.width) }; })));
    }
    // Motion: sample transform/opacity of images entering the viewport after a scroll step.
    await page.mouse.wheel(0, 700);
    const t0 = Date.now();
    for (const ms of [0, 100, 200, 350, 500, 800, 1200]) {
      while (Date.now() - t0 < ms) await wait(10);
      r.scrollSamples.push({ ms: Date.now() - t0, scrollY: await page.evaluate(() => Math.round(scrollY)), media: await page.evaluate(() => [...document.querySelectorAll('img, video, picture, [class*="image" i]')].filter((m) => { const q = m.getBoundingClientRect(); return q.top < innerHeight && q.bottom > 0 && q.width > 200; }).slice(0, 3)
        .map((m) => { const s = getComputedStyle(m); const q = m.getBoundingClientRect(); return { tag: m.tagName, top: Math.round(q.top), opacity: s.opacity, transform: s.transform.slice(0, 60), clip: s.clipPath.slice(0, 40), transition: s.transition.slice(0, 80) }; })) });
    }
    r.reducedMotionQuery = await page.evaluate(() => [...document.styleSheets].some((ss) => { try { return [...ss.cssRules].some((c) => c.conditionText && c.conditionText.includes('prefers-reduced-motion')); } catch { return false; } }));
    out.lusion = r;
  }
  await ctx.close();
}

await browser.close();
writeFileSync(path.join(outDir, 'probe-refs.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 200), '...');
