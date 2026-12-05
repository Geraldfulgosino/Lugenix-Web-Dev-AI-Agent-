// Homepage v2 concepts: A v2 Proof First, B v2 Review First, C v2 Story First.
// Native Elementor Free containers + Heading, Text Editor, Image, Button,
// Shortcode and Menu Anchor widgets only. The shared header, reveal motion and
// form-contrast styles come from the "lgx-homepage-v2" plugin, which switches
// on for any page whose content carries the CSS class "lgx-v2-page".
// Usage: node tools/build/v2.mjs   -> templates/option-{a,b,c}-v2/homepage.json
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, container, heading, text, button, image, shortcode, box, px, color, template, validate, resetIds } from './lib.mjs';
import { REVIEW, LIVE } from './content.mjs';

// ------------------------------------------------------------------ copy
// V = verified on the live site (2026-12-05); P = PROPOSED (docs/copy-notes.md).
const COPY = {
  h1: 'WordPress Websites Built to Generate More Inquiries', // P (brief)
  lead: 'Lugenix builds WordPress websites, helps customers find you through search, and connects your inquiry forms to the tools you use to follow up.', // P (brief)
};
const S = `${LIVE}/digital-marketing-services/`;
const I = `${LIVE}/digital-marketing-industries/`;
// V: names and URLs from the live navigation; descriptions condensed from live service copy.
const SERVICES = [
  { name: 'Website Design & WordPress Development', url: `${S}website-design-wordpress-development/`, desc: 'Custom Elementor designs, WooCommerce stores and CRM-ready WordPress sites you can update yourself.' },
  { name: 'SEO & Content', url: `${S}seo-content/`, desc: 'Local SEO, keyword-rich content, technical SEO fixes and blog writing for your industry.' },
  { name: 'Email Marketing Automation', url: `${S}email-marketing-automation/`, desc: 'Welcome sequences, newsletters, drip campaigns and lead nurturing connected to your CRM.' },
  { name: 'CRM Integration', url: `${S}crm-integration/`, desc: 'HubSpot, Zoho and Pipedrive integrations, pipeline automation and lead routing.' },
  { name: 'Performance & Growth', url: `${S}performance-growth/`, desc: 'Google Analytics 4, Looker Studio dashboards and SEO reports on visitors, rankings and conversions.' },
  { name: 'Social Media Management', url: `${S}social-media-management/`, desc: 'Professional branding and social media marketing that keeps your business visible.' },
];
const INDUSTRIES = [
  { name: 'Construction', url: `${I}construction/`, desc: 'Modern websites and SEO for contractors and builders.' },
  { name: 'Dental Clinics', url: `${I}dental-clinics/`, desc: 'Local SEO and patient-focused marketing campaigns.' },
  { name: 'E-Commerce Stores', url: `${I}e-commerce-stores/`, desc: 'Secure, scalable online shops with integrated payments.' },
  { name: 'Real Estate Agencies', url: `${I}real-estate/`, desc: 'Lead-generating websites and CRM automation for agents.' },
  { name: 'Tourism & Travel', url: `${I}tourism-travel/`, desc: 'Websites and social media branding that attract visitors.' },
];
// P: concept projects. These are Lugenix's own design concepts from this project,
// clearly labelled; no client, metric or outcome is claimed.
const WORK = [
  { key: 'v2-work-construction', title: 'Construction industry page', scope: 'Website design · WordPress · SEO & Content',
    detail: 'Each contractor need on the page links to the Lugenix service that answers it and to a published article, so a visitor can go deeper without searching.',
    service: 'Shows how Website Design & WordPress Development and SEO & Content work on one industry page.' },
  { key: 'v2-work-review', title: 'Website Review homepage', scope: 'Website design · WordPress · Inquiry form',
    detail: 'The review form sits directly below the opening section, with visible labels and a plain list of what happens after a visitor sends it.',
    service: 'Shows the inquiry step Lugenix builds into every WordPress site: a short form with clear next steps.' },
];
const CONCEPT_NOTE = 'These are Lugenix design concepts, not client projects. Approved client work will replace them.';

