// Homepage v2 behaviour checks (local only). Records evidence per concept:
// header panel by mouse / keyboard / touch, Escape + outside click, mobile menu,
// hero CTA -> form (offset + focus), View Our Work with reduced motion, no-JS
// rendering, header contrast in both states, and the original homepages.
// Usage: node tools/qa/v2-behaviour.mjs <outJson> [--only=a,b,c] [--shots]
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = 'http://127.0.0.1:9400';
const argv = process.argv.slice(2);
const outJson = argv.find((a) => !a.startsWith('--'));
const shots = argv.includes('--shots');
const only = ((argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || 'a,b,c').split(',');
const HIDE_ADMIN = '#wpadminbar{display:none!important} html{margin-top:0!important} body.lgx2{--wp-admin--admin-bar--height:0px}';
const browser = await chromium.launch({ channel: 'msedge', headless: true });

// WCAG contrast of two "rgb(...)" strings.
const contrastFn = `(a, b) => { const p = (s) => s.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const L = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; const x = L(p(a)), y = L(p(b)); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; }`;

async function open(url, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 900 }, hasTouch: !!opts.touch, isMobile: !!opts.touch, javaScriptEnabled: opts.js !== false, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 160)));
  const resp = await page.goto(url, { waitUntil: 'load', timeout: 240000 });
  // addStyleTag waits for a load event that never fires when JavaScript is off.
  if (opts.js !== false) await page.addStyleTag({ content: HIDE_ADMIN });
  await page.waitForTimeout(500);
  return { ctx, page, resp, errors };
}
const st = (page) => page.evaluate(() => {
  const t = document.querySelector('.lgx2-trigger'); const p = document.getElementById('lgx2-panel-services');
  const vis = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
  return { expanded: t?.getAttribute('aria-expanded'), panelVisible: vis(p), headerOpen: document.getElementById('lgx2-header')?.classList.contains('is-open'), active: document.activeElement?.className?.toString().slice(0, 40) + '|' + (document.activeElement?.innerText || '').trim().slice(0, 40) };
});

