// The three design directions × four layouts.
// A — Case Studies First · B — Website Review First · C — Industry First
import { container, heading, text, button, image, iconList, iconBox, imageBox, divider, box, template, resetIds } from './lib.mjs';
import { links, HOME, SERVICE, CONSTRUCTION, REVIEW, CASE_ARTICLES, INDUSTRIES, SERVICES, ARTICLE } from './content.mjs';
import {
  section, row, col, eyebrow, heroSplit, heroOverlay, heroEditorial, sectionHead, servicesGrid, servicesList, industriesCards,
  workCards, reviewSplit, ctaBand, faqSection, processSteps, readingList, blogHeader, toc, articleBody, blogCta, relatedLinks,
} from './sections.mjs';

export const THEMES = {
  a: { opt: 'a', name: 'Case Studies First', h1: 'lgxah1', h2: 'lgxah2', h3: 'lgxah3', btn: 'green', radius: 16, imgR: 16, width: 1140, cardBorder: true, cardBg: 'lgxwhite' },
  b: { opt: 'b', name: 'Website Review First', h1: 'lgxbh1', h2: 'lgxbh2', h3: 'lgxbh3', btn: 'ink', radius: 12, imgR: 12, width: 1140, cardBorder: false, cardBg: 'lgxcream' },
  c: { opt: 'c', name: 'Industry First', h1: 'lgxch1', h2: 'lgxch2', h3: 'lgxch3', btn: 'ink', radius: 0, imgR: 0, width: 1200, cardBorder: true, cardBg: 'lgxwhite' },
};

const caseProof = (T) => readingList(T, CASE_ARTICLES.map((c) => ({ label: c.title, url: c.url })), { h: 'Published case studies' });
const blogTeaser = (T, L, bg = 'lgxwhite') => section(T, { bg, pad: 'md' }, [
  row({ align: 'center', gap: 32 }, [
    col({ width: 40 }, [image('idx-featured', { height: 240, heightM: 200, radius: T.imgR, link: L.blog })]),
    col({ width: 60, gap: 12 }, [
      eyebrow('From the blog'),
      heading(ARTICLE.blocks.length ? 'IDX Websites and SEO: What Real Estate Agents Need to Know' : '', { level: 'h3', t: T.h2, link: L.blog }),
      text('<p>Learn how IDX websites affect real estate SEO, what agents should optimize, and how to build stronger organic visibility beyond property listings.</p>', { c: 'lgxmuted' }),
      button('Read the article', L.blog, { style: 'outline', size: 'sm' }),
    ]),
  ]),
]);
const whyBlock = (T, { bg = 'lgxwhite', img = 'designer-desk' } = {}) => section(T, { bg }, [
  row({ align: 'center', gap: 56 }, [
    col({ width: 50 }, [image(img, { radius: T.imgR, height: 420, heightM: 240 })]),
    col({ width: 50, gap: 16 }, [
      eyebrow('Why Lugenix'),
      heading('Why choose Lugenix Digital Services?', { level: 'h2', t: T.h2 }),
      iconList(HOME.why.map((t) => ({ text: t }))),
      text(`<p>${HOME.mission}</p>`, { c: 'lgxmuted' }),
    ]),
  ]),
]);
const deliverablesGrid = (T, { bg = 'lgxwhite', h2 = 'What you get' } = {}) => section(T, { bg }, [
  sectionHead(T, { eyebrowText: 'Deliverables', h2, lead: SERVICE.trust }),
  row({ gap: 24, wrap: true, dirT: 'row' }, SERVICE.deliverables.map((d) => col({ width: 31, widthT: 47, gap: 8, pad: [box(24), box(20), box(20)], radius: T.radius, border: T.cardBorder ? { c: 'lgxline' } : undefined, bg: T.cardBg }, [
    iconBox(d.title, d.desc, { icon: d.icon, t: T.h3 }),
  ]))),
]);
const audienceFit = (T, L, { bg = 'lgxcream' } = {}) => section(T, { bg }, [
  row({ gap: 48, align: 'flex-start' }, [
    col({ width: 45, gap: 12 }, [eyebrow('Who it is for'), heading('Built for small businesses in competitive industries', { level: 'h2', t: T.h2 }), text(`<p>${SERVICE.industries}</p>`, { c: 'lgxmuted' })]),
    col({ width: 55, gap: 12 }, [iconList(INDUSTRIES.map((i) => ({ text: `${i.name}: ${i.desc}`, link: i.url || L.industry, icon: i.icon })), { gapPx: 14 })]),
  ]),
]);
const otherServices = (T, L, { bg = 'lgxwhite' } = {}) => section(T, { bg, pad: 'md' }, [
  row({ gap: 32, align: 'flex-start' }, [
    col({ width: 40, gap: 8 }, [heading('All Lugenix services', { level: 'h2', t: T.h3 }), text('<p>Website design works best alongside SEO, automation, and reporting.</p>', { c: 'lgxmuted' })]),
    col({ width: 60 }, [servicesList(L)]),
  ]),
]);
const pillarsCards = (T, L) => row({ gap: 24, wrap: true, dirT: 'row' }, CONSTRUCTION.pillars.map((p) => col({ width: 23, widthT: 47, gap: 10 }, [
  imageBox(p.img, p.title, p.desc, { t: T.h3 }),
  text(`<p><strong>Service:</strong> ${serviceLinks(p.service, L)}</p><p><a href="${p.read.url}">${p.read.label}</a></p>`, { t: 'lgxsmall' }),
])));
function serviceLinks(name, L) {
  return name.split(' & ').length > 1 && name.startsWith('CRM')
    ? `<a href="${SERVICES.find((s) => s.key === 'crm').url}">CRM Integration</a> &amp; <a href="${SERVICES.find((s) => s.key === 'email').url}">Email Marketing Automation</a>`
    : name.startsWith('Website') ? `<a href="${L.service}">${name}</a>` : `<a href="${SERVICES.find((s) => s.name === name).url}">${name}</a>`;
}