// ------------------------------------------------------------------ helpers
const SEC = { xl: [box(120, 56), box(88, 32), box(64, 20)], lg: [box(112, 56), box(80, 32), box(56, 20)], md: [box(88, 56), box(64, 32), box(48, 20)], sm: [box(64, 56), box(48, 32), box(40, 20)] };
const section = ({ bg, pad = 'lg', id, cls, gap = 48, gapM = 32, title } = {}, children) => {
  const c = container({ boxed: true, boxedWidth: 1280, bg, pad: SEC[pad], id, cls, gap, gapM, tag: 'section', title }, children);
  return c;
};
const row = ({ gap = 48, gapM = 32, align, justify, wrap, dirT, reverseM } = {}, children) => {
  const c = container({ inner: true, dir: 'row', dirT, dirM: reverseM ? 'column-reverse' : 'column', gap, gapM, align, justify, wrap }, children);
  return c;
};
const col = ({ width, widthT, gap = 20, gapM, bg, pad, radius, justify, align, alignM, cls } = {}, children) =>
  container({ inner: true, dir: 'column', width, widthT, widthM: 100, gap, gapM: gapM ?? Math.min(gap, 20), bg, pad, radius, justify, align, alignM, cls }, children);
const set = (el, s) => { Object.assign(el.settings, s); return el; };
const g = (el, globals) => { el.settings.__globals__ = { ...(el.settings.__globals__ || {}), ...globals }; return el; };
const reveal = (el, n = 1) => set(el, { _css_classes: [el.settings._css_classes, n === 1 ? 'lgx-reveal' : `lgx-reveal lgx-reveal-${n}`].filter(Boolean).join(' ') });

const label = (s, c = 'lgxgreendk') => heading(s, { level: 'p', t: 'lgx2label', c });
const h2 = (s, { c = 'secondary', t = 'lgx2h2', id } = {}) => heading(s, { level: 'h2', t, c, id });
const h3 = (s, { c = 'secondary', link } = {}) => heading(s, { level: 'h3', t: 'lgx2h3', c, link });
const p = (html, { c = 'text', t = 'lgx2body' } = {}) => text(html.startsWith('<') ? html : `<p>${html}</p>`, { t, c });

/** Buttons. green: green / black text; hover white (on dark) or black (on light). */
function btn(labelText, url, { kind = 'green', onDark = false, full = false } = {}) {
  const b = button(labelText, url, { style: kind === 'outline' ? 'outline' : kind === 'ink' ? 'ink' : 'green', size: 'md', full });
  set(b, { text_padding: box(17, 30, 17, 30), align_mobile: full ? 'justify' : undefined });
  if (kind === 'green') g(b, { button_background_hover_color: color(onDark ? 'lgxwhite' : 'secondary'), hover_color: color(onDark ? 'secondary' : 'lgxwhite') });
  if (kind === 'outline' && onDark) g(b, { button_text_color: color('lgxwhite'), border_color: color('lgxwhite'), button_background_hover_color: color('lgxwhite'), hover_color: color('secondary') });
  return b;
}
const actions = (onDark, { secondary = true } = {}) => container({ inner: true, dir: 'row', dirM: 'row', gap: 12, gapM: 12, wrap: true, align: 'center' }, [
  btn('Request a Website Review', '#website-review', { onDark }),
  secondary && btn('View Our Work', '#featured-work', { kind: 'outline', onDark }),
].filter(Boolean));

