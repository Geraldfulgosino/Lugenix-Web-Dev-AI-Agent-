// Export a saved template via the WP admin "Export Template" row action (real UI download).
import { chromium } from 'playwright-core';
import path from 'node:path';
const [id, outDir] = process.argv.slice(2);
const base = 'http://127.0.0.1:9400';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 2400 } });
const page = await ctx.newPage();
page.setDefaultTimeout(240000); page.setDefaultNavigationTimeout(240000);
// The Saved Templates list is paginated (20 rows per page): walk the pages until the row appears.
for (let paged = 1; ; paged++) {
  await page.goto(base + `/wp-admin/edit.php?post_type=elementor_library&tabs_group=library&paged=${paged}`, { waitUntil: 'domcontentloaded' });
  if (await page.locator(`#post-${id}`).count()) break;
  if (paged >= 20 || !(await page.locator('.tablenav-pages .next-page:not(.disabled)').count())) throw new Error(`Template #${id} not found in the Saved Templates list`);
}
const link = page.locator(`#post-${id} a[href*="export_template"]`).first();
await page.locator(`#post-${id}`).hover();
const href = await link.getAttribute('href');
console.log('export link:', href.replace(/_nonce=[^&]+/, '_nonce=***'));
const [dl] = await Promise.all([page.waitForEvent('download'), link.evaluate((a) => a.click()) /* row actions are hover-only and may sit below the fold */]);
const file = path.join(outDir, dl.suggestedFilename());
await dl.saveAs(file);
console.log('saved', file);
await browser.close();
