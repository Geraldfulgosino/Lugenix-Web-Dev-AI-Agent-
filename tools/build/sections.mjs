// Reusable page sections, parameterised by an option theme T.
import { container, heading, text, button, image, iconList, iconBox, imageBox, divider, spacer, shortcode, faq, box } from './lib.mjs';
import { SERVICES, INDUSTRIES, REVIEW, CASE_ARTICLES, PLACEHOLDER_NOTE, ARTICLE, BLOG_META, BLOG_RELATED, slug } from './content.mjs';

export const pads = {
  xl: [box(104, 24), box(80, 24), box(56, 16)],
  lg: [box(88, 24), box(64, 24), box(48, 16)],
  md: [box(64, 24), box(48, 24), box(40, 16)],
  sm: [box(32, 24), box(28, 24), box(24, 16)],
};

/** Boxed full-width section. */
export function section(T, { bg, bgHex, pad = 'lg', id, gap = 32, align, width, bgImage, overlay, minH, title } = {}, children = []) {
  return container({ boxed: true, boxedWidth: width || T.width, bg, bgHex, pad: pads[pad], id, gap, gapM: Math.min(gap, 24), align, bgImage, overlay, minH, tag: 'section', title }, children);
}
export const row = (opts, children) => container({ inner: true, dir: 'row', dirT: opts.dirT, dirM: 'column', gap: opts.gap ?? 32, gapM: 24, align: opts.align, wrap: opts.wrap, justify: opts.justify }, children);
export const col = (opts, children) => container({ inner: true, dir: 'column', width: opts.width, widthT: opts.widthT, widthM: 100, gap: opts.gap ?? 16, gapM: Math.min(opts.gap ?? 16, 16), bg: opts.bg, bgHex: opts.bgHex, pad: opts.pad, radius: opts.radius, border: opts.border, justify: opts.justify, align: opts.align, id: opts.id }, children);
const card = (T, opts, children) => col({ gap: 12, pad: opts.pad || [box(28), box(24), box(22)], radius: T.radius, border: T.cardBorder ? { c: 'lgxline' } : undefined, bg: opts.bg || T.cardBg, width: opts.width, widthT: opts.widthT }, children);

export const eyebrow = (s, c = 'lgxgreendk') => heading(s, { level: 'p', t: 'lgxeyebrow', c });

// ---------------- Heroes ----------------
export function heroSplit(T, { eyebrowText, h1, lead, ctas, img, bg = 'lgxwhite', note }) {
  return section(T, { bg, pad: 'xl' }, [
    row({ align: 'center', gap: 56 }, [
      col({ width: 55, widthT: 55, gap: 20 }, [
        eyebrowText && eyebrow(eyebrowText),
        heading(h1, { level: 'h1', t: T.h1 }),
        text(`<p>${lead}</p>`, { t: 'secondary', c: 'lgxmuted' }),
        row({ gap: 12, wrap: true }, ctas.map((c) => button(c.label, c.url, { style: c.style || T.btn, id: c.id }))),
        note && text(`<p>${note}</p>`, { t: 'lgxsmall', c: 'lgxmuted' }),
      ].filter(Boolean)),
      col({ width: 45, widthT: 45 }, [image(img, { radius: T.imgR, height: 460, heightM: 260 })]),
    ]),
  ]);
}

export function heroOverlay(T, { eyebrowText, h1, lead, ctas, img, minH = 560 }) {
  return section(T, { bgImage: img, overlay: 0.62, pad: 'xl', minH, align: 'flex-start' }, [
    col({ width: 70, widthT: 85, gap: 20 }, [
      eyebrowText && eyebrow(eyebrowText, 'primary'),
      heading(h1, { level: 'h1', t: T.h1, c: 'lgxwhite' }),
      text(`<p>${lead}</p>`, { t: 'secondary', c: 'lgxwhite' }),
      row({ gap: 12, wrap: true }, ctas.map((c) => button(c.label, c.url, { style: c.style || 'green', id: c.id }))),
    ].filter(Boolean)),
  ]);
}

export function heroEditorial(T, { eyebrowText, h1, lead, ctas, img }) {
  return section(T, { bg: 'lgxwhite', pad: 'lg', gap: 40 }, [
    col({ gap: 20, width: 100 }, [
      eyebrow(eyebrowText),
      heading(h1, { level: 'h1', t: T.h1 }),
      row({ gap: 32, align: 'flex-end' }, [
        col({ width: 60 }, [text(`<p>${lead}</p>`, { t: 'secondary', c: 'lgxmuted' })]),
        col({ width: 40 }, [row({ gap: 12, wrap: true }, ctas.map((c) => button(c.label, c.url, { style: c.style || T.btn, id: c.id, radius: T.btnR })))]),
      ]),
    ]),
    image(img, { radius: T.imgR, height: 520, heightM: 240 }),
  ]);
}