/** Concept screenshot with reserved aspect (natural size), optional frame. */
function shot(key, { radius = 12, shadow = true, border, width, widthM, alignSelf, margin, marginM, z, cls, size = 'full' } = {}) {
  const im = image(key, { size, radius });
  set(im, {
    image_box_shadow_box_shadow_type: shadow ? 'yes' : undefined,
    image_box_shadow_box_shadow: shadow ? { horizontal: 0, vertical: 24, blur: 56, spread: 0, color: 'rgba(0,0,0,0.28)' } : undefined,
    image_border_border: border ? 'solid' : undefined,
    image_border_width: border ? box(border.w) : undefined,
    image_border_color: border ? border.c : undefined,
    _element_width: width ? 'initial' : undefined,
    _element_custom_width: width ? px(width) : undefined,
    _element_custom_width_mobile: widthM ? px(widthM) : undefined,
    _flex_align_self: alignSelf,
    _margin: margin, _margin_mobile: marginM,
    _z_index: z,
    _css_classes: ['lgx-shot', cls].filter(Boolean).join(' '),
  });
  for (const k of Object.keys(im.settings)) if (im.settings[k] === undefined) delete im.settings[k];
  return im;
}
const neg = (top, left = 0) => ({ unit: 'px', top: String(top), right: '0', bottom: '0', left: String(left), isLinked: false });

// ------------------------------------------------------------------ shared sections
function hero(variant) {
  if (variant === 'a') {
    // 55/45 split: text left; desktop screenshot in a green offset frame with a phone crop.
    return section({ bg: 'secondary', pad: 'xl', cls: 'lgx-v2-page lgx-v2-a', title: 'Hero', id: 'top' }, [
      row({ align: 'center', gap: 64, gapM: 48, dirT: 'column' }, [
        col({ width: 55, widthT: 100, gap: 28 }, [
          heading(COPY.h1, { level: 'h1', t: 'lgx2h1a', c: 'lgxwhite' }),
          p(COPY.lead, { t: 'lgx2lead', c: 'lgx2mutedd' }),
          actions(true),
        ]),
        col({ width: 45, widthT: 100, gap: 0 }, [
          container({ inner: true, dir: 'column', bg: 'primary', radius: 16, pad: [box(28, 0, 0, 28), box(24, 0, 0, 24), box(16, 0, 0, 16)] }, [
            shot('v2-hero-desktop', { radius: 10, shadow: true }),
          ]),
          shot('v2-hero-mobile', { radius: 22, border: { w: 6, c: '#000000' }, width: 150, widthM: 104, alignSelf: 'flex-end', margin: neg(-190, 0), marginM: neg(-120, 0), z: 2, shadow: true }),
        ]),
      ]),
    ]);
  }
  if (variant === 'b') {
    // Compact split: offer and actions together, one clean project visual.
    return section({ bg: 'secondary', pad: 'md', cls: 'lgx-v2-page lgx-v2-b', title: 'Hero', id: 'top' }, [
      row({ align: 'center', gap: 56, gapM: 36, dirT: 'column' }, [
        col({ width: 58, widthT: 100, gap: 24 }, [
          heading(COPY.h1, { level: 'h1', t: 'lgx2h1b', c: 'lgxwhite' }),
          p(COPY.lead, { t: 'lgx2lead', c: 'lgx2mutedd' }),
          actions(true),
        ]),
        col({ width: 42, widthT: 100 }, [shot('v2-walk-service', { radius: 12 })]),
      ]),
    ]);
  }
  // C: spacious, asymmetric. Headline spans wide; visual sits low and to the right.
  return section({ bg: 'secondary', pad: 'xl', cls: 'lgx-v2-page lgx-v2-c', title: 'Hero', id: 'top', gap: 56 }, [
    col({ width: 88, widthT: 100, gap: 0 }, [heading(COPY.h1, { level: 'h1', t: 'lgx2h1c', c: 'lgxwhite' })]),
    row({ align: 'flex-end', gap: 64, gapM: 40 }, [
      col({ width: 34, widthT: 100, gap: 28, justify: 'flex-end' }, [
        p(COPY.lead, { t: 'lgx2lead', c: 'lgx2mutedd' }),
        actions(true),
      ]),
      col({ width: 66, widthT: 100, gap: 0 }, [
        container({ inner: true, dir: 'column', bg: 'lgx2charcoal', radius: 18, pad: [box(32, 32, 0, 32), box(24, 24, 0, 24), box(14, 14, 0, 14)] }, [
          shot('v2-hero-alt', { radius: 10, shadow: false }),
        ]),
      ]),
    ]),
  ]);
}

