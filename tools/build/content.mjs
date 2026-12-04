// Shared copy for all options. V = verified from the live site on 2026-12-04
// (see docs/content-map.md). P = PROPOSED copy for the redesign (listed in
// docs/copy-notes.md for review). No statistics, testimonials, prices,
// guarantees or response times are introduced.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

export const LIVE = 'https://lugenixdigitalservices.com';

// Local preview URLs (relative, so they work on any local host/port).
export function links(opt) {
  const base = `/option-${opt}/`;
  return {
    home: base,
    service: `${base}website-design-wordpress-development/`,
    industry: `${base}construction/`,
    blog: `/option-${opt}-idx-websites-and-seo-what-real-estate-agents-need-to-know/`,
    review: `${base}#request-review`,
  };
}

// V: the six services and their live URLs.
export const SERVICES = [
  { key: 'web', name: 'Website Design & WordPress Development', url: null, icon: 'fas fa-laptop-code', desc: 'WordPress web development built for growth: custom Elementor designs, WooCommerce stores and CRM-ready sites.' },
  { key: 'seo', name: 'SEO & Content', url: `${LIVE}/digital-marketing-services/seo-content/`, icon: 'fas fa-search-plus', desc: 'Local SEO optimization, keyword-rich content creation, technical SEO fixes, and blog writing tailored for your industry.' },
  { key: 'email', name: 'Email Marketing Automation', url: `${LIVE}/digital-marketing-services/email-marketing-automation/`, icon: 'fas fa-envelope-open-text', desc: 'Welcome sequences, newsletters, drip campaigns, and lead nurturing workflows integrated with your CRM.' },
  { key: 'crm', name: 'CRM Integration', url: `${LIVE}/digital-marketing-services/crm-integration/`, icon: 'fas fa-project-diagram', desc: 'HubSpot, Zoho, and Pipedrive CRM integrations, sales pipeline automation, lead routing, and Zapier workflows.' },
  { key: 'perf', name: 'Performance & Growth', url: `${LIVE}/digital-marketing-services/performance-growth/`, icon: 'fas fa-chart-line', desc: 'Google Analytics 4, Looker Studio dashboards, and SEO performance reports to track visitors, rankings, and conversions.' },
  { key: 'social', name: 'Social Media Management', url: `${LIVE}/digital-marketing-services/social-media-management/`, icon: 'fas fa-hashtag', desc: 'A strong social presence with professional branding and social media marketing.' },
];

// V: the five industries and their live URLs.
export const INDUSTRIES = [
  { key: 'construction', name: 'Construction', url: null, img: 'site-review', icon: 'fas fa-hard-hat', desc: 'Modern websites and SEO for contractors and builders.' },
  { key: 'realestate', name: 'Real Estate Agencies', url: `${LIVE}/digital-marketing-industries/real-estate/`, img: 'idx-featured', icon: 'fas fa-home', desc: 'Lead-generating websites and CRM automation for agents.' },
  { key: 'dental', name: 'Dental Clinics', url: `${LIVE}/digital-marketing-industries/dental-clinics/`, img: 'handshake-meeting', icon: 'fas fa-tooth', desc: 'Local SEO and patient-focused marketing campaigns.' },
  { key: 'ecommerce', name: 'E-Commerce Stores', url: `${LIVE}/digital-marketing-industries/e-commerce-stores/`, img: 'store-laptop', icon: 'fas fa-shopping-cart', desc: 'Secure, scalable online shops with integrated payments.' },
  { key: 'tourism', name: 'Tourism & Travel', url: `${LIVE}/digital-marketing-industries/tourism-travel/`, img: 'laptop-sofa', icon: 'fas fa-plane', desc: 'Stunning websites and social media branding that attract visitors.' },
];

