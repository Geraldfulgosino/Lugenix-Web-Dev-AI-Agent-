// Convert the saved live article HTML (reference copy) into ordered content blocks.
// Usage: node tools/build/extract-article.mjs <blog-article-raw.html> > tools/build/data/idx-article.json
import { readFileSync } from 'node:fs';
const raw = readFileSync(process.argv[2], 'utf8');
const dec = s => s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const clean = html => html
  .replace(/<(\/?)(p|ul|ol|li|strong|em|b|i|br)\b[^>]*>/gi, '<$1$2>')
  .replace(/<\/?(span|div|a|font)[^>]*>/gi, '')
  .replace(/<b>/g, '<strong>').replace(/<\/b>/g, '</strong>')
  .replace(/<i>/g, '<em>').replace(/<\/i>/g, '</em>')
  .replace(/<p>\s*(&nbsp;)?\s*<\/p>/g, '')
  .replace(/\s+/g, ' ').replace(/> </g, '><').trim();
// Walk widgets in document order.
const re = /data-widget_type="(heading|text-editor|image-box)\.default"[\s\S]*?(?=data-widget_type="|$)/g;
const blocks = []; let m;
while ((m = re.exec(raw))) {
  const chunk = m[0];
  if (m[1] === 'heading') {
    const h = chunk.match(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/);
    if (!h) continue;
    const text = dec(h[2].replace(/<[^>]+>/g, ''));
    blocks.push({ type: 'heading', level: h[1], text });
  } else if (m[1] === 'text-editor') {
    const inner = chunk.replace(/^[^>]*>/, '').replace(/<\/div>\s*<\/div>[\s\S]*$/, '');
    const html = clean(inner);
    if (html.replace(/<[^>]+>/g, '').trim()) blocks.push({ type: 'html', html });
  } else {
    const src = (chunk.match(/<img[^>]+src="([^"]+)"/) || [])[1];
    const alt = (chunk.match(/<img[^>]+alt="([^"]*)"/) || [])[1] || '';
    const title = dec(((chunk.match(/<(h[1-6])[^>]*class="elementor-image-box-title"[^>]*>([\s\S]*?)<\/\1>/) || [])[2] || '').replace(/<[^>]+>/g, ''));
    const desc = clean((chunk.match(/<p class="elementor-image-box-description">([\s\S]*?)<\/p>/) || [])[1] || '');
    blocks.push({ type: 'image', src, alt, title, desc });
  }
}
// ---- normalise: split H2s out of text blocks, flatten example headings ----
const out = [];
for (const b of blocks) {
  if (b.type !== 'html') { out.push(b); continue; }
  // Drop the truncated opening tag of the next widget wrapper, then any divs.
  let html = b.html.replace(/<div[^>]*$/i, '').replace(/<\/?div[^>]*>/gi, '');
  // Example headings inside numbered sections -> bold paragraphs (copy unchanged).
  html = html.replace(/<(h[34])[^>]*>([\s\S]*?)<\/(h[34])>/gi, (_, t, inner) => {
    const txt = inner.replace(/<[^>]+>/g, '').trim();
    return txt ? '<p class="lgx-example"><strong>' + txt + '</strong></p>' : '';
  });
  const parts = html.split(/(<h2[^>]*>[\s\S]*?<\/h2>)/i);
  for (const p of parts) {
    const h = p.match(/^<h2[^>]*>([\s\S]*?)<\/h2>$/i);
    if (h) out.push({ type: 'heading', level: 'h2', text: dec(h[1].replace(/<[^>]+>/g, '')) });
    else if (p.replace(/<[^>]+>/g, '').trim()) out.push({ type: 'html', html: p.trim() });
  }
}
// The live closing "CALL TO ACTION" section becomes a cta block (verified copy).
const ci = out.findIndex(b => b.type === 'heading' && /^CALL TO ACTION$/i.test(b.text));
let cta = null;
if (ci > -1) {
  const after = out.slice(ci + 1).filter(b => b.type === 'html').map(b => b.html).join('');
  const title = (after.match(/<p class="lgx-example"><strong>([\s\S]*?)<\/strong><\/p>/) || [])[1] || '';
  cta = { title, html: after.replace(/<p class="lgx-example">[\s\S]*?<\/p>/, '') };
  out.splice(ci);
}
blocks.length = 0; blocks.push(...out);
console.log(JSON.stringify({ cta, source: 'https://lugenixdigitalservices.com/idx-websites-and-seo-what-real-estate-agents-need-to-know/', fetched: '2026-12-04', blocks }, null, 1));