function reviewSection(variant, { pad = 'lg' } = {}) {
  const left = col({ width: 46, widthT: 100, gap: 22 }, [
    h2('Request a Website Review', { t: variant === 'c' ? 'lgx2h2c' : 'lgx2h2' }),
    p(REVIEW.lead, { t: 'lgx2lead', c: 'secondary' }),
    h3('What happens next'),
    p(`<ol style="margin:0;padding-left:1.25em">${REVIEW.next.map((s) => `<li style="margin-bottom:.6em"><strong>${s.t}.</strong> ${s.d}</li>`).join('')}</ol>`, { c: 'secondary' }),
  ]);
  const right = col({ width: 54, widthT: 100, gap: 16, bg: 'lgxwhite', radius: 20, pad: [box(40), box(32), box(24, 20, 24, 20)] }, [
    h3('Your details'),
    shortcode('[lugenix_contact_form]'),
    p(REVIEW.formNote, { t: 'lgx2small', c: 'lgxmuted' }),
  ]);
  return section({ bg: 'primary', pad, id: 'website-review', title: 'Website review (form)' }, [row({ gap: 56, gapM: 32, align: 'flex-start' }, [left, right])]);
}

function featuredHead(variant, { bg = 'lgxcream' } = {}) {
  const c = bg === 'secondary';
  return row({ align: 'flex-end', justify: 'space-between', gap: 48, gapM: 16 }, [
    col({ width: 55, widthT: 60, gap: 0 }, [h2('Featured Work', { t: variant === 'c' ? 'lgx2h2c' : 'lgx2h2', c: c ? 'lgxwhite' : 'secondary' })]),
    col({ width: 38, widthT: 40, gap: 8 }, [p(`Two recent Lugenix concepts: how a page is structured, what each section is for, and how it leads to an inquiry. ${CONCEPT_NOTE}`, { c: c ? 'lgx2mutedd' : 'lgxmuted', t: 'lgx2small' })]),
  ]);
}
function workCard(w, { n = 1, showService = false, big = false } = {}) {
  return col({ width: undefined, gap: 16 }, [
    reveal(shot(w.key, { radius: 14, shadow: false }), n),
    label(`Lugenix Concept · ${w.scope}`, 'lgxgreendk'),
    heading(w.title, { level: 'h3', t: big ? 'lgx2h2' : 'lgx2h3', c: 'secondary' }),
    p(w.detail, { c: 'text' }),
    showService && p(w.service, { c: 'lgxmuted', t: 'lgx2small' }),
  ].filter(Boolean));
}
function featuredEqual(variant, opts = {}) {
  const cards = WORK.map((w, i) => set(workCard(w, { n: i + 1, ...opts }), { width: { unit: '%', size: 50, sizes: [] }, width_mobile: { unit: '%', size: 100, sizes: [] } }));
  return section({ bg: 'lgxcream', id: 'featured-work', title: 'Featured Work', gap: 56 }, [
    featuredHead(variant),
    row({ gap: 32, gapM: 56, align: 'flex-start' }, cards),
  ]);
}

function servicesSection(variant, { bg = 'lgxwhite' } = {}) {
  const head = variant === 'c'
    ? col({ width: 70, gap: 16 }, [h2('Six services, one connected website', { t: 'lgx2h2c' }), p('Start with the website, help customers find it, then make sure every inquiry is followed up.', { t: 'lgx2lead', c: 'lgxmuted' })])
    : col({ width: 70, gap: 16 }, [h2(variant === 'b' ? 'What we build and connect' : 'Services'), p('Start with the website, help customers find it, then make sure every inquiry is followed up.', { t: 'lgx2lead', c: 'lgxmuted' })]);
  const cells = SERVICES.map((s) => set(col({ gap: 10, pad: [box(28, 0, 28, 0), box(24, 0, 24, 0), box(20, 0, 20, 0)] }, [
    h3(s.name, { link: s.url }),
    p(s.desc, { c: 'lgxmuted' }),
  ]), { width: { unit: '%', size: 31, sizes: [] }, width_tablet: { unit: '%', size: 47, sizes: [] }, width_mobile: { unit: '%', size: 100, sizes: [] },
    border_border: 'solid', border_width: { unit: 'px', top: '1', right: '0', bottom: '0', left: '0', isLinked: false } , __globals__: { border_color: color('lgxline') } }));
  return section({ bg, title: 'Services', gap: 40 }, [head, row({ gap: 32, gapM: 0, wrap: true, dirT: 'row', align: 'flex-start' }, cells)]);
}

