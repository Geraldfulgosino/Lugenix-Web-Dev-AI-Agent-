// Export a saved template via the WP admin "Export Template" row action (real UI download).
import { chromium } from 'playwright-core';
import path from 'node:path';
const [id, outDir] = process.argv.slice(2);
const base = 'http://127.0.0.1:9400';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ acceptDownloads: true });
const page = await ctx.newPage();
await page.goto(base + '/wp-admin/edit.php?post_type=elementor_library&tabs_group=library', { waitUntil: 'domcontentloaded' });
const link = page.locator(`#post-${id} a[href*="export_template"]`).first();
await page.locator(`#post-${id}`).hover();
const href = await link.getAttribute('href');
console.log('export link:', href.replace(/_nonce=[^&]+/, '_nonce=***'));
const [dl] = await Promise.all([page.waitForEvent('download'), link.click({ force: true })]);
const file = path.join(outDir, dl.suggestedFilename());
await dl.saveAs(file);
console.log('saved', file);
await browser.close();
