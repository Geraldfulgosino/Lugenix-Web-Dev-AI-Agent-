// Test the isolated local review form: labels, keyboard order, validation, success.
// Usage: node form-test.mjs <url> <shotPrefix>. Uses example.com test values only.
import { chromium } from 'playwright-core';
const [url, prefix] = process.argv.slice(2);
if (!/^http:\/\/127\.0\.0\.1:9400\//.test(url)) throw new Error('local URLs only');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
const out = {};
page.setDefaultTimeout(240000);
await page.goto(url, { waitUntil: 'load', timeout: 240000 });
const form = page.locator('form.frm-fluent-form').first();
await form.scrollIntoViewIfNeeded();
out.fields = await form.evaluate((f) => [...f.querySelectorAll('input:not([type=hidden]), textarea, button[type=submit]')].map((e) => ({
  name: e.name || e.type, label: e.id ? (document.querySelector(`label[for="${e.id}"]`)?.textContent.trim() || null) : null,
  required: e.getAttribute('aria-required') || e.required || false })));
// Keyboard order: focus the first field and tab through.
await form.locator('input[name="full_name"]').focus();
const order = [];
for (let i = 0; i < 5; i++) { order.push(await page.evaluate(() => document.activeElement.name || document.activeElement.type)); await page.keyboard.press('Tab'); }
out.tabOrder = order;
// 1. Empty submit.
await form.locator('button[type=submit]').click();
await page.waitForTimeout(800);
out.emptyErrors = await form.locator('.error, .text-danger').allTextContents();
// Error text colour and its WCAG contrast against the form background.
out.errorContrast = await form.evaluate((f) => { const e = f.querySelector('.error, .text-danger'); if (!e) return null;
  const lum = (s) => { const c = s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  let bgEl = e; let bg = 'rgba(0, 0, 0, 0)'; while (bgEl && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = getComputedStyle(bgEl).backgroundColor; bgEl = bgEl.parentElement; }
  const fg = getComputedStyle(e).color; const a = lum(fg), b = lum(bg); return { color: fg, background: bg, ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 }; });
await form.screenshot({ path: `${prefix}-validation-empty.jpg`, type: 'jpeg', quality: 75 });
// 2. Invalid email / URL.
await form.locator('input[name="full_name"]').fill('LGX Local Test');
await form.locator('input[name="work_email"]').fill('not-an-email');
await form.locator('input[name="website_url"]').fill('not a url');
await form.locator('button[type=submit]').click();
await page.waitForTimeout(800);
out.invalidErrors = await form.locator('.error, .text-danger').allTextContents();
out.invalidNative = await form.evaluate((f) => ['work_email', 'website_url'].map((n) => { const e = f.querySelector(`[name=${n}]`); return { name: n, valid: e.validity.valid, message: e.validationMessage }; }));
out.formNoValidate = await form.evaluate((f) => f.noValidate);
await form.screenshot({ path: `${prefix}-validation-invalid.jpg`, type: 'jpeg', quality: 75 });
// 3. Valid submit.
await form.locator('input[name="work_email"]').fill('test@example.com');
await form.locator('input[name="website_url"]').fill('https://example.com');
await form.locator('textarea[name="improve_note"]').fill('Local QA submission - not a real request.');
const [resp] = await Promise.all([
  page.waitForResponse((r) => r.url().includes('admin-ajax.php'), { timeout: 30000 }),
  form.locator('button[type=submit]').press('Enter'),
]);
out.submitStatus = resp.status();
await page.waitForTimeout(1500);
const success = page.locator('.ff-message-success').first();
out.successText = (await success.count()) ? (await success.textContent()).trim() : null;
if (await success.count()) await success.screenshot({ path: `${prefix}-success.jpg`, type: 'jpeg', quality: 75 });
console.log(JSON.stringify(out, null, 1));
await browser.close();
