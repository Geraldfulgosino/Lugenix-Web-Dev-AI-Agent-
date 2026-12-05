// UI export round trip for every imported template:
//   1. export through WP admin "Export Template" (real download, tools/qa/ui-export.mjs)
//   2. compare the export with the repo JSON (element tree, widget types, settings;
//      image url/id are site-specific and ignored)
//   3. re-import the exported file with Elementor's importer and insert it into a
//      private scratch page (slug lgx-rt-*) for tools/qa/verify-editor.mjs
// Usage: node roundtrip.mjs <outDir>   (local site only)
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdirSync, writeFileSync, mkdtempSync, appendFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outDir = process.argv[2];
const node = process.execPath;
// Arguments go through a temp file (@file): base64 template data exceeds the Windows command-line limit.
const tmp = mkdtempSync(path.join(os.tmpdir(), 'lgx-rt-'));
let n = 0;
const run = (script, args) => { const f = path.join(tmp, `${n++}.json`); writeFileSync(f, JSON.stringify(args ?? {})); return JSON.parse(execFileSync(node, [path.join(root, 'tools/wp/run.mjs'), script, '@' + f], { encoding: 'utf8', maxBuffer: 1 << 26 })); };

const IGNORE = new Set(['id', 'url', 'source', 'alt']);
// Elementor's exporter adds empty media placeholders ({url:'',id:'',size:''}, []) for
// unset controls; drop empty values and sort keys so only real differences remain.
function clean(v) {
  if (Array.isArray(v)) { const a = v.map(clean).filter((x) => x !== undefined); return a.length ? a : undefined; }
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) { if (IGNORE.has(k) && typeof v[k] !== 'object') continue; const c = clean(v[k]); if (c !== undefined) o[k] = c; }
    return Object.keys(o).length ? o : undefined;
  }
  return v === '' || v === null ? undefined : v;
}
function norm(els) {
  return els.map((e) => ({
    t: e.elType + (e.widgetType ? ':' + e.widgetType : ''),
    s: clean(e.settings ?? {}) ?? {},
    c: norm(e.elements ?? []),
  }));
}
let added = new Set();
function diff(a, b, at = '') {
  const out = [];
  if (a.length !== b.length) out.push(`${at} child count ${a.length} != ${b.length}`);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i].t !== b[i].t) out.push(`${at}/${i} type ${a[i].t} != ${b[i].t}`);
    else {
      // Every setting in the repo file must survive unchanged; keys only the export has
      // are control defaults Elementor writes out (reported separately as "added").
      for (const k of Object.keys(a[i].s)) if (JSON.stringify(a[i].s[k]) !== JSON.stringify(b[i].s[k])) out.push(`${at}/${i} ${a[i].t} ${k} changed`);
      for (const k of Object.keys(b[i].s)) if (!(k in a[i].s)) added.add(`${a[i].t}.${k}=${JSON.stringify(b[i].s[k]).slice(0, 60)}`);
    }
    out.push(...diff(a[i].c, b[i].c, `${at}/${i}`));
  }
  return out;
}
const count = (els) => els.reduce((n, e) => n + 1 + count(e.elements ?? []), 0);

// Site-specific media remapping: image/background URLs that pointed at the live site in the
// repo file and point at this site's media library in the export (expected after import).
function media(els, out = []) {
  for (const e of els) {
    JSON.stringify(e.settings ?? {}, (k, v) => { if (v && typeof v === 'object' && typeof v.url === 'string' && /.(webp|png|jpe?g|gif|svg)$/i.test(v.url)) out.push(v.url); return v; });
    media(e.elements ?? [], out);
  }
  return out;
}

// Original 12 layouts plus the homepage-v2 concepts (templates/index-v2.json), when present.
const index = ['templates/index.json', 'templates/index-v2.json'].filter((f) => existsSync(path.join(root, f))).flatMap((f) => JSON.parse(readFileSync(path.join(root, f), 'utf8')));
const previews = JSON.parse(readFileSync(path.join(root, 'docs/preview-urls.json'), 'utf8'));
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const only = onlyArg ? onlyArg.slice(7).split(',') : null;
mkdirSync(outDir, { recursive: true });
// Resumable: one JSON line per finished template; finished templates are skipped on rerun.
const reportFile = path.join(outDir, 'report.jsonl');
const done = new Set(existsSync(reportFile) ? readFileSync(reportFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return r.option + '-' + r.page; }) : []);
for (const p of previews) {
  const key = `${p.option}-${p.page}`;
  if ((only && !only.includes(key)) || done.has(key)) continue;
  const entry = index.find((e) => e.option === p.option && e.page === p.page);
  const dir = path.join(outDir, key);
  mkdirSync(dir, { recursive: true });
  // Reuse a UI export already downloaded for this template id; otherwise export through the admin UI.
  let name = readdirSync(dir).find((f) => f.startsWith(`elementor-${p.template_id}-`) && f.endsWith(".json"));
  const reused = Boolean(name);
  if (!name) {
    execFileSync(node, [path.join(here, 'ui-export.mjs'), String(p.template_id), dir], { encoding: 'utf8' });
    name = readdirSync(dir).find((f) => f.startsWith(`elementor-${p.template_id}-`) && f.endsWith('.json'));
  }
  const file = path.join(dir, name);
  const exported = JSON.parse(readFileSync(file, 'utf8'));
  const repo = JSON.parse(readFileSync(path.join(root, entry.file), 'utf8'));
  added = new Set();
  const differences = diff(norm(repo.content), norm(exported.content));
  const repoMedia = media(repo.content), expMedia = media(exported.content);
  const remapped = repoMedia.filter((u, i) => u !== expMedia[i] && /lugenixdigitalservices.com|raw.githubusercontent.com/.test(u) && /127.0.0.1:9400/.test(expMedia[i] ?? '')).length;
  const imported = run('import-template', { fileName: path.basename(file), fileData: readFileSync(file).toString('base64') });
  // Blog layouts are re-imported as WordPress Posts (the deliverable type); the rest as Pages.
  const isPost = entry.target.post_type === 'post';
  const ins = run('insert-template', { template_id: imported[0].template_id, post_type: isPost ? 'post' : 'page', slug: `lgx-rt-${key}`, title: isPost ? entry.target.title : `RT ${p.option} ${p.page}`, status: 'private', page_template: isPost ? 'default' : 'elementor_header_footer' });
  const row = { option: p.option, page: p.page, templateId: p.template_id, uiExport: name, exportReused: reused, format: { version: exported.version, type: exported.type, title: exported.title },
    elements: { repo: count(repo.content), export: count(exported.content) }, media: { repo: repoMedia.length, export: expMedia.length, remappedToLocal: remapped },
    differenceCount: differences.length, differences: differences.slice(0, 10), exporterAddedDefaults: [...added],
    reimportTemplate: imported[0].template_id, scratchPostType: isPost ? 'post' : 'page', scratchPost: ins.post_id, scratchUrl: ins.url };
  appendFileSync(reportFile, JSON.stringify(row) + '\n');
  console.error(`[rt] ${key}: ${differences.length} differences, media ${remapped}/${repoMedia.length} remapped, scratch ${row.scratchPostType} #${ins.post_id}`);
}
console.log(readFileSync(reportFile, 'utf8'));