// ---------------- Section heading block ----------------
export function sectionHead(T, { eyebrowText, h2, lead, c = 'secondary', leadC = 'lgxmuted', align, width = 70 }) {
  return col({ width, gap: 12, align: align === 'center' ? 'center' : undefined }, [
    eyebrowText && eyebrow(eyebrowText, c === 'lgxwhite' ? 'primary' : 'lgxgreendk'),
    heading(h2, { level: 'h2', t: T.h2, c, align }),
    lead && text(`<p>${lead}</p>`, { t: 'secondary', c: leadC, align }),
  ].filter(Boolean));
}

// ---------------- Services ----------------
export function servicesGrid(T, L, { order = ['web', 'seo', 'email', 'crm', 'perf', 'social'], cols = 3, bg = 'lgxcream', h2 = 'What we do', eyebrowText = 'Services', lead } = {}) {
  const items = order.map((k) => SERVICES.find((s) => s.key === k));
  const w = cols === 3 ? 31 : cols === 2 ? 48 : 23;
  return section(T, { bg }, [
    sectionHead(T, { eyebrowText, h2, lead }),
    row({ gap: 24, wrap: true, dirT: 'row' }, items.map((s) => card(T, { width: w, widthT: 47 }, [
      iconBox(s.name, s.desc, { icon: s.icon, t: T.h3, link: s.url || L.service }),
      button(s.url ? 'Learn more' : 'See the service', s.url || L.service, { style: 'outline', size: 'sm' }),
    ]))),
  ]);
}

/** Compact list of all six services (keeps the full offering discoverable). */
export function servicesList(L, { c = 'text', iconC = 'primary' } = {}) {
  return iconList(SERVICES.map((s) => ({ text: s.name, link: s.url || L.service, icon: 'fas fa-arrow-right' })), { iconC, textC: c });
}

// ---------------- Industries ----------------
export function industriesCards(T, L, { bg = 'lgxwhite', h2 = 'Industries we serve', lead, eyebrowText = 'Industries', images = true } = {}) {
  return section(T, { bg }, [
    sectionHead(T, { eyebrowText, h2, lead }),
    row({ gap: 20, wrap: true, dirT: 'row' }, INDUSTRIES.map((i) => col({ width: 18, widthT: 30, gap: 10 }, images
      ? [imageBox(i.img, i.name, i.desc, { t: T.h3, link: i.url || L.industry })]
      : [iconBox(i.name, i.desc, { icon: i.icon, t: T.h3, link: i.url || L.industry })]))),
  ]);
}

// ---------------- Option A: selected work ----------------
export function workCards(T, { bg = 'lgxwhite', h2 = 'Selected work', lead } = {}) {
  return section(T, { bg, id: 'work' }, [
    sectionHead(T, { eyebrowText: 'Work', h2, lead }),
    row({ gap: 24, dirT: 'column' }, CASE_ARTICLES.map((c) => card(T, { width: 33, widthT: 100, bg: 'lgxwhite', pad: [box(0, 0, 24, 0), box(0, 0, 20, 0), box(0, 0, 20, 0)] }, [
      image(c.img, { height: 220, heightM: 200, radius: T.radius }),
      col({ gap: 10, pad: [box(0, 24, 0, 24), box(0, 20, 0, 20), box(0, 20, 0, 20)] }, [
        heading(c.industry, { level: 'p', t: 'lgxeyebrow', c: 'lgxgreendk' }),
        heading(c.title, { level: 'h3', t: T.h3, link: c.url }),
        text(`<p><strong>Problem:</strong> ${c.problem}</p><p><strong>Approach:</strong> ${c.approach}</p>`, { t: 'lgxsmall', c: 'text' }),
        text(`<p>${PLACEHOLDER_NOTE}</p>`, { t: 'lgxsmall', c: 'accent' }),
        button('Read the published case study', c.url, { style: 'outline', size: 'sm' }),
      ]),
    ]))),
  ]);
}

