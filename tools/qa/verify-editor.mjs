// Open posts in the Elementor editor and on the front end; report editability.
// Usage: node verify-editor.mjs <postId> [<postId> ...]   -> JSON lines
import { chromium } from 'playwright-core';
import { settle } from './settle.mjs';
const base = 'http://127.0.0.1:9400';
const ids = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
for (const id of ids) {
  errors.length = 0;
  const out = { postId: Number(id) };
  try {
    await page.goto(`${base}/wp-admin/post.php?post=${id}&action=elementor`, { waitUntil: 'domcontentloaded', timeout: 240000 });
    await page.waitForFunction(() => window.elementor && elementor.loaded !== false && elementor.getPreviewContainer && elementor.getPreviewContainer()?.children?.length >= 0 && document.querySelector('#elementor-preview-iframe') && getComputedStyle(document.querySelector('#elementor-loading')).display === 'none', null, { timeout: 180000 });
    await page.waitForTimeout(2500);
    Object.assign(out, await page.evaluate(() => {
      const walk = (els, acc) => { for (const e of els) { acc.push({ id: e.id, elType: e.elType, widgetType: e.widgetType }); walk(e.elements || [], acc); } return acc; };
      const data = walk(elementor.elements.toJSON({ remove: ['default'] }), []);
      const doc = document.querySelector('#elementor-preview-iframe').contentDocument;
      const widgets = data.filter(d => d.elType === 'widget');
      const types = [...new Set(widgets.map(w => w.widgetType))];
      const registered = elementor.widgetsCache || elementor.config.widgets || {};
      const unknown = types.filter(t => !registered[t]);
      const proOnly = types.filter(t => registered[t] && registered[t].is_pro);
      const notRendered = data.filter(d => !doc.querySelector(`.elementor-element-${d.id}`)).map(d => d.id);
      return {
        editorTitle: elementor.config.document.settings?.settings?.post_title || document.title,
        elements: data.length, containers: data.filter(d => d.elType === 'container').length,
        widgets: widgets.length, widgetTypes: types, unknownWidgetTypes: unknown, proWidgets: proOnly,
        htmlWidgets: widgets.filter(w => w.widgetType === 'html').length,
        notRenderedInPreview: notRendered.length, emptyPlaceholders: doc.querySelectorAll('.elementor-widget-empty').length,
        documentType: elementor.config.document.type, // wp-page / wp-post
        canPublish: !!elementor.config.document.user?.can_publish,
      };
    }));
    const permalink = await page.evaluate(() => elementor.config.document.urls.permalink);
    const fe = await ctx.newPage();
    const r = await fe.goto(permalink, { waitUntil: 'load', timeout: 240000 });
    // Load lazy images and wait for decode, so images below the fold are really checked.
    out.brokenImagesAfterLoad = await settle(fe);
    Object.assign(out, await fe.evaluate(() => ({
      frontStatus: 0, url: location.href,
      h1Count: [...document.querySelectorAll('h1')].filter(h => h.offsetParent).length,
      h1Text: document.querySelector('h1')?.textContent.trim().slice(0, 80),
      overflowX: document.documentElement.scrollWidth > innerWidth,
      images: document.images.length,
      robots: document.querySelector('meta[name=robots]')?.content,
    })));
    out.frontStatus = r.status();
    await fe.close();
  } catch (e) { out.error = String(e.message).slice(0, 300); }
  out.jsErrors = [...errors];
  console.log(JSON.stringify(out));
}
await browser.close();