function industriesSection(variant, { bg = 'lgxwhite' } = {}) {
  const items = INDUSTRIES.map((x) => set(col({ gap: 8, pad: [box(24), box(20), box(20)], radius: 16, bg: 'lgxmint' }, [
    h3(x.name, { link: x.url }),
    p(x.desc, { c: 'secondary', t: 'lgx2small' }),
  ]), { width: { unit: '%', size: 18.4, sizes: [] }, width_tablet: { unit: '%', size: 31, sizes: [] }, width_mobile: { unit: '%', size: 100, sizes: [] } }));
  return section({ bg, title: 'Industries', gap: 40, pad: variant === 'b' ? 'md' : 'lg' }, [
    row({ align: 'flex-end', justify: 'space-between', gap: 32, gapM: 12 }, [
      col({ width: 60, gap: 0 }, [h2('Industries we work with', { t: variant === 'c' ? 'lgx2h2c' : 'lgx2h2' })]),
      col({ width: 35, gap: 0 }, [p(`<a href="${I}">All industries</a>`, { t: 'lgx2body' })]),
    ]),
    row({ gap: 16, gapM: 12, wrap: true, dirT: 'row', align: 'stretch' }, items),
  ]);
}

function ctaBand(h, lead, { bg = 'secondary', label: l = 'Request a Website Review', variant } = {}) {
  const dark = bg === 'secondary';
  return section({ bg, pad: 'md', title: 'Call to action' }, [
    row({ align: 'center', justify: 'space-between', gap: 32, gapM: 24 }, [
      col({ width: 64, gap: 12 }, [h2(h, { c: dark ? 'lgxwhite' : 'secondary', t: variant === 'c' ? 'lgx2h2c' : 'lgx2h2' }), lead && p(lead, { t: 'lgx2lead', c: dark ? 'lgx2mutedd' : 'text' })].filter(Boolean)),
      col({ width: 32, gap: 0, align: 'flex-end', alignM: 'flex-start' }, [btn(l, '#website-review', { onDark: dark })]),
    ]),
  ]);
}

// ------------------------------------------------------------------ A v2 — Proof First
function buildA() {
  const steps = [
    { key: 'v2-walk-service', phone: false, h: 'Desktop: finding the right service',
      d: 'The service page opens with the service name as its only main heading and places the review action beside the introduction, so a visitor knows where they are and what to do next.' },
    { key: 'v2-walk-reading', phone: true, h: 'Mobile: reading a long guide',
      d: 'Articles use short sections, real headings and a table of contents, so a long guide stays easy to follow on a phone.' },
    { key: 'v2-walk-inquiry', phone: true, h: 'The inquiry step',
      d: 'The form asks for four things — name, work email, website and an optional note — and its labels stay visible while the visitor types.' },
  ];
  const walk = section({ bg: 'lgxwhite', title: 'Project walkthrough', gap: 72, gapM: 48 }, [
    col({ width: 70, gap: 16 }, [
      h2('One concept, three screens'),
      p('A walk through the Lugenix construction and service concepts: how a visitor finds a service on desktop, reads on a phone, and reaches the form.', { t: 'lgx2lead', c: 'lgxmuted' }),
    ]),
    ...steps.map((s, i) => row({ align: 'center', gap: 64, gapM: 24, reverseM: false }, [
      col({ width: 58, widthT: 55, gap: 0, bg: 'lgxcream', radius: 20, pad: s.phone ? [box(40, 40, 40, 40), box(32), box(24)] : [box(32), box(24), box(16)], align: 'center' }, [
        reveal(s.phone ? shot(s.key, { radius: 18, border: { w: 6, c: '#000000' }, width: 240, widthM: 210 }) : shot(s.key, { radius: 10 }), 1),
      ]),
      col({ width: 42, widthT: 45, gap: 14 }, [label(`Screen ${i + 1} of 3`), h3(s.h), p(s.d)]),
    ])),
  ]);
  return [
    hero('a'),
    featuredEqual('a'),
    walk,
    ctaBand('See what we would change first on your site', 'Send us your website address and what you want it to do better.', { variant: 'a' }),
    servicesSection('a', { bg: 'lgxwhite' }),
    industriesSection('a', { bg: 'lgxcream' }),
    reviewSection('a'),
  ];
}