export const HOME = {
  // V (live hero paragraph)
  intro: 'We help small businesses, real estate firms, dental clinics, construction companies, and tourism brands grow online with powerful websites, SEO, and digital strategies.',
  // V (live "Why Choose Lugenix" bullets)
  why: ['Local expertise in Texas, Florida, California, New York, and more', 'Affordable packages tailored for small businesses', 'SEO-driven websites that attract and convert leads', 'Integration with powerful CRMs and automation tools', 'Trust-building, credibility, and branding.'],
  // V (live mission)
  mission: 'Our mission is to build strong, long-lasting partnerships with small to large companies by creating a solid digital foundation that empowers growth and success.',
};

// V: live service page copy.
export const SERVICE = {
  h1: 'Website Design & WordPress Development',
  intro: 'At Lugenix Digital Services, we build high-performance WordPress websites and implement SEO-focused digital marketing strategies designed to attract qualified traffic, improve rankings, and convert visitors into customers.',
  trust: 'Every design decision—from layout and typography to color palettes and imagery—is guided by one clear objective: to elevate your brand, build credibility, and deliver a seamless user experience that turns visitors into customers.',
  industries: 'We understand that businesses in real estate, dental, construction, tourism, and e-commerce face unique challenges. That’s why our website designs are tailored to your industry, your audience, and your growth goals.',
  // V: deliverables named on the live page (wording condensed from the live paragraphs and FAQ answers).
  deliverables: [
    { icon: 'fas fa-pencil-ruler', title: 'Custom WordPress design', desc: 'Tailored websites designed with Elementor, giving you full control to update content easily.' },
    { icon: 'fas fa-search', title: 'SEO-friendly build', desc: 'Optimized site structure, keyword placement, fast loading speeds, mobile responsiveness, and SEO plugins like Rank Math or Yoast.' },
    { icon: 'fas fa-shopping-cart', title: 'WooCommerce stores', desc: 'Secure payment gateways, conversion-focused product pages, and automated workflows for cart recovery and customer follow-ups.' },
    { icon: 'fas fa-project-diagram', title: 'CRM integration', desc: 'Your website connected with CRM tools like HubSpot and Zoho so new leads flow into your pipeline.' },
    { icon: 'fas fa-shield-alt', title: 'Maintenance & support', desc: 'Website maintenance packages that include updates, backups, malware protection, and performance monitoring.' },
  ],
  // P: process steps (PROPOSED wording built from the verified deliverables).
  process: [
    { title: 'Discovery', desc: 'We review your current site, your services, and the customers you want more of.' },
    { title: 'Structure & SEO plan', desc: 'We map pages, service content, and keywords before design starts.' },
    { title: 'Design & build', desc: 'We design and develop your WordPress site with Elementor, mobile-first.' },
    { title: 'Connect & launch', desc: 'We connect forms, CRM, and analytics, test everything, and launch.' },
    { title: 'Maintain & grow', desc: 'Optional maintenance keeps the site updated, backed up, and monitored.' },
  ],
  // V: FAQ questions and answers from the live page.
  faq: [
    { q: 'Why should I choose WordPress for my business website?', a: '<p>WordPress is the world’s most popular platform because it’s flexible, SEO-friendly, and scalable. It allows us to design tailored websites with Elementor while giving you full control to update content easily.</p>' },
    { q: 'How do you ensure WordPress websites are SEO-friendly?', a: '<p>We follow SEO best practices, including optimized site structure, keyword placement, fast loading speeds, mobile responsiveness, and integration with SEO plugins like Rank Math or Yoast.</p>' },
    { q: 'Can you create an e-commerce website with WordPress?', a: '<p>Yes! We build WooCommerce-powered online stores with secure payment gateways, conversion-focused product pages, and automated workflows for cart recovery and customer follow-ups.</p>' },
    { q: 'Do you provide ongoing support and maintenance?', a: '<p>Absolutely. We offer website maintenance packages that include updates, backups, malware protection, and performance monitoring to keep your site running smoothly.</p>' },
    { q: 'How long does it take to design and develop a WordPress website?', a: '<p>Project timelines vary based on complexity. A standard business website can take 2–4 weeks, while larger projects like e-commerce or advanced CRM integrations may take longer. We’ll provide a detailed timeline during consultation.</p>' },
  ],
};