// =====================================================================
// OPTION A — CASE STUDIES FIRST
// =====================================================================
const A = {
  homepage(T, L) {
    return [
      heroSplit(T, { eyebrowText: 'Web design · WordPress · SEO · Lead automation', h1: 'WordPress websites and SEO that turn visitors into inquiries', lead: HOME.intro, img: 'team-table',
        ctas: [{ label: 'Request a Website Review', url: '#request-review' }, { label: 'View Our Work', url: '#work', style: 'outline' }] }),
      workCards(T, { bg: 'lgxcream', h2: 'Selected work', lead: 'Short problem-and-approach summaries from our published case studies. Client names and results appear only once a client approves them.' }),
      servicesGrid(T, L, { bg: 'lgxwhite', h2: 'Websites, SEO, and lead capture that work together', lead: 'Start with the website, get it found, then make sure every inquiry is followed up.' }),
      whyBlock(T, { bg: 'lgxcream' }),
      industriesCards(T, L, { bg: 'lgxwhite', lead: 'We specialize in providing digital marketing and web solutions to industries where online visibility matters most.' }),
      reviewSplit(T, L, { style: 'cream', extra: caseProof(T) }),
      blogTeaser(T, L),
    ];
  },
  service(T, L) {
    return [
      heroSplit(T, { eyebrowText: 'Service', h1: SERVICE.h1, lead: SERVICE.intro, img: 'laptop-desk',
        ctas: [{ label: 'Request a Website Review', url: '#request-review' }, { label: 'View Our Work', url: '#work', style: 'outline' }] }),
      workCards(T, { bg: 'lgxcream', h2: 'Recent website work', lead: 'Each summary links to the full published case study.' }),
      deliverablesGrid(T),
      audienceFit(T, L),
      processSteps(T, SERVICE.process, { lead: 'Five steps from first conversation to launch.' }),
      reviewSplit(T, L, { style: 'cream', extra: caseProof(T) }),
      faqSection(T, SERVICE.faq),
      otherServices(T, L, { bg: 'lgxcream' }),
    ];
  },
  industry(T, L) {
    const cs = CASE_ARTICLES[0];
    return [
      heroOverlay(T, { eyebrowText: 'Construction', h1: CONSTRUCTION.h1, lead: CONSTRUCTION.intro, img: 'site-review',
        ctas: [{ label: 'Request a Website Review', url: '#request-review' }, { label: 'View Our Work', url: '#work', style: 'white' }] }),
      section(T, { bg: 'lgxcream', id: 'work' }, [
        row({ gap: 48, align: 'center' }, [
          col({ width: 50 }, [image(cs.img, { radius: T.imgR, height: 380, heightM: 220 })]),
          col({ width: 50, gap: 12 }, [
            eyebrow('Construction work'), heading(cs.title, { level: 'h2', t: T.h2, link: cs.url }),
            text(`<p><strong>Problem:</strong> ${cs.problem}</p><p><strong>Approach:</strong> ${cs.approach}</p>`),
            text('<p>DESIGN PLACEHOLDER · Add 2–3 approved contractor projects here (project photo, project type, town, and a client-approved result).</p>', { t: 'lgxsmall', c: 'accent' }),
            button('Read the published case study', cs.url, { style: 'outline', size: 'sm' }),
          ]),
        ]),
      ]),
      section(T, { bg: 'lgxwhite' }, [
        sectionHead(T, { eyebrowText: 'What contractors need online', h2: 'Construction Marketing Experts', lead: CONSTRUCTION.credibility }),
        pillarsCards(T, L),
      ]),
      section(T, { bg: 'lgxcream' }, [
        row({ gap: 48 }, [
          col({ width: 50, gap: 12 }, [heading('SEO strategies that build more contractor leads', { level: 'h2', t: T.h2 }), text(`<p>${CONSTRUCTION.seo}</p><p>${CONSTRUCTION.content}</p>`)]),
          col({ width: 50, gap: 12 }, [heading('Web development for builders & engineering companies', { level: 'h2', t: T.h2 }), text(`<p>${CONSTRUCTION.portfolio}</p>`), button('See Website Design & WordPress Development', L.service, { style: 'outline', size: 'sm' })]),
        ]),
      ]),
      reviewSplit(T, L, { style: 'cream', h2: 'Request a Website Review for your construction site', extra: readingList(T, [{ label: cs.title, url: cs.url }], { h: 'Construction case study' }) }),
      faqSection(T, CONSTRUCTION.faq),
      section(T, { bg: 'lgxcream', pad: 'md' }, [readingList(T, CONSTRUCTION.reading)]),
    ];
  },
  blog(T, L) {
    return [
      blogHeader(T),
      section(T, { bg: 'lgxwhite', pad: 'sm', width: 760, gap: 20 }, [toc(T, 'full'), ...articleBody(T), blogCta(T, L, { style: 'cream' }), relatedLinks(T, L)]),
    ];
  },
};