// ---------------- Inquiry / review form ----------------
/** Split section: context left, form right (stacks on mobile). style 'green' = Option B treatment. */
export function reviewSplit(T, L, { style = 'cream', h2 = REVIEW.h, lead = REVIEW.lead, showNext = true, extra = null } = {}) {
  const green = style === 'green';
  const fg = green ? 'secondary' : 'secondary';
  return section(T, { bg: green ? 'primary' : style === 'ink' ? 'secondary' : 'lgxcream', id: 'request-review', pad: 'lg' }, [
    row({ gap: 48, align: 'flex-start' }, [
      col({ width: 50, gap: 18 }, [
        eyebrow('Proposed offer', style === 'ink' ? 'primary' : green ? 'secondary' : 'lgxgreendk'),
        heading(h2, { level: 'h2', t: T.h2, c: style === 'ink' ? 'lgxwhite' : fg }),
        text(`<p>${lead}</p>`, { t: 'secondary', c: style === 'ink' ? 'lgxwhite' : fg }),
        heading('What to send', { level: 'h3', t: T.h3, c: style === 'ink' ? 'lgxwhite' : fg }),
        iconList(REVIEW.send.map((t) => ({ text: t })), { iconC: style === 'ink' ? 'primary' : green ? 'secondary' : 'primary', textC: style === 'ink' ? 'lgxwhite' : fg }),
        showNext && heading('What happens next', { level: 'h3', t: T.h3, c: style === 'ink' ? 'lgxwhite' : fg }),
        showNext && iconList(REVIEW.next.map((s, i) => ({ text: `${i + 1}. ${s.t}: ${s.d}`, icon: 'fas fa-check-circle' })), { iconC: style === 'ink' ? 'primary' : green ? 'secondary' : 'primary', textC: style === 'ink' ? 'lgxwhite' : fg }),
        extra,
      ].filter(Boolean)),
      col({ width: 50, gap: 12, bg: 'lgxwhite', pad: [box(32), box(28), box(20)], radius: T.radius }, [
        heading('Your details', { level: 'h3', t: T.h3 }),
        shortcode('[lugenix_contact_form]'),
        text(`<p>${REVIEW.formNote}</p>`, { t: 'lgxsmall', c: 'lgxmuted' }),
      ]),
    ]),
  ]);
}

export function ctaBand(T, { h2, lead, label = 'Request a Website Review', url, style = 'ink', bg = 'secondary' }) {
  const light = bg === 'secondary';
  return section(T, { bg, pad: 'md' }, [
    row({ align: 'center', justify: 'space-between', gap: 24 }, [
      col({ width: 65, gap: 8 }, [
        heading(h2, { level: 'h2', t: T.h2, c: light ? 'lgxwhite' : 'secondary' }),
        lead && text(`<p>${lead}</p>`, { t: 'secondary', c: light ? 'lgxwhite' : 'text' }),
      ].filter(Boolean)),
      col({ width: 35, align: 'flex-end', alignM: 'flex-start' }, [button(label, url, { style: light ? 'green' : style })]),
    ]),
  ]);
}

export function faqSection(T, items, { h2 = 'Commonly asked questions', bg = 'lgxwhite', lead } = {}) {
  return section(T, { bg, width: 900 }, [sectionHead(T, { eyebrowText: 'FAQ', h2, lead, width: 100 }), faq(items, { t: T.h3 })]);
}

export function processSteps(T, steps, { bg = 'lgxwhite', h2 = 'How a project runs', eyebrowText = 'Process', lead } = {}) {
  return section(T, { bg }, [
    sectionHead(T, { eyebrowText, h2, lead }),
    row({ gap: 20, wrap: true, dirT: 'row' }, steps.map((s, i) => card(T, { width: 18, widthT: 47 }, [
      heading(String(i + 1).padStart(2, '0'), { level: 'p', t: 'lgxstat', c: 'primary' }),
      heading(s.title, { level: 'h3', t: T.h3 }),
      text(`<p>${s.desc}</p>`, { t: 'lgxsmall' }),
    ]))),
  ]);
}

export function readingList(T, items, { h = 'Further reading', c = 'secondary' } = {}) {
  return col({ gap: 12 }, [heading(h, { level: 'h3', t: T.h3, c }), iconList(items.map((r) => ({ text: r.label, link: r.url, icon: 'fas fa-arrow-right' })), { textC: c === 'lgxwhite' ? 'lgxwhite' : 'text' })]);
}

// ---------------- Blog article ----------------
const h2s = ARTICLE.blocks.filter((b) => b.type === 'heading' && b.level === 'h2');
const h3s = ARTICLE.blocks.filter((b) => b.type === 'heading' && b.level === 'h3');
const headingId = (b) => (b.level === 'h3' ? 'tip-' + (b.text.match(/^(\d+)\./) || [, slug(b.text)])[1] : slug(b.text));
const titleCase = (s) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase().replace(/lugenix digital services/i, 'Lugenix Digital Services') : s);

