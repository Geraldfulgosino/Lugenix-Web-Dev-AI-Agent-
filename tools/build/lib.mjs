// Elementor Free JSON helpers. Output matches the structure of the real export
// produced by Elementor 4.4.2 in this project (templates/_reference/*.json):
// { content: [...], page_settings: [], version: "0.4", title, type: "page" }
// Only containers and Free widgets verified in the installed version are used.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const FREE_WIDGETS = new Set(['heading', 'text-editor', 'button', 'image', 'icon', 'icon-box', 'image-box', 'icon-list', 'divider', 'spacer', 'shortcode', 'menu-anchor', 'nested-accordion']);

// ---------- deterministic ids ----------
let seed = 'lgx', counter = 0;
export function resetIds(s) { seed = s; counter = 0; }
const nid = () => createHash('md5').update(`${seed}:${counter++}`).digest('hex').slice(0, 7);

// ---------- units ----------
export const px = (size) => ({ unit: 'px', size, sizes: [] });
export const pct = (size) => ({ unit: '%', size, sizes: [] });
export const box = (t, r = t, b = t, l = r, unit = 'px') => ({ unit, top: String(t), right: String(r), bottom: String(b), left: String(l), isLinked: t === r && r === b && b === l });
export const gap = (n) => ({ column: String(n), row: String(n), isLinked: true, unit: 'px', size: n });
export const color = (id) => `globals/colors?id=${id}`;
export const typo = (id) => `globals/typography?id=${id}`;

// ---------- media (manifest-driven) ----------
const manifest = readFileSync(path.join(ROOT, 'assets/manifest.csv'), 'utf8').trim().split(/\r?\n/).slice(1)
  .map((line, i) => { const c = line.split(','); return { key: c[0], url: c[1], alt: c[4], id: 9001 + i }; });
export function media(key) {
  const m = manifest.find((x) => x.key === key);
  if (!m) throw new Error('Unknown media key ' + key);
  // A stable non-empty id lets Elementor's importer reuse an attachment that was
  // already downloaded from the same URL (it looks up sha1(url) only when id is set).
  return { url: m.url, id: m.id, size: '', alt: m.alt, source: 'library' };
}
export const altOf = (key) => manifest.find((x) => x.key === key).alt;

// ---------- elements ----------
function el(elType, settings, elements = [], extra = {}) {
  return { id: nid(), settings, elements, isInner: false, ...extra, elType };
}
function clean(o) { for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]; return o; }
function withGlobals(settings, globals) {
  const g = clean({ ...globals });
  if (Object.keys(g).length) settings.__globals__ = g;
  return clean(settings);
}

/**
 * Container (flexbox). opts:
 *  dir: 'row'|'column', dirT, dirM, boxed (bool), width (%), widthT, widthM, gap, pad [d,t,m] (box()),
 *  bg (global color id), bgImage (media key), overlay (0..1), align, justify, wrap, minH, radius, border, id, cls, tag, inner
 */
export function container(opts = {}, children = []) {
  const s = {
    content_width: opts.boxed ? 'boxed' : 'full',
    boxed_width: opts.boxed && opts.boxedWidth ? px(opts.boxedWidth) : undefined,
    flex_direction: opts.dir || 'column',
    flex_direction_tablet: opts.dirT,
    flex_direction_mobile: opts.dirM,
    flex_justify_content: opts.justify,
    flex_align_items: opts.align,
    flex_align_items_mobile: opts.alignM,
    flex_wrap: opts.wrap ? 'wrap' : undefined,
    flex_gap: opts.gap !== undefined ? gap(opts.gap) : undefined,
    flex_gap_mobile: opts.gapM !== undefined ? gap(opts.gapM) : undefined,
    width: opts.width !== undefined ? pct(opts.width) : undefined,
    width_tablet: opts.widthT !== undefined ? pct(opts.widthT) : undefined,
    width_mobile: opts.widthM !== undefined ? pct(opts.widthM) : undefined,
    min_height: opts.minH ? (typeof opts.minH === 'object' ? opts.minH : px(opts.minH)) : undefined,
    min_height_mobile: opts.minHM !== undefined ? px(opts.minHM) : undefined,
    padding: opts.pad ? opts.pad[0] : undefined,
    padding_tablet: opts.pad ? opts.pad[1] : undefined,
    padding_mobile: opts.pad ? opts.pad[2] : undefined,
    margin: opts.margin,
    background_background: opts.bg || opts.bgImage ? 'classic' : undefined,
    background_color: opts.bgHex,
    background_image: opts.bgImage ? media(opts.bgImage) : undefined,
    background_position: opts.bgImage ? 'center center' : undefined,
    background_size: opts.bgImage ? 'cover' : undefined,
    background_overlay_background: opts.overlay !== undefined ? 'classic' : undefined,
    background_overlay_color: opts.overlay !== undefined ? '#000000' : undefined,
    background_overlay_opacity: opts.overlay !== undefined ? { unit: 'px', size: opts.overlay, sizes: [] } : undefined,
    border_border: opts.border ? 'solid' : undefined,
    border_width: opts.border ? box(opts.border.w ?? 1) : undefined,
    border_color: undefined,
    border_radius: opts.radius !== undefined ? box(opts.radius) : undefined,
    overflow: opts.radius !== undefined && opts.bgImage ? 'hidden' : undefined,
    _element_id: opts.id,
    css_classes: opts.cls,
    html_tag: opts.tag,
    _title: opts.title,
  };
  return el('container', withGlobals(s, {
    background_color: opts.bg ? color(opts.bg) : undefined,
    border_color: opts.border ? color(opts.border.c || 'lgxline') : undefined,
  }), children, { isInner: !!opts.inner });
}