// =====================================================================
// OPTION B — WEBSITE REVIEW FIRST
// =====================================================================
const reviewChecks = (T) => section(T, { bg: 'lgxwhite', id: 'how-it-works' }, [
  sectionHead(T, { eyebrowText: 'What we look at', h2: 'What a Website Review covers', lead: 'A focused look at the parts of your site that decide whether visitors become inquiries.' }),
  row({ gap: 20, wrap: true, dirT: 'row' }, [
    ['fas fa-mobile-alt', 'Structure & mobile', 'Page structure, navigation, and how the site works on a phone.'],
    ['fas fa-tachometer-alt', 'Speed basics', 'Image sizes, heavy scripts, and other common causes of slow pages.'],
    ['fas fa-search', 'On-page SEO', 'Titles, headings, and service pages for the searches you want to win.'],
    ['fas fa-inbox', 'Lead path', 'Calls to action, forms, and what happens after someone submits one.'],
  ].map(([i, t, d]) => col({ width: 23, widthT: 47, pad: [box(24), box(20), box(20)], radius: T.radius, bg: 'lgxcream' }, [iconBox(t, d, { icon: i, t: T.h3 })]))),
]);
const bProof = (T) => col({ gap: 10, bg: 'lgxwhite', pad: [box(20), box(20), box(16)], radius: T.radius }, [
  heading('Proof you can check', { level: 'h3', t: T.h3 }),
  iconList(CASE_ARTICLES.map((c) => ({ text: c.title, link: c.url, icon: 'fas fa-file-alt' })), { iconC: 'lgxgreendk', t: 'lgxsmall' }),
]);
const B = {
  homepage(T, L) {
    return [
      heroSplit(T, { eyebrowText: 'Lugenix Digital Services', h1: 'Is your website bringing in enough inquiries?', lead: `Request a Website Review. Send us your site and what you want to improve, and we will follow up by email with what we would change first. ${HOME.intro}`, img: 'laptop-cafe',
        ctas: [{ label: 'Request a Website Review', url: '#request-review', style: 'green' }, { label: 'What we review', url: '#how-it-works', style: 'outline' }] }),
      reviewSplit(T, L, { style: 'green', extra: bProof(T) }),
      reviewChecks(T),
      servicesGrid(T, L, { bg: 'lgxcream', h2: 'What we can help with after the review', order: ['web', 'seo', 'crm', 'email', 'perf', 'social'] }),
      industriesCards(T, L, { bg: 'lgxwhite', images: false, lead: 'We specialize in providing digital marketing and web solutions to industries where online visibility matters most.' }),
      whyBlock(T, { bg: 'lgxcream', img: 'handshake-meeting' }),
      ctaBand(T, { h2: 'Ready for a second opinion on your website?', lead: 'Send your site address and we will take a look.', url: '#request-review' }),
      blogTeaser(T, L),
    ];
  },
  service(T, L) {
    return [
      heroSplit(T, { eyebrowText: 'Service', h1: SERVICE.h1, lead: SERVICE.intro, img: 'designer-desk',
        ctas: [{ label: 'Request a Website Review', url: '#request-review', style: 'green' }, { label: 'What you get', url: '#deliverables', style: 'outline' }] }),
      reviewSplit(T, L, { style: 'green', h2: 'Start with a Website Review', lead: 'Not sure whether you need a redesign or a few targeted fixes? Send us your current site first. We will review it and follow up by email with what we would change.', extra: bProof(T) }),
      { ...deliverablesGrid(T, { bg: 'lgxwhite' }), ...{} },
      processSteps(T, SERVICE.process, { bg: 'lgxcream', lead: 'If the review shows a rebuild makes sense, this is how the project runs.' }),
      audienceFit(T, L, { bg: 'lgxwhite' }),
      faqSection(T, SERVICE.faq, { bg: 'lgxcream' }),
      otherServices(T, L),
      ctaBand(T, { h2: 'See what your website could do better', url: '#request-review' }),
    ].map((s, i) => (i === 2 ? withId(s, 'deliverables') : s));
  },
  industry(T, L) {
    return [
      heroSplit(T, { eyebrowText: 'Construction', h1: CONSTRUCTION.h1, lead: CONSTRUCTION.intro, img: 'site-review',
        ctas: [{ label: 'Request a Website Review', url: '#request-review', style: 'green' }, { label: 'What contractors need', url: '#contractor-needs', style: 'outline' }] }),
      reviewSplit(T, L, { style: 'green', h2: 'Request a Website Review for your construction site', lead: 'Send us your contractor website. We will look at your project pages, service and service-area pages, local search basics, and how quote requests reach you, then follow up by email.', extra: col({ gap: 10, bg: 'lgxwhite', pad: [box(20), box(20), box(16)], radius: T.radius }, [heading('Construction case study', { level: 'h3', t: T.h3 }), iconList([{ text: CASE_ARTICLES[0].title, link: CASE_ARTICLES[0].url, icon: 'fas fa-file-alt' }], { iconC: 'lgxgreendk', t: 'lgxsmall' })]) }),
      section(T, { bg: 'lgxwhite', id: 'contractor-needs' }, [
        sectionHead(T, { eyebrowText: 'What the review looks for', h2: 'Construction Marketing Experts', lead: CONSTRUCTION.credibility }),
        row({ gap: 20, wrap: true, dirT: 'row' }, CONSTRUCTION.pillars.map((p, i) => col({ width: 23, widthT: 47, gap: 8, pad: [box(24), box(20), box(20)], radius: T.radius, bg: 'lgxcream' }, [
          iconBox(p.title, p.desc, { icon: ['fas fa-images', 'fas fa-map-marked-alt', 'fas fa-crosshairs', 'fas fa-reply-all'][i], t: T.h3 }),
          text(`<p><strong>Service:</strong> ${serviceLinks(p.service, L)}</p><p><a href="${p.read.url}">Read: ${p.read.label}</a></p>`, { t: 'lgxsmall' }),
        ]))),
      ]),
      section(T, { bg: 'lgxcream' }, [
        row({ gap: 48, align: 'center' }, [
          col({ width: 50, gap: 12 }, [heading('Your website is your digital portfolio', { level: 'h2', t: T.h2 }), text(`<p>${CONSTRUCTION.portfolio}</p><p>${CONSTRUCTION.seo}</p>`)]),
          col({ width: 50 }, [image('residential-build', { radius: T.imgR, height: 380, heightM: 220 })]),
        ]),
      ]),
      faqSection(T, CONSTRUCTION.faq),
      section(T, { bg: 'lgxcream', pad: 'md' }, [readingList(T, CONSTRUCTION.reading)]),
      ctaBand(T, { h2: 'Find out what your construction website is missing', url: '#request-review' }),
    ];
  },
  blog(T, L) {
    return [
      blogHeader(T),
      section(T, { bg: 'lgxwhite', pad: 'sm', width: 720, gap: 20 }, [
        toc(T, 'compact'),
        ...articleBody(T, { insertAfterH2: { 'HOW LUGENIX DIGITAL SERVICES CAN HELP': blogCta(T, L, { style: 'green' }) } }),
        divider(), relatedLinks(T, L),
      ]),
    ];
  },
};
function withId(sectionEl, id) { sectionEl.settings._element_id = id; return sectionEl; }