// V: live construction page copy.
export const CONSTRUCTION = {
  h1: 'Digital Marketing for Contractors & Construction Firms',
  intro: 'Build a stronger online foundation for your construction business. At Lugenix Digital Services, we help contractors, builders, and engineering firms attract qualified leads through data-driven SEO, modern web design, and targeted marketing strategies.',
  credibility: 'In today’s competitive construction industry, credibility and visibility matter. Clients are no longer relying solely on word-of-mouth; they’re searching online for trusted contractors and construction firms.',
  portfolio: 'Your website is your digital portfolio — and it needs to reflect your quality of work. Lugenix Digital Services designs and develops WordPress websites that are modern, fast, and built to convert.',
  seo: 'Getting found online is the first step to winning more bids and projects. We start with a full site audit and keyword research specific to your services — general contracting, remodeling, architecture, or engineering.',
  content: 'We create content marketing strategies—such as project case studies, service pages, and blogs—that highlight your experience and expertise.',
  // P: the four-part story headings and short bridges (PROPOSED), each tied to a verified service.
  pillars: [
    { key: 'portfolio', title: 'Project portfolio pages', img: 'residential-build', service: 'Website Design & WordPress Development',
      desc: 'Show finished work by project type, location, and scope so prospects can see the quality before they call.',
      read: { label: 'Construction project portfolio pages that win bids and rank in search', url: `${LIVE}/construction-project-portfolio-pages-that-win-bids-and-rank-in-search/` } },
    { key: 'areas', title: 'Service and service-area pages', img: 'roofing', service: 'SEO & Content',
      desc: 'Dedicated pages for each service and each town you work in, written to be useful rather than thin.',
      read: { label: 'Service area pages for contractors: target more towns without thin content', url: `${LIVE}/service-area-pages-for-contractors-target-more-towns-without-thin-content/` } },
    { key: 'local', title: 'Local search visibility', img: 'site-aerial', service: 'SEO & Content',
      desc: 'Local SEO, keyword optimization, and content marketing focused on your services help contractors rank higher on Google.',
      read: { label: 'Google Local Services Ads vs SEO for contractors: where to start', url: `${LIVE}/google-local-services-ads-vs-seo-for-contractors-where-to-start/` } },
    { key: 'followup', title: 'Lead follow-up', img: 'plans-office', service: 'CRM Integration & Email Marketing Automation',
      desc: 'Route quote requests into your CRM and follow up automatically, so no estimate request waits in an inbox.',
      read: { label: 'Contractor lead follow-up automation: from quote request to booked estimate', url: `${LIVE}/contractor-lead-follow-up-automation-from-quote-request-to-booked-estimate/` } },
  ],
  // V: FAQ from the live construction page.
  faq: [
    { q: 'How can digital marketing help my construction company?', a: '<p>Digital marketing increases your online visibility, generates qualified leads, and helps you compete effectively in your local and regional markets.</p>' },
    { q: 'What SEO strategies work best for contractors?', a: '<p>Local SEO, keyword optimization, and content marketing focused on services (like remodeling or engineering) help contractors rank higher on Google.</p>' },
    { q: 'Do you create websites for construction companies?', a: '<p>Yes. We design and develop SEO-friendly WordPress websites that highlight your services, past projects, and expertise.</p>' },
    { q: 'Can digital campaigns really generate leads for contractors?', a: '<p>Absolutely. With targeted Google Ads and social media campaigns, we connect your business directly with property owners and developers actively searching for contractors.</p>' },
    { q: 'Why choose Lugenix Digital Services for construction marketing?', a: '<p>Because we understand your industry. We combine SEO, web design, and digital strategy to help construction firms build visibility, generate leads, and grow sustainably.</p>' },
  ],
  // V: related published construction articles.
  reading: [
    { label: 'Commercial Contractor Marketing: Capability Statements, Prequalification and B2B Content', url: `${LIVE}/commercial-contractor-marketing-capability-statements-prequalification-and-b2b-content/` },
    { label: 'What a High-Converting Construction Website Needs in 2027', url: `${LIVE}/what-a-high-converting-construction-website-needs-in-2027/` },
    { label: 'Email Sequences Every Construction Company Should Have', url: `${LIVE}/email-sequences-every-construction-company-should-have/` },
    { label: 'Why Construction Firms Need CRM Integration', url: `${LIVE}/why-construction-firms-need-crm-integration/` },
  ],
};

