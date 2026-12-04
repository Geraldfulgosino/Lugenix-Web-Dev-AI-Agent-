// Restore all layouts into the running local WordPress from the repo files.
// Usage: node tools/wp/restore.mjs [--only=a,b] [--pages=homepage,blog]
// Steps: verify target -> kit/theme globals -> test form -> import each template
// through Elementor's importer -> insert into its page/post -> navigation.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkdtempSync(path.join(os.tmpdir(), 'lgx-restore-'));
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1];
const only = arg('only')?.split(',');
const pagesOnly = arg('pages')?.split(',');

function run(script, args = {}) {
  const f = path.join(tmp, `${script}.json`);
  writeFileSync(f, JSON.stringify(args));
  const out = execFileSync(process.execPath, [path.join(root, 'tools/wp/run.mjs'), script, '@' + f], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const res = JSON.parse(out);
  if (res && res.error) throw new Error(`${script}: ${res.error}`);
  return res;
}

const info = run('info');
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(info.siteurl)) throw new Error('Refusing: siteurl is not local: ' + info.siteurl);
console.log(`[lgx] target ${info.siteurl} · WP ${info.wp} · Elementor ${info.elementor} · Pro: ${info.elementor_pro}`);

console.log('[lgx] kit globals + theme header/footer:', JSON.stringify(run('setup-kit')));
console.log('[lgx] isolated test form:', JSON.stringify(run('ff-create')));

const index = JSON.parse(readFileSync(path.join(root, 'templates/index.json'), 'utf8'))
  .filter((e) => (!only || only.includes(e.option)) && (!pagesOnly || pagesOnly.includes(e.page)));
// Homepages first so child pages can find their parent.
index.sort((a, b) => (a.page === 'homepage' ? -1 : 0) - (b.page === 'homepage' ? -1 : 0));
run('delete-templates', { titles: index.map((e) => e.templateTitle) });

const results = [];
for (const e of index) {
  const data = readFileSync(path.join(root, e.file));
  const imported = run('import-template', { fileName: path.basename(e.file), fileData: data.toString('base64') });
  const tid = imported[0].template_id;
  const t = e.target;
  const ins = run('insert-template', {
    template_id: tid, post_type: t.post_type, slug: t.slug, title: t.title, parent: t.parent, page_template: t.page_template,
    excerpt: t.excerpt, date: t.date,
    thumbnail_url: t.thumbnail ? 'https://lugenixdigitalservices.com/wp-content/uploads/2026/11/pexels-pavel-danilyuk-7937747.webp' : undefined,
    category: t.post_type === 'post' ? 'Real Estate Industry' : undefined,
  });
  results.push({ option: e.option, page: e.page, template_id: tid, post_id: ins.post_id, url: ins.url, edit: ins.edit, path: e.previewPath });
  console.log(`[lgx] ${e.option} ${e.page.padEnd(9)} template #${tid} -> post #${ins.post_id} ${ins.url}`);
}
const manifest = readFileSync(path.join(root, 'assets/manifest.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const c = l.split(','); return { key: c[0], url: c[1], alt: c[4] === '(decorative)' ? '' : c[4] }; });
console.log('[lgx] alt text applied:', run('set-alts', { media: manifest }).updated.length, 'attachments');
if (!only && !pagesOnly) console.log('[lgx] navigation:', JSON.stringify(run('setup-nav', { pages: results })));
// Merge with earlier runs so partial restores (--only/--pages) keep the other rows.
const urlsFile = path.join(root, 'docs/preview-urls.json');
let previous = [];
try { previous = JSON.parse(readFileSync(urlsFile, 'utf8')); } catch { /* first run */ }
const key = (r) => r.option + '/' + r.page;
const merged = new Map(previous.map((r) => [key(r), r]));
for (const r of results) merged.set(key(r), r);
const order = ['homepage', 'service', 'industry', 'blog'];
writeFileSync(urlsFile, JSON.stringify([...merged.values()].sort((a, b) => a.option.localeCompare(b.option) || order.indexOf(a.page) - order.indexOf(b.page)), null, 1));
console.log('[lgx] wrote docs/preview-urls.json');
