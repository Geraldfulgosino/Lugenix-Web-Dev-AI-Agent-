// Restore the three homepage-v2 concepts into the running LOCAL WordPress.
// Usage: node tools/wp/restore-v2.mjs [--only=a,b]
// Steps: verify target -> setup-v2 (plugin, v2 globals, white logo, concept
// screenshots registered for the importer) -> import each JSON with Elementor's
// importer -> insert into /option-x-v2/ -> alt text. Leaves the original 12 alone.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkdtempSync(path.join(os.tmpdir(), 'lgx-restore-v2-'));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1]?.split(',');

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

const manifest = readFileSync(path.join(root, 'assets/manifest.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const c = l.split(','); return { key: c[0], url: c[1], file: c[2], alt: c[4] === '(decorative)' ? '' : c[4] }; });
const v2media = manifest.filter((m) => m.key.startsWith('v2-')).map((m) => ({ ...m, data: readFileSync(path.join(root, 'assets/v2', m.file)).toString('base64') }));
const setup = run('setup-v2', { media: v2media });
console.log('[lgx] setup-v2:', JSON.stringify({ plugin: setup.plugin, logo: setup.logo_on_dark, kit: setup.kit, media: Object.keys(setup.media).length }));
console.log('[lgx] isolated test form:', JSON.stringify(run('ff-create')));

const index = JSON.parse(readFileSync(path.join(root, 'templates/index-v2.json'), 'utf8')).filter((e) => !only || only.includes(e.option[0]));
run('delete-templates', { titles: index.map((e) => e.templateTitle) });
const results = [];
for (const e of index) {
  const data = readFileSync(path.join(root, e.file));
  const imported = run('import-template', { fileName: path.basename(e.file), fileData: data.toString('base64') });
  const tid = imported[0].template_id;
  const t = e.target;
  const ins = run('insert-template', { template_id: tid, post_type: t.post_type, slug: t.slug, title: t.title, page_template: t.page_template });
  results.push({ option: e.option, page: e.page, template_id: tid, post_id: ins.post_id, url: ins.url, edit: ins.edit, path: e.previewPath });
  console.log(`[lgx] ${e.option} template #${tid} -> page #${ins.post_id} ${ins.url}`);
}
console.log('[lgx] alt text applied:', run('set-alts', { media: manifest }).updated.length, 'attachments');
const urlsFile = path.join(root, 'docs/preview-urls.json');
let previous = [];
try { previous = JSON.parse(readFileSync(urlsFile, 'utf8')); } catch { /* first run */ }
const key = (r) => r.option + '/' + r.page;
const merged = new Map(previous.map((r) => [key(r), r]));
for (const r of results) merged.set(key(r), r);
const order = ['homepage', 'service', 'industry', 'blog'];
writeFileSync(urlsFile, JSON.stringify([...merged.values()].sort((a, b) => a.option.localeCompare(b.option) || order.indexOf(a.page) - order.indexOf(b.page)), null, 1));
console.log('[lgx] wrote docs/preview-urls.json');