/** Meta row + featured image (the theme prints the H1 title; it prints no meta or featured image). */
export function blogHeader(T, { width = 760 } = {}) {
  return section(T, { bg: 'lgxwhite', pad: 'sm', width, gap: 20 }, [
    iconList([
      { text: `By ${BLOG_META.author}`, icon: 'fas fa-user' },
      { text: BLOG_META.date, icon: 'fas fa-calendar' },
      { text: BLOG_META.category, icon: 'fas fa-folder', link: 'https://lugenixdigitalservices.com/digital-marketing-industries/real-estate/' },
    ], { inline: true, iconC: 'lgxgreendk', textC: 'lgxmuted', t: 'lgxsmall' }),
    image('idx-featured', { size: 'large', radius: T.imgR, height: 420, heightM: 220 }),
  ]);
}

/** Manual linked table of contents. mode 'full' lists all 28 tips; 'compact' lists H2s + first tip. */
export function toc(T, mode = 'full') {
  const top = [
    { text: titleCase(h2s[0].text), link: '#' + headingId(h2s[0]) },
    { text: titleCase(h2s[1].text), link: '#' + headingId(h2s[1]) },
    { text: titleCase(h2s[2].text), link: '#' + headingId(h2s[2]) },
    { text: '28 ways to strengthen IDX website SEO', link: '#tip-1' },
    { text: titleCase(h2s[3].text), link: '#' + headingId(h2s[3]) },
    { text: titleCase(h2s[4].text), link: '#' + headingId(h2s[4]) },
  ];
  const kids = [heading('In this article', { level: 'p', t: 'lgxeyebrow', c: 'lgxgreendk' }), iconList(top, { icon: 'fas fa-angle-right', gapPx: 6 })];
  if (mode === 'full') {
    const half = Math.ceil(h3s.length / 2);
    kids.push(divider(), heading('The 28 tips', { level: 'p', t: 'lgxeyebrow', c: 'lgxgreendk' }), row({ gap: 16 }, [
      col({ width: 50 }, [iconList(h3s.slice(0, half).map((b) => ({ text: b.text, link: '#' + headingId(b) })), { icon: 'fas fa-hashtag', gapPx: 4, t: 'lgxsmall' })]),
      col({ width: 50 }, [iconList(h3s.slice(half).map((b) => ({ text: b.text, link: '#' + headingId(b) })), { icon: 'fas fa-hashtag', gapPx: 4, t: 'lgxsmall' })]),
    ]));
  }
  return col({ gap: 12, bg: 'lgxcream', pad: [box(28), box(24), box(20)], radius: T.radius, id: 'contents' }, kids);
}

/**
 * Article body as native widgets (verbatim copy). insertAfter: {h2Text|h3Num: element}
 * returns array of widgets/containers to place inside a narrow section.
 */
export function articleBody(T, { insertAfterH2 = {}, h2C = 'secondary' } = {}) {
  const out = [];
  let pendingInsert = null;
  for (const b of ARTICLE.blocks) {
    if (b.type === 'heading') {
      if (pendingInsert) { out.push(pendingInsert); pendingInsert = null; }
      out.push(heading(b.level === 'h2' ? titleCase(b.text) : b.text, { level: b.level, t: b.level === 'h2' ? T.h2 : T.h3, c: h2C, id: headingId(b) }));
      if (b.level === 'h2' && insertAfterH2[b.text]) pendingInsert = insertAfterH2[b.text];
    } else if (b.type === 'html') {
      out.push(text(b.html.replace(/<(ul|ol)>/g, '<$1 style="margin-bottom:1em">')));
    } else if (b.type === 'image') {
      out.push(image('idx-inline', { radius: T.imgR, size: 'large' }));
    }
  }
  if (pendingInsert) out.push(pendingInsert);
  return out;
}

export function blogCta(T, L, { style = 'cream' } = {}) {
  const ink = style === 'ink';
  return col({ gap: 14, bg: ink ? 'secondary' : style === 'green' ? 'lgxmint' : 'lgxcream', pad: [box(36), box(30), box(24)], radius: T.radius, border: style === 'green' ? { c: 'primary', w: 2 } : undefined }, [
    heading(ARTICLE.cta.title, { level: 'h2', t: T.h2, c: ink ? 'lgxwhite' : 'secondary' }),
    text(ARTICLE.cta.html, { c: ink ? 'lgxwhite' : 'text' }),
    row({ gap: 12, wrap: true }, [button('Request a Website Review', L.review, { style: ink ? 'green' : T.btn }), button('See our WordPress service', L.service, { style: ink ? 'white' : 'outline' })]),
  ]);
}

export const relatedLinks = (T, L, { c = 'secondary' } = {}) => readingList(T, [
  ...BLOG_RELATED,
  { label: 'Digital marketing for Real Estate Agencies', url: 'https://lugenixdigitalservices.com/digital-marketing-industries/real-estate/' },
  { label: 'SEO & Content services', url: 'https://lugenixdigitalservices.com/digital-marketing-services/seo-content/' },
], { h: 'Related reading', c });