/** Heading: level 'h1'..'h6', t = typography global id, c = colour global id. */
export function heading(title, { level = 'h2', t, c = 'secondary', align, alignM, id, link, cls } = {}) {
  return el('widget', withGlobals({
    title, header_size: level, align, align_mobile: alignM, _element_id: id, _css_classes: cls,
    link: link ? { url: link, is_external: '', nofollow: '' } : undefined,
  }, { typography_typography: t ? typo(t) : undefined, title_color: c ? color(c) : undefined }), [], { widgetType: 'heading' });
}

/** Text Editor with HTML (paragraphs/lists/links only). */
export function text(html, { t = 'text', c = 'text', align, alignM, id, cls } = {}) {
  return el('widget', withGlobals({ editor: html, align, align_mobile: alignM, _element_id: id, _css_classes: cls }, {
    typography_typography: t ? typo(t) : undefined, text_color: c ? color(c) : undefined,
  }), [], { widgetType: 'text-editor' });
}

/**
 * Button. style: 'green' (green bg, black text), 'ink' (black bg, white text),
 * 'outline' (transparent, ink border), 'white' (white bg, black text). Hover: black bg/white text,
 * or green bg/black text for 'ink'.
 */
export function button(label, url, { style = 'green', align, alignM, full = false, id, icon, size = 'lg', radius = 30 } = {}) {
  const map = {
    green: { bg: 'primary', fg: 'secondary', hbg: 'secondary', hfg: 'lgxwhite' },
    ink: { bg: 'secondary', fg: 'lgxwhite', hbg: 'primary', hfg: 'secondary' },
    white: { bg: 'lgxwhite', fg: 'secondary', hbg: 'secondary', hfg: 'lgxwhite' },
    outline: { bg: null, fg: 'secondary', hbg: 'secondary', hfg: 'lgxwhite' },
  }[style];
  return el('widget', withGlobals({
    text: label, link: { url, is_external: '', nofollow: '' },
    align: full ? 'justify' : align, align_mobile: full ? 'justify' : alignM, size,
    background_background: 'classic',
    background_color: map.bg ? undefined : '#FFFFFF00', // outline: explicit transparent so the kit button colour does not apply
    button_background_hover_background: 'classic',
    border_border: style === 'outline' ? 'solid' : undefined,
    border_width: style === 'outline' ? box(2) : undefined,
    border_radius: box(radius),
    text_padding: box(16, 28, 16, 28),
    button_css_id: id,
    selected_icon: icon ? { value: icon, library: 'fa-solid' } : undefined,
    icon_align: icon ? 'row-reverse' : undefined,
    icon_indent: icon ? px(10) : undefined,
  }, {
    typography_typography: typo('accent'),
    background_color: map.bg ? color(map.bg) : undefined,
    button_text_color: color(map.fg),
    button_background_hover_color: color(map.hbg),
    hover_color: color(map.hfg),
    border_color: style === 'outline' ? color('secondary') : undefined,
  }), [], { widgetType: 'button' });
}

/** Image widget from the media manifest. */
export function image(key, { size = 'large', radius = 0, height, heightM, alt, link, caption, align = 'center' } = {}) {
  const img = media(key);
  if (alt) img.alt = alt;
  return el('widget', clean({
    image: img, image_size: size, align,
    width: pct(100),
    height: height ? px(height) : undefined,
    height_mobile: heightM ? px(heightM) : undefined,
    'object-fit': height ? 'cover' : undefined,
    image_border_radius: radius ? box(radius) : undefined,
    link_to: link ? 'custom' : undefined,
    link: link ? { url: link, is_external: '', nofollow: '' } : undefined,
    caption_source: caption ? 'custom' : undefined,
    caption: caption,
  }), [], { widgetType: 'image' });
}