// ------------------------------------------------------------------ B v2 — Review First
function buildB() {
  return [
    hero('b'),
    reviewSection('b', { pad: 'md' }),
    featuredEqual('b', { showService: true }),
    servicesSection('b', { bg: 'lgxwhite' }),
    industriesSection('b', { bg: 'lgxcream' }),
    ctaBand('Ready for a second opinion on your website?', 'The review form is at the top of this page.', { label: 'Go to the review form', variant: 'b' }),
  ];
}

// ------------------------------------------------------------------ C v2 — Story First
function buildC() {
  const intro = section({ bg: 'lgxwhite', title: 'Editorial intro', gap: 64, gapM: 32 }, [
    col({ width: 80, widthT: 100, gap: 0 }, [h2('From First Visit to First Inquiry', { t: 'lgx2h2c' })]),
    row({ align: 'flex-start', gap: 72, gapM: 32 }, [
      col({ width: 56, widthT: 55, gap: 0 }, [
        container({ inner: true, dir: 'column', bg: 'primary', radius: 0, pad: [box(0, 32, 32, 0), box(0, 24, 24, 0), box(0, 16, 16, 0)] }, [reveal(image('team-table', { size: 'large' }))]),
      ]),
      col({ width: 44, widthT: 45, gap: 20, pad: [box(96, 0, 0, 0), box(40, 0, 0, 0), box(0)] }, [
        p('Most visitors decide quickly whether a business can help them. They look for their problem in your services, check your work to see if you can be trusted with it, and then look for an easy way to ask.', { t: 'lgx2lead', c: 'secondary' }),
        p('A Lugenix website is planned around those three moments. The next sections follow one visitor through them, using pages from our own concepts.', { c: 'lgxmuted' }),
      ]),
    ]),
  ]);
  const beats = [
    { key: 'v2-walk-service', h: 'They find a service that matches their problem', d: 'Services are named the way customers search for them, and each page explains what is included before asking for anything.' },
    { key: 'v2-story-evaluate', h: 'They judge the business by its work', d: 'Industry pages show what a contractor actually needs online — project pages, service-area pages, local search, follow-up — each tied to a service and an article.' },
    { key: 'v2-walk-inquiry', phone: true, h: 'They send an inquiry', d: 'The form is short, its labels stay visible, and the page says what happens after the request is sent.' },
  ];
  const story = section({ bg: 'lgxcream', title: 'Story beats', gap: 112, gapM: 64 }, beats.map((b, i) => {
    const imgCol = col({ width: 58, widthT: 55, gap: 0, align: 'center', bg: b.phone ? 'lgxmint' : undefined, radius: b.phone ? 20 : undefined, pad: b.phone ? [box(48), box(32), box(24)] : undefined }, [
      reveal(b.phone ? shot(b.key, { radius: 18, border: { w: 6, c: '#000000' }, width: 300, widthM: 230 }) : shot(b.key, { radius: 6 }), 1),
    ]);
    const txt = col({ width: 42, widthT: 45, gap: 16, justify: 'center' }, [h3(b.h), p(b.d, { t: 'lgx2lead', c: 'text' })]);
    // Alternate sides on desktop; on mobile the heading and text always come first.
    return row({ align: 'center', gap: 80, gapM: 24, reverseM: i % 2 === 0 }, i % 2 === 0 ? [imgCol, txt] : [txt, imgCol]);
  }));
  // Mobile order: text before image in every beat (column-reverse when the image is first).
  const work = section({ bg: 'lgxwhite', id: 'featured-work', title: 'Featured Work', gap: 56 }, [
    featuredHead('c', { bg: 'lgxwhite' }),
    row({ gap: 40, gapM: 56, align: 'flex-start' }, [
      set(workCard(WORK[0], { n: 1, big: true }), { width: { unit: '%', size: 62, sizes: [] }, width_mobile: { unit: '%', size: 100, sizes: [] } }),
      set(workCard(WORK[1], { n: 2 }), { width: { unit: '%', size: 38, sizes: [] }, width_mobile: { unit: '%', size: 100, sizes: [] }, padding: { unit: 'px', top: '120', right: '0', bottom: '0', left: '0', isLinked: false }, padding_mobile: box(0) }),
    ]),
  ]);
  return [
    hero('c'),
    intro,
    story,
    ctaBand('Want to see how your site handles those three moments?', 'We will look at it and follow up by email with what we would change first.', { variant: 'c' }),
    work,
    servicesSection('c', { bg: 'lgxcream' }),
    industriesSection('c', { bg: 'lgxwhite' }),
    reviewSection('c'),
  ];
}