// P: Website Review offer (PROPOSED offer; no "free", no response time, no guarantee).
export const REVIEW = {
  h: 'Request a Website Review',
  lead: 'Tell us which site to look at and what you want it to do better. We will review it and follow up by email with what we would change first.',
  send: ['Your website address', 'Your name and work email', 'What you want to improve (optional): more inquiries, speed, SEO, or a redesign'],
  next: [
    { t: 'We review your site', d: 'Structure, mobile experience, page speed basics, on-page SEO, and how visitors reach your inquiry form.' },
    { t: 'We prioritise', d: 'We note the changes most likely to help, based on your goals.' },
    { t: 'We follow up by email', d: 'You get our recommendations and, if useful, options for working together.' },
  ],
  formNote: 'Preview form: submissions are stored only in this local test site. No email, CRM, or webhook is connected.',
};

// V: published case-study articles (anonymous; their figures are NOT repeated as verified proof).
export const CASE_ARTICLES = [
  { img: 'cs-construction', industry: 'Construction', title: 'Case Study: Boosting Leads for a Construction Firm', url: `${LIVE}/case-study-boosting-leads-for-a-construction-firm/`, problem: 'An outdated website with no clear call-to-action and low visibility on Google.', approach: 'Website redesign with service-specific landing pages, local SEO, content, and CRM tracking.' },
  { img: 'cs-realestate', industry: 'Real estate', title: 'Case Study: How SEO Helped Sell Homes Faster', url: `${LIVE}/case-study-how-seo-helped-sell-homes-faster/`, problem: 'Great listings, but a website buried deep in Google search results.', approach: 'Keyword research and on-page SEO, faster listing pages, local SEO, and a monthly content plan.' },
  { img: 'cs-ecommerce', industry: 'E-commerce', title: 'Case Study: Growing an E-Commerce Store with SEO', url: `${LIVE}/case-study-growing-an-e-commerce-store-with-seo/`, problem: 'Low visibility, duplicate product titles, and slow load times.', approach: 'Technical SEO audit, keyword research, product page optimization, and blog content.' },
];
export const PLACEHOLDER_NOTE = 'DESIGN PLACEHOLDER · Replace with an approved client project: name, screenshot, and a result the client has agreed to publish.';

// V: related real-estate / SEO content for the blog post.
export const BLOG_RELATED = [
  { label: 'Real Estate Website Features That Impress Modern Buyers', url: `${LIVE}/real-estate-website-features-that-impress-modern-buyers/` },
  { label: 'Building a Simple Real Estate Pipeline Inside Your CRM', url: `${LIVE}/building-a-simple-real-estate-pipeline-inside-your-crm/` },
  { label: 'Marketing Numbers Every Real Estate Broker Should Watch', url: `${LIVE}/marketing-numbers-every-real-estate-broker-should-watch/` },
  { label: 'Local SEO Strategies for Realtors in 2025', url: `${LIVE}/local-seo-strategies-for-realtors-in-2025/` },
];
export const BLOG_META = { author: 'Gerald Fulgosino', date: 'December 3, 2026', category: 'Real Estate Industry', title: 'IDX Websites and SEO: What Real Estate Agents Need to Know', excerpt: 'Learn how IDX websites affect real estate SEO, what agents should optimize, and how to build stronger organic visibility beyond property listings.' };

export const ARTICLE = JSON.parse(readFileSync(path.join(ROOT, 'tools/build/data/idx-article.json'), 'utf8'));
export const slug = (s) => s.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