/** Icon list. items: [{text, link?, icon?}] */
export function iconList(items, { icon = 'fas fa-check', inline = false, iconC = 'primary', textC = 'text', t = 'text', divider = false, gapPx = 10 } = {}) {
  return el('widget', withGlobals({
    view: inline ? 'inline' : 'traditional',
    icon_list: items.map((i) => clean({ _id: nid(), text: i.text, selected_icon: { value: i.icon || icon, library: 'fa-solid' }, link: i.link ? { url: i.link, is_external: '', nofollow: '' } : undefined })),
    space_between: px(gapPx),
    icon_size: px(16),
    divider: divider ? 'yes' : undefined,
  }, { icon_color: color(iconC), text_color: color(textC), icon_typography_typography: typo(t) }), [], { widgetType: 'icon-list' });
}

/** Icon box (icon + title + description). */
export function iconBox(title, desc, { icon = 'fas fa-check', level = 'h3', link, t = 'lgxah3', position = 'top', align = 'left', iconC = 'primary', titleC = 'secondary', descC = 'text' } = {}) {
  return el('widget', withGlobals({
    selected_icon: { value: icon, library: 'fa-solid' }, view: 'default', title_text: title, description_text: desc,
    title_size: level, position, text_align: align,
    link: link ? { url: link, is_external: '', nofollow: '' } : undefined,
    icon_size: px(32), icon_space: px(14),
  }, { primary_color: color(iconC), title_color: color(titleC), title_typography_typography: typo(t), description_color: color(descC), description_typography_typography: typo('text') }), [], { widgetType: 'icon-box' });
}

/** Image box (image + title + description). */
export function imageBox(key, title, desc, { level = 'h3', link, t = 'lgxah3', align = 'left' } = {}) {
  return el('widget', withGlobals({
    image: media(key), thumbnail_size: 'medium_large', title_text: title, description_text: desc, title_size: level,
    position: 'top', text_align: align, link: link ? { url: link, is_external: '', nofollow: '' } : undefined,
    image_size: pct(100), image_border_radius: box(14),
  }, { title_color: color('secondary'), title_typography_typography: typo(t), description_color: color('text'), description_typography_typography: typo('text') }), [], { widgetType: 'image-box' });
}

export function divider({ c = 'lgxline', weight = 1, width = 100 } = {}) {
  return el('widget', withGlobals({ style: 'solid', weight: px(weight), width: pct(width), gap: px(8) }, { color: color(c) }), [], { widgetType: 'divider' });
}
export function spacer(h = 24) { return el('widget', { space: px(h) }, [], { widgetType: 'spacer' }); }
export function shortcode(code) { return el('widget', { shortcode: code }, [], { widgetType: 'shortcode' }); }
export function anchor(id) { return el('widget', { anchor: id }, [], { widgetType: 'menu-anchor' }); }

/** FAQ: Nested Accordion (Free). items: [{q, a(html)}] */
export function faq(items, { level = 'h3', t = 'lgxah3' } = {}) {
  const children = items.map((it, i) => container({ inner: true, title: `item #${i + 1}`, pad: [box(4, 20, 20, 20), box(4, 20, 20, 20), box(4, 16, 16, 16)] }, [text(it.a)]));
  children.forEach((c) => { c.settings.content_width = 'full'; });
  return el('widget', withGlobals({
    items: items.map((it) => ({ _id: nid(), item_title: it.q, element_css_id: '' })),
    title_tag: level, faq_schema: '', default_state: 'all_collapsed', max_items_expended: 'one',
    accordion_item_title_space_between: px(12),
    accordion_border_normal_border: 'solid', accordion_border_normal_width: box(1),
    accordion_padding: box(20, 20, 20, 20),
    accordion_border_radius: box(12),
  }, { title_typography_typography: typo(t), accordion_border_normal_color: color('lgxline'), normal_title_color: color('secondary') }), children, { widgetType: 'nested-accordion' });
}

// ---------- template wrapper ----------
export function template(title, content) {
  validate(content);
  return { content, page_settings: [], version: '0.4', title, type: 'page' };
}

/** Structural guard: free widgets only, no HTML widget, <= 1 H1, every element has an id. */
export function validate(content) {
  const seen = new Set(); let h1 = 0;
  const walk = (els) => els.forEach((e) => {
    if (!e.id || seen.has(e.id)) throw new Error('Missing/duplicate id ' + e.id);
    seen.add(e.id);
    if (e.elType === 'widget') {
      if (!FREE_WIDGETS.has(e.widgetType)) throw new Error('Non-allowed widget ' + e.widgetType);
      if (e.widgetType === 'heading' && e.settings.header_size === 'h1') h1++;
    }
    walk(e.elements || []);
  });
  walk(content);
  if (h1 > 1) throw new Error('More than one H1');
  return { elements: seen.size, h1 };
}