// ------------------------------------------------------------------ write
const VARIANTS = [
  { opt: 'a', name: 'Proof First', build: buildA },
  { opt: 'b', name: 'Review First', build: buildB },
  { opt: 'c', name: 'Story First', build: buildC },
];
export const V2_INDEX = [];
for (const v of VARIANTS) {
  resetIds(`lgx-v2-${v.opt}`);
  const tpl = template(`Option ${v.opt.toUpperCase()} v2 – Homepage (${v.name})`, v.build());
  const stats = validate(tpl.content);
  const json = JSON.stringify(tpl);
  // Structural checks specific to v2: one review form, unique anchors, marker class.
  const count = (re) => (json.match(re) || []).length;
  if (count(/\[lugenix_contact_form\]/g) !== 1) throw new Error(v.opt + ': expected exactly one form');
  if (count(/"_element_id":"website-review"/g) !== 1 || count(/"_element_id":"featured-work"/g) !== 1) throw new Error(v.opt + ': anchors');
  if (!json.includes('lgx-v2-page')) throw new Error(v.opt + ': marker class missing');
  const dir = path.join(ROOT, 'templates', `option-${v.opt}-v2`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'homepage.json'), json);
  const widgets = {};
  const walk = (els) => els.forEach((e) => { if (e.elType === 'widget') widgets[e.widgetType] = (widgets[e.widgetType] || 0) + 1; walk(e.elements || []); });
  walk(tpl.content);
  V2_INDEX.push({ option: `${v.opt}-v2`, page: 'homepage', file: `templates/option-${v.opt}-v2/homepage.json`, templateTitle: tpl.title,
    target: { post_type: 'page', slug: `option-${v.opt}-v2`, parent: null, title: `Option ${v.opt.toUpperCase()} v2 – Lugenix Homepage (${v.name})`, page_template: 'elementor_header_footer' },
    previewPath: `/option-${v.opt}-v2/`, elements: stats.elements, h1InLayout: stats.h1, widgets, bytes: json.length });
  console.log(`${v.opt}-v2 ${String(stats.elements).padStart(4)} elements  h1=${stats.h1}  ${(json.length / 1024).toFixed(0)} KB  ${JSON.stringify(widgets)}`);
}
writeFileSync(path.join(ROOT, 'templates', 'index-v2.json'), JSON.stringify(V2_INDEX, null, 1));
