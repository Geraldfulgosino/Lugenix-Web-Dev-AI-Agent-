// Build the 12 Elementor templates into templates/option-*/ and an index for import.
// Usage: node tools/build/build-all.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, validate } from './lib.mjs';
import { build, PAGES, THEMES } from './options.mjs';
import { links, BLOG_META } from './content.mjs';

const index = [];
for (const opt of Object.keys(THEMES)) {
  const dir = path.join(ROOT, 'templates', `option-${opt}`);
  mkdirSync(dir, { recursive: true });
  const L = links(opt);
  for (const p of PAGES) {
    const tpl = build(opt, p.key);
    const stats = validate(tpl.content);
    const json = JSON.stringify(tpl);
    writeFileSync(path.join(dir, p.file), json);
    const widgets = {};
    const walk = (els) => els.forEach((e) => { if (e.elType === 'widget') widgets[e.widgetType] = (widgets[e.widgetType] || 0) + 1; walk(e.elements || []); });
    walk(tpl.content);
    const isBlog = p.key === 'blog';
    index.push({
      option: opt, page: p.key, file: `templates/option-${opt}/${p.file}`, templateTitle: tpl.title,
      target: isBlog
        ? { post_type: 'post', slug: L.blog.replace(/\//g, ''), title: BLOG_META.title, excerpt: BLOG_META.excerpt, date: '2026-12-03 21:00:00', page_template: 'default', thumbnail: 'idx-featured' }
        : { post_type: 'page', slug: p.key === 'homepage' ? `option-${opt}` : L[p.key].split('/').filter(Boolean).pop(), parent: p.key === 'homepage' ? null : `option-${opt}`,
            title: p.key === 'homepage' ? `Option ${opt.toUpperCase()} – Lugenix Homepage` : p.key === 'service' ? 'Website Design & WordPress Development' : 'Digital Marketing for Contractors & Construction Firms',
            page_template: 'elementor_header_footer' },
      previewPath: isBlog ? L.blog : L[p.key],
      elements: stats.elements, h1InLayout: stats.h1, widgets, bytes: json.length,
    });
    console.log(`${opt} ${p.key.padEnd(9)} ${String(stats.elements).padStart(4)} elements  h1=${stats.h1}  ${(json.length / 1024).toFixed(0)} KB  ${Object.keys(widgets).join(',')}`);
  }
}
writeFileSync(path.join(ROOT, 'templates', 'index.json'), JSON.stringify(index, null, 1));