const report = {};
for (const o of only) {
  const url = `${BASE}/option-${o}-v2/`;
  const r = (report[o] = { url });
  const dir = path.join(root, 'previews', `option-${o}-v2`);
  mkdirSync(dir, { recursive: true });

  // ---------- desktop: mouse
  {
    const { ctx, page, errors } = await open(url);
    const trig = page.locator('.lgx2-trigger');
    const tb = await trig.boundingBox();
    const contrastClosed = await page.evaluate(`(${contrastFn})(getComputedStyle(document.querySelector('.lgx2-link')).color, getComputedStyle(document.getElementById('lgx2-header')).backgroundColor)`);
    await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2);
    await page.waitForTimeout(350);
    const hover = await st(page);
    // Move straight down into the panel, across the gap, to the first service.
    const svc = page.locator('.lgx2-service').first();
    const sb = await svc.boundingBox();
    await page.mouse.move(sb.x + 40, sb.y + sb.height / 2, { steps: 12 });
    await page.waitForTimeout(400);
    const inPanel = await st(page);
    const contrastOpen = await page.evaluate(`(${contrastFn})(getComputedStyle(document.querySelector('.lgx2-link')).color, getComputedStyle(document.getElementById('lgx2-header')).backgroundColor)`);
    const wpDev = await page.evaluate(() => { const a = [...document.querySelectorAll('.lgx2-service')].find((x) => /WordPress Development/.test(x.innerText)); const b = a.getBoundingClientRect(); return { text: a.querySelector('.lgx2-service-name').innerText.trim(), href: a.href, visible: b.height > 0 && b.top >= 0 && b.bottom <= innerHeight }; });
    const panelGeom = await page.evaluate(() => { const p = document.getElementById('lgx2-panel-services').getBoundingClientRect(); const i = document.querySelector('.lgx2-panel-inner').getBoundingClientRect(); const s = document.querySelector('.lgx2-services').getBoundingClientRect(); const ind = document.querySelector('.lgx2-industries').getBoundingClientRect(); const cols = new Set([...document.querySelectorAll('.lgx2-service')].map((a) => Math.round(a.getBoundingClientRect().left))).size; return { panel: [p.left, p.width].map(Math.round), inner: [i.left, i.width].map(Math.round), servicesW: Math.round(s.width), industriesLeft: Math.round(ind.left), serviceColumns: cols }; });
    if (shots) await page.screenshot({ path: path.join(dir, 'header-dropdown-open-desktop.jpg'), type: 'jpeg', quality: 72 });
    await page.mouse.move(700, 880, { steps: 6 });
    await page.waitForTimeout(500);
    const leave = await st(page);
    // Click open, then outside click closes.
    await trig.click(); await page.waitForTimeout(200);
    const clickOpen = await st(page);
    await page.mouse.click(1300, 860); await page.waitForTimeout(200);
    const outside = await st(page);
    r.desktopMouse = { hover, inPanel, wpDev, leave, clickOpen, outside, panelGeom, contrastClosed, contrastOpen, jsErrors: errors };
    await ctx.close();
  }
  // ---------- desktop: keyboard
  {
    const { ctx, page } = await open(url);
    const order = [];
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => (document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || '').trim().slice(0, 40))); }
    // Expect: skip link, brand, Services. Open with Enter.
    await page.locator('.lgx2-trigger').focus();
    const focusRing = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`; });
    await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    const opened = await st(page);
    await page.keyboard.press('Tab');
    const firstLink = await page.evaluate(() => document.activeElement.innerText.trim().split('\n')[0]);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const escaped = await st(page);
    await page.keyboard.press('Space'); await page.waitForTimeout(150);
    const spaceOpen = await st(page);
    // Tab through all panel links and out: panel closes when focus leaves.
    const n = await page.locator('#lgx2-panel-services a').count();
    for (let i = 0; i <= n; i++) await page.keyboard.press('Tab');
    await page.waitForTimeout(150);
    const tabbedOut = await st(page);
    r.desktopKeyboard = { firstTabs: order, focusRing, opened, firstLink, escaped, spaceOpen, panelLinks: n, tabbedOut };
    await ctx.close();
  }
  // ---------- hero CTA -> form; View Our Work with reduced motion
  {
    const { ctx, page } = await open(url, { reduced: true });
    const motionClass = await page.evaluate(() => document.documentElement.classList.contains('lgx2-motion'));
    await page.locator('#top .elementor-button', { hasText: 'Request a Website Review' }).first().click();
    await page.waitForTimeout(700);
    const cta = await page.evaluate(() => { const s = document.getElementById('website-review').getBoundingClientRect(); const h = document.getElementById('lgx2-header').getBoundingClientRect(); const lab = document.querySelector('#website-review label'); return { hash: location.hash, sectionTop: Math.round(s.top), headerBottom: Math.round(h.bottom), clearOfHeader: s.top >= h.bottom - 1, focused: document.activeElement.id, firstLabelVisible: lab ? lab.getBoundingClientRect().top < innerHeight : false }; });
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator('#top .elementor-button', { hasText: 'View Our Work' }).first().click();
    await page.waitForTimeout(700);
    const work = await page.evaluate(() => { const s = document.getElementById('featured-work').getBoundingClientRect(); const h = document.getElementById('lgx2-header').getBoundingClientRect(); const hidden = [...document.querySelectorAll('#featured-work .lgx-reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length; const t = document.querySelector('#featured-work h3'); return { sectionTop: Math.round(s.top), clearOfHeader: s.top >= h.bottom - 1, focused: document.activeElement.id, hiddenReveals: hidden, firstTitle: t?.innerText, titleInView: t ? t.getBoundingClientRect().top < innerHeight : false }; });
    r.anchorsReducedMotion = { motionClass, cta, work };
    await ctx.close();
  }
  // ---------- normal motion: elements start hidden below the fold and reveal on scroll
  {
    const { ctx, page } = await open(url);
    const before = await page.evaluate(() => ({ motion: document.documentElement.classList.contains('lgx2-motion'), total: document.querySelectorAll('.lgx-reveal').length, hidden: [...document.querySelectorAll('.lgx-reveal')].filter((e) => !e.classList.contains('is-in')).length, heroHidden: [...document.querySelectorAll('#top *')].filter((e) => getComputedStyle(e).opacity === '0').length }));
    const dur = await page.evaluate(() => { const e = document.querySelector('.lgx-reveal'); return e ? getComputedStyle(e).transitionDuration + ' / delay ' + [...document.querySelectorAll('.lgx-reveal')].map((x) => getComputedStyle(x).transitionDelay).filter((v, i, a) => a.indexOf(v) === i).join(',') : null; });
    // Fast jump to the bottom (anchor-style): nothing above the fold may remain hidden.
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.body.scrollHeight); });
    await page.waitForTimeout(900);
    const afterJump = await page.evaluate(() => [...document.querySelectorAll('.lgx-reveal')].filter((e) => e.getBoundingClientRect().top < innerHeight && getComputedStyle(e).opacity !== '1').length);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
    for (let y = 0; y < 12000; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(80); }
    await page.waitForTimeout(800);
    const after = await page.evaluate(() => [...document.querySelectorAll('.lgx-reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length);
    r.motion = { ...before, durations: dur, hiddenInViewAfterFastJump: afterJump, hiddenAfterScroll: after };
    await ctx.close();
  }
  // ---------- mobile (touch): menu, Services, WordPress Development
  {
    const { ctx, page, errors } = await open(url, { viewport: { width: 390, height: 844 }, touch: true });
    await page.locator('.lgx2-toggle').tap(); await page.waitForTimeout(300);
    const menu = await page.evaluate(() => { const n = document.getElementById('lgx2-nav'); const s = getComputedStyle(n); const cta = document.querySelector('.lgx2-cta').getBoundingClientRect(); return { expanded: document.querySelector('.lgx2-toggle').getAttribute('aria-expanded'), visible: s.display !== 'none', position: s.position, overflowY: s.overflowY, ctaInView: cta.bottom <= innerHeight && cta.top >= 0, locked: document.documentElement.classList.contains('lgx2-lock') }; });
    await page.locator('.lgx2-trigger').tap(); await page.waitForTimeout(300);
    const services = await st(page);
    const scrollable = await page.evaluate(() => { const n = document.getElementById('lgx2-nav'); return { scrollHeight: n.scrollHeight, clientHeight: n.clientHeight }; });
    const wp = page.locator('.lgx2-service', { hasText: 'WordPress Development' });
    await wp.scrollIntoViewIfNeeded();
    const wpVisible = await wp.isVisible();
    const ctaStill = await page.evaluate(() => { const c = document.querySelector('.lgx2-cta').getBoundingClientRect(); return c.bottom <= innerHeight + 1 && c.top < innerHeight; });
    if (shots) { await page.evaluate(() => document.getElementById('lgx2-nav').scrollTo(0, 0)); await page.waitForTimeout(150); await page.screenshot({ path: path.join(dir, 'header-menu-open-mobile.jpg'), type: 'jpeg', quality: 72 }); }
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const esc = await page.evaluate(() => ({ expanded: document.querySelector('.lgx2-toggle').getAttribute('aria-expanded'), focused: document.activeElement.className, locked: document.documentElement.classList.contains('lgx2-lock') }));
    // Short screen: the menu scrolls on its own.
    await page.setViewportSize({ width: 390, height: 560 });
    await page.locator('.lgx2-toggle').tap(); await page.waitForTimeout(250);
    await page.locator('.lgx2-trigger').tap(); await page.waitForTimeout(250);
    const short = await page.evaluate(() => { const n = document.getElementById('lgx2-nav'); const y0 = scrollY; n.scrollTop = 400; return { navScrolled: n.scrollTop > 0, pageScrollUnchanged: scrollY === y0 }; });
    r.mobileTouch = { menu, services, scrollable, wpDevVisible: wpVisible, ctaReachableWithPanelOpen: ctaStill, escape: esc, shortScreen: short, jsErrors: errors };
    await ctx.close();
  }
  // ---------- no JavaScript
  {
    const { ctx, page } = await open(url, { js: false });
    const nojs = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText, navLinks: [...document.querySelectorAll('.lgx2-link')].filter((a) => a.getBoundingClientRect().height > 0).length, cta: document.querySelector('.lgx2-cta')?.getBoundingClientRect().height > 0, hiddenReveals: [...document.querySelectorAll('.lgx-reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length, form: !!document.querySelector('#website-review form'), images: document.images.length }));
    await page.locator('.lgx2-trigger').focus(); await page.waitForTimeout(150);
    nojs.panelOnFocus = await page.evaluate(() => getComputedStyle(document.getElementById('lgx2-panel-services')).display !== 'none');
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const mp = await m.newPage(); mp.setDefaultTimeout(240000);
    await mp.goto(url, { waitUntil: 'load', timeout: 240000 });
    nojs.mobileMenuLinksVisible = await mp.evaluate(() => [...document.querySelectorAll('.lgx2-link, .lgx2-trigger')].filter((a) => a.getBoundingClientRect().height > 0).length);
    await m.close();
    r.noJs = nojs;
    await ctx.close();
  }
  console.log(o, JSON.stringify({ hover: r.desktopMouse.inPanel.panelVisible, leave: r.desktopMouse.leave.panelVisible, kbd: r.desktopKeyboard.opened.expanded, esc: r.desktopKeyboard.escaped, cta: r.anchorsReducedMotion.cta, mobile: r.mobileTouch.services.panelVisible, wp: r.mobileTouch.wpDevVisible, nojs: r.noJs }));
}
// ---------- originals still render with their own header
report.originals = {};
for (const o of ['a', 'b', 'c']) {
  const { ctx, page, resp } = await open(`${BASE}/option-${o}/`);
  report.originals[o] = { status: resp.status(), ...(await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, themeHeader: !!document.getElementById('site-header'), v2Header: !!document.getElementById('lgx2-header'), v2Css: !!document.querySelector('link[href*="lgx-homepage-v2"]') }))) };
  await ctx.close();
}
console.log('originals', JSON.stringify(report.originals));
await browser.close();
if (outJson) writeFileSync(outJson, JSON.stringify(report, null, 1));