// =====================================================================
// OPTION C — INDUSTRY FIRST (editorial)
// =====================================================================
const INDUSTRY_SERVICES = { // P: mapping derived from the verified industry blurbs
  construction: ['web', 'seo', 'crm'], realestate: ['web', 'crm', 'email'], dental: ['seo', 'web', 'social'], ecommerce: ['web', 'seo', 'email'], tourism: ['web', 'social', 'seo'],
};
const svcLink = (k, L) => { const s = SERVICES.find((x) => x.key === k); return `<a href="${s.url || L.service}">${s.name}</a>`; };
const industryRows = (T, L) => section(T, { bg: 'lgxwhite', id: 'industries', gap: 0 }, [
  sectionHead(T, { eyebrowText: 'Choose your industry', h2: 'How we help different businesses win work online', width: 80 }),
  ...INDUSTRIES.map((ind, i) => container({ inner: true, dir: i % 2 ? 'row-reverse' : 'row', dirM: 'column', gap: 40, gapM: 16, align: 'center', pad: [box(36, 0), box(28, 0), box(24, 0)], border: { c: 'lgxline', w: 0 } }, [
    col({ width: 42 }, [image(ind.img, { height: 300, heightM: 200, radius: T.imgR, link: ind.url || L.industry })]),
    col({ width: 58, gap: 10 }, [
      heading(`0${i + 1}`, { level: 'p', t: 'lgxeyebrow', c: 'lgxgreendk' }),
      heading(ind.name, { level: 'h3', t: T.h2, link: ind.url || L.industry }),
      text(`<p>${ind.desc}</p><p><strong>Typical services:</strong> ${INDUSTRY_SERVICES[ind.key].map((k) => svcLink(k, L)).join(' · ')}</p>`),
      button(ind.url ? `Marketing for ${ind.name}` : 'Read the construction page', ind.url || L.industry, { style: 'outline', size: 'sm' }),
    ]),
  ])),
]);
const C = {
  homepage(T, L) {
    return [
      heroEditorial(T, { eyebrowText: 'Digital marketing by industry', h1: 'Websites and marketing shaped around how your industry wins work', lead: HOME.intro, img: 'team-table',
        ctas: [{ label: 'Choose your industry', url: '#industries', style: 'ink' }, { label: 'Request a Website Review', url: '#request-review', style: 'outline' }] }),
      industryRows(T, L),
      section(T, { bg: 'secondary', pad: 'lg' }, [
        row({ gap: 48, align: 'flex-start' }, [
          col({ width: 40, gap: 12 }, [eyebrow('Services', 'primary'), heading('One team for the website, the search visibility, and the follow-up', { level: 'h2', t: T.h2, c: 'lgxwhite' })]),
          col({ width: 60, gap: 16 }, SERVICES.map((s) => col({ gap: 4 }, [heading(s.name, { level: 'h3', t: T.h3, c: 'lgxwhite', link: s.url || L.service }), text(`<p>${s.desc}</p>`, { c: 'lgxwhite', t: 'lgxsmall' })]))),
        ]),
      ]),
      section(T, { bg: 'lgxcream', pad: 'md', width: 900 }, [
        heading(HOME.mission, { level: 'p', t: T.h3, align: 'center' }),
        text('<p>Our mission</p>', { t: 'lgxeyebrow', c: 'lgxgreendk', align: 'center' }),
      ]),
      reviewSplit(T, L, { style: 'ink' }),
      section(T, { bg: 'lgxwhite', pad: 'md' }, [
        row({ gap: 48 }, [
          col({ width: 50 }, [readingList(T, [{ label: 'IDX Websites and SEO: What Real Estate Agents Need to Know', url: L.blog }, ...CONSTRUCTION.reading.slice(0, 2)], { h: 'Latest thinking' })]),
          col({ width: 50 }, [readingList(T, CONSTRUCTION.pillars.map((p) => p.read), { h: 'For contractors' })]),
        ]),
      ]),
    ];
  },
  service(T, L) {
    return [
      heroEditorial(T, { eyebrowText: 'Service · Website Design & WordPress Development', h1: SERVICE.h1, lead: SERVICE.intro, img: 'laptop-sofa',
        ctas: [{ label: 'Request a Website Review', url: '#request-review', style: 'ink' }, { label: 'See it by industry', url: '#by-industry', style: 'outline' }] }),
      section(T, { bg: 'lgxcream', id: 'by-industry' }, [
        sectionHead(T, { eyebrowText: 'By industry', h2: 'Designed around your industry', lead: SERVICE.industries }),
        row({ gap: 20, wrap: true, dirT: 'row' }, INDUSTRIES.map((i) => col({ width: 18, widthT: 30, gap: 8, pad: [box(20), box(18), box(18)], bg: 'lgxwhite', border: { c: 'lgxline' } }, [iconBox(i.name, i.desc, { icon: i.icon, t: T.h3, link: i.url || L.industry })]))),
      ]),
      section(T, { bg: 'lgxwhite' }, [
        row({ gap: 56, align: 'flex-start' }, [
          col({ width: 40, gap: 12 }, [eyebrow('Deliverables'), heading('What the build includes', { level: 'h2', t: T.h2 }), text(`<p>${SERVICE.trust}</p>`, { c: 'lgxmuted' }), image('handshake-meeting', { radius: T.imgR, height: 260, heightM: 200 })]),
          col({ width: 60, gap: 0 }, SERVICE.deliverables.flatMap((d, i) => [i ? divider() : null, iconBox(d.title, d.desc, { icon: d.icon, t: T.h3, position: 'left' })].filter(Boolean))),
        ]),
      ]),
      processSteps(T, SERVICE.process, { bg: 'lgxcream' }),
      faqSection(T, SERVICE.faq),
      reviewSplit(T, L, { style: 'ink' }),
      otherServices(T, L, { bg: 'lgxcream' }),
    ];
  },
  industry(T, L) {
    const chapter = (i, p, extraHtml) => section(T, { bg: i % 2 ? 'lgxcream' : 'lgxwhite', id: p.key }, [
      container({ inner: true, dir: i % 2 ? 'row-reverse' : 'row', dirM: 'column', gap: 56, gapM: 20, align: 'center' }, [
        col({ width: 50 }, [image(p.img, { height: 440, heightM: 240, radius: T.imgR })]),
        col({ width: 50, gap: 14 }, [
          heading(`Chapter 0${i + 1}`, { level: 'p', t: 'lgxeyebrow', c: 'lgxgreendk' }),
          heading(p.title, { level: 'h2', t: T.h2 }),
          text(`<p>${p.desc}</p>${extraHtml}`),
          text(`<p><strong>Lugenix service:</strong> ${serviceLinks(p.service, L)}</p><p><strong>Read more:</strong> <a href="${p.read.url}">${p.read.label}</a></p>`, { t: 'lgxsmall' }),
        ]),
      ]),
    ]);
    const P = CONSTRUCTION.pillars;
    return [
      heroOverlay(T, { eyebrowText: 'Industry · Construction', h1: CONSTRUCTION.h1, lead: CONSTRUCTION.intro, img: 'plans-office', minH: 620,
        ctas: [{ label: 'Request a Website Review', url: '#request-review', style: 'green' }, { label: 'Read the four chapters', url: '#portfolio', style: 'white' }] }),
      section(T, { bg: 'secondary', pad: 'sm' }, [
        iconList([...P.map((p, i) => ({ text: `0${i + 1} ${p.title}`, link: '#' + p.key })), { text: 'Make an inquiry', link: '#request-review' }], { inline: true, icon: 'fas fa-arrow-down', iconC: 'primary', textC: 'lgxwhite', t: 'lgxsmall' }),
      ]),
      section(T, { bg: 'lgxwhite', pad: 'md', width: 900 }, [heading(CONSTRUCTION.credibility, { level: 'p', t: T.h3 }), text(`<p>${CONSTRUCTION.content}</p>`, { c: 'lgxmuted' })]),
      chapter(0, P[0], `<p>${CONSTRUCTION.portfolio}</p>`),
      chapter(1, P[1], '<p>Lugenix works with businesses across the U.S., with local expertise in Texas, Florida, California, New York, and more.</p>'),
      chapter(2, P[2], `<p>${CONSTRUCTION.seo}</p>`),
      chapter(3, P[3], '<p>When a quote request arrives, it can be logged in your CRM with its source, assigned to the right person, and followed by an automatic confirmation email, so the prospect knows the request was received.</p>'),
      faqSection(T, CONSTRUCTION.faq, { bg: 'lgxcream' }),
      reviewSplit(T, L, { style: 'ink', h2: 'Ready to talk about your construction website?', lead: 'Send us your site and what you want to improve. We will review your project pages, service areas, local visibility, and quote follow-up, then reply by email.' }),
      section(T, { bg: 'lgxwhite', pad: 'md' }, [row({ gap: 48 }, [col({ width: 50 }, [readingList(T, CONSTRUCTION.reading, { h: 'More for contractors' })]), col({ width: 50 }, [readingList(T, [{ label: CASE_ARTICLES[0].title, url: CASE_ARTICLES[0].url }, { label: 'Website Design & WordPress Development', url: L.service }, { label: 'SEO & Content', url: SERVICES[1].url }], { h: 'Related' })])])]),
    ];
  },
  blog(T, L) {
    return [
      blogHeader(T, { width: 800 }),
      section(T, { bg: 'lgxwhite', pad: 'sm', width: 800, gap: 22 }, [
        toc(T, 'full'), ...articleBody(T), blogCta(T, L, { style: 'ink' }),
        row({ gap: 32 }, [col({ width: 50 }, [relatedLinks(T, L)]), col({ width: 50 }, [readingList(T, [{ label: 'Website Design & WordPress Development', url: L.service }, { label: 'CRM Integration', url: SERVICES[3].url }, { label: 'Email Marketing Automation', url: SERVICES[2].url }], { h: 'Services for agents' })])]),
      ]),
    ];
  },
};

export const OPTIONS = { a: A, b: B, c: C };
export const PAGES = [
  { key: 'homepage', file: 'homepage.json', title: (T) => `Option ${T.opt.toUpperCase()} – Homepage (${T.name})` },
  { key: 'service', file: 'service.json', title: (T) => `Option ${T.opt.toUpperCase()} – Service: Website Design & WordPress Development` },
  { key: 'industry', file: 'industry.json', title: (T) => `Option ${T.opt.toUpperCase()} – Industry: Construction` },
  { key: 'blog', file: 'blog-post.json', title: (T) => `Option ${T.opt.toUpperCase()} – Blog post layout: IDX Websites and SEO` },
];

export function build(opt, pageKey) {
  const T = THEMES[opt]; const L = links(opt);
  resetIds(`lgx-${opt}-${pageKey}`);
  const page = PAGES.find((p) => p.key === pageKey);
  return template(page.title(T), OPTIONS[opt][pageKey](T, L));
}
