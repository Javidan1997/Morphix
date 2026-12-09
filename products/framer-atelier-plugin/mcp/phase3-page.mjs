// Phase 3 — the full Atelier pergola page, v3.
// Usage: node phase3-page.mjs <desktopNodeId> <urls.json> [--dry]
//
// Fixes found in v2 on the live project:
//   - every Text defaulted to width fit-content, so long copy never wrapped and
//     overflowed its column; paragraphs now take width 100%
//   - centred sections need centred text styles (alignment lives on the style)
// Responsive without breakpoints: multi-column rows wrap (stackWrap) with a
// minimum column width, so they reflow to one column on narrow screens.
import { readFileSync } from 'node:fs';

const URL_ = process.env.FRAMER_MCP_URL;
const [, , desktopId, urlsFile] = process.argv;
const DRY = process.argv.includes('--dry');
const U = JSON.parse(readFileSync(urlsFile, 'utf8'));

const RAW = 'https://raw.githubusercontent.com/Javidan1997/Morphix/main/public/pergola-configurators/models';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CLEAR = 'rgba(0,0,0,0)';
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}="${esc(typeof v === 'object' ? JSON.stringify(v) : v)}"`).join(' ');

const frame = (name, a, ...kids) => `<Frame ${attrs({ name, backgroundColor: CLEAR, height: 'fit-content', ...a })}>${kids.join('')}</Frame>`;
const stack = (name, dir, a, ...kids) => frame(name, { layout: 'stack', stackDirection: dir, ...a }, ...kids);
// Short labels hug their content; anything that can wrap takes the full width.
const t = (style, body, o = {}) => `<Text ${attrs({ inlineTextStyle: `/Atelier/${style}`, width: o.wrap ? '100%' : 'fit-content', name: o.name })}>${esc(body)}</Text>`;
const p = (style, body, name) => t(style, body, { wrap: true, name });
const comp = (name, url, a = {}) => `<ComponentInstance ${attrs({ name, insertUrl: url, ...a })} />`;
const section = (name, a, ...kids) => stack(name, 'vertical', { width: '100%', padding: '112px 40px 112px 40px', gap: '48px', ...a }, ...kids);
const row = (name, a, ...kids) => stack(name, 'horizontal', { width: '100%', stackWrap: true, gap: '20px', stackAlignment: 'start', ...a }, ...kids);
const col = (name, min, a, ...kids) => stack(name, 'vertical', { width: '1fr', minWidth: `${min}px`, gap: '14px', ...a }, ...kids);
const rule = () => frame('Rule', { width: '100%', height: '1px', backgroundColor: '/Atelier/Line' });
const heading = (eyebrow, title, sub) => stack('Heading', 'vertical', { width: '100%', maxWidth: '760px', stackAlignment: 'center', gap: '14px' },
  t('Caption Muted Center', eyebrow), p('H2 Center', title), sub ? p('Body L Muted Center', sub) : '');
const button = (label, { dark = true, link } = {}) => stack('Button', 'horizontal', {
  width: 'fit-content', stackAlignment: 'center', padding: '15px 28px 15px 28px', borderRadius: '999px',
  backgroundColor: dark ? '/Atelier/Ink' : '/Atelier/Surface', link,
}, t(dark ? 'Button' : 'Button Ink', label));
const card = (name, min, ...kids) => col(name, min, { padding: '28px', borderRadius: '20px', backgroundColor: '/Atelier/Surface', borderWidth: '1px', borderStyle: 'solid', borderColor: '/Atelier/Line' }, ...kids);

const FINISHES = [
  { label: 'Anthracite', color: '#303438', target: '' },
  { label: 'Signal white', color: '#E5E4DE', target: '' },
  { label: 'Sand', color: '#B6A58A', target: '' },
];

// ---- sections ----------------------------------------------------------------
const nav = stack('Nav', 'horizontal', {
  width: '100%', stackDistribution: 'space-between', stackAlignment: 'center', stackWrap: true,
  padding: '18px 40px 18px 40px', gap: '16px', backgroundColor: '/Atelier/Canvas',
  borderWidth: '0px 0px 1px 0px', borderStyle: 'solid', borderColor: '/Atelier/Line', position: 'sticky', top: '0px', zIndex: 10,
}, t('Wordmark', 'Atelier', { name: 'Wordmark' }),
  stack('Links', 'horizontal', { width: 'fit-content', stackAlignment: 'center', gap: '28px', stackWrap: true },
    t('Body Muted', 'Configure', { name: 'Link Configure' }), t('Body Muted', 'Features', { name: 'Link Features' }),
    t('Body Muted', 'Reviews', { name: 'Link Reviews' }), t('Body Muted', 'FAQ', { name: 'Link FAQ' }),
    button('Get a quote')));

const hero = row('Hero', { stackAlignment: 'center', gap: '56px', padding: '72px 40px 88px 40px' },
  col('Hero Copy', 340, { gap: '24px' },
    t('Caption Muted', 'Bioclimatic pergolas · made to measure'),
    comp('Animated Headline', U.AnimatedHeadline, { width: '100%', height: 'fit-content', text: 'Shade, built to your measure.', minSize: 42, maxSize: 76 }),
    p('Body L Muted', 'Motorised aluminium louvres that open to the sun and close against the rain. Configure yours in 3D, see the price instantly, and have it installed in a single day.'),
    stack('Actions', 'horizontal', { width: 'fit-content', stackAlignment: 'center', gap: '22px', stackWrap: true },
      button('Configure yours'), t('Button Ink', 'Book a free survey →', { name: 'Secondary' })),
    stack('Trust', 'horizontal', { width: '100%', gap: '18px', stackWrap: true, stackAlignment: 'center' },
      t('Caption Muted', '★ 4.9 from 380 reviews'), t('Caption Muted', 'From €6,900 installed'), t('Caption Muted', '10-year warranty'))),
  col('Hero Stage', 340, { gap: '0px' },
    frame('Stage Frame', { width: '100%', height: '560px', borderRadius: '24px', backgroundColor: '/Atelier/Stage', overflow: 'hidden' },
      comp('Configurator 3D', U.Configurator3D, {
        width: '100%', height: '100%', model: `${RAW}/10x10.glb`, transparent: true, autoRotate: true, rotateSpeed: 0.7,
        allowZoom: false, showSwatches: true, zoom: 0.9, cameraHeight: 0.75, swatches: FINISHES,
      }))));

const marquee = stack('Marquee Strip', 'vertical', {
  width: '100%', padding: '22px 0px 22px 0px', borderWidth: '1px 0px 1px 0px', borderStyle: 'solid', borderColor: '/Atelier/Line',
}, comp('Marquee', U.Marquee, { width: '100%', height: 'fit-content' }));

const stats = section('Stats', { padding: '72px 40px 72px 40px' },
  comp('Stats Counter', U.StatsCounter, { width: '100%', height: 'fit-content' }));

const featureList = [
  ['01', 'Motorised louvres', 'Rotate from closed to 135° at the touch of a button, for shade, light or airflow.'],
  ['02', 'Rain-tight roof', 'Closed louvres channel water through hidden gutters and down the columns.'],
  ['03', 'Built for weather', 'Marine-grade powder-coated aluminium, wind-rated to 120 km/h.'],
  ['04', 'Integrated LED', 'Dimmable warm-white strips hidden in the frame for evenings outside.'],
  ['05', 'ZIP side screens', 'Wind-resistant fabric screens drop in seconds for privacy and shade.'],
  ['06', 'App & sensors', 'Rain and wind sensors close the roof automatically when you are away.'],
];
const features = section('Features', { stackAlignment: 'center' },
  heading('Features', 'Every season, one roof.', 'Everything a covered terrace should do, engineered into a single aluminium frame.'),
  row('Feature Grid', { gap: '20px' },
    ...featureList.map(([n, h, b]) => card(`Feature ${n}`, 300, t('Caption Muted', n), p('H3', h), p('Body Muted', b)))));

const steps = [
  ['Configure online', 'Pick a size, finish and add-ons in 3D. The price updates as you go.'],
  ['Free site survey', 'A specialist measures your space and confirms a fixed, final quote.'],
  ['Installed in a day', 'Our own team fits it in a single visit and takes the packaging away.'],
];
const how = section('How It Works', { stackAlignment: 'center', backgroundColor: '/Atelier/Surface' },
  heading('How it works', 'From idea to shade in three steps.'),
  row('Steps', { gap: '20px' },
    ...steps.map(([h, b], i) => col(`Step ${i + 1}`, 280, { gap: '14px', padding: '8px 12px 8px 0px' },
      stack('Badge', 'horizontal', { width: '44px', height: '44px', stackAlignment: 'center', stackDistribution: 'center', borderRadius: '999px', backgroundColor: '/Atelier/Ink' },
        t('Button', String(i + 1))),
      p('H3', h), p('Body Muted', b)))));

const studio = section('Price Builder', { stackAlignment: 'center', gap: '40px' },
  heading('Configurator', 'Build yours. See the price.', 'Choose a size and the model changes. Pick a finish and add-ons — the total updates instantly.'),
  frame('Studio Frame', { width: '100%', height: '680px' },
    comp('Product Studio', U.ProductStudio, { width: '100%', height: '100%', ctaLink: '#enquiry' })));

const specs = [
  ['Frame', 'Extruded aluminium, powder-coated'], ['Louvres', 'Motorised, 0–135° rotation'], ['Sizes', '3×3 m to 4×5 m, custom on request'],
  ['Wind rating', 'Up to 120 km/h'], ['Snow load', 'Up to 150 kg/m²'], ['Lighting', 'Dimmable LED, optional'],
  ['Installation', '1 day, by our own team'], ['Warranty', '10 years frame · 5 years motor'],
];
const specCol = rows => col('Spec Column', 320, { gap: '0px' },
  ...rows.flatMap(([k, v]) => [row('Spec Row', { stackWrap: false, stackDistribution: 'space-between', stackAlignment: 'center', padding: '18px 0px 18px 0px', gap: '16px' },
    t('Caption Muted', k), t('Body', v)), rule()]));
const specification = stack('Specification Wrap', 'vertical', { width: '100%', padding: '0px 40px 0px 40px' },
  section('Specification', { backgroundColor: '/Atelier/Surface', borderRadius: '24px', padding: '64px 48px 64px 48px', gap: '36px' },
    p('H2', 'Specification.'),
    row('Spec Grid', { gap: '48px' }, specCol(specs.slice(0, 4)), specCol(specs.slice(4)))));

const reviewList = [
  ['“We use the terrace from March to November now. The roof closes itself when it rains — genuinely magic.”', 'Elif K. · Istanbul'],
  ['“Configured it on a Sunday, survey on Wednesday, installed the next week. Exactly the price we saw online.”', 'Tom R. · Munich'],
  ['“The sand finish matches our stone perfectly. Looked identical to the 3D preview.”', 'Leyla A. · Baku'],
];
const reviews = section('Reviews', { stackAlignment: 'center' },
  heading('Reviews', 'Rated 4.9 by 380 homeowners.'),
  row('Review Grid', { gap: '20px' },
    ...reviewList.map(([q, who], i) => card(`Review ${i + 1}`, 300, t('Body', '★★★★★'), p('Body L', q), t('Caption Muted', who)))));

const faqs = [
  ['Do I need planning permission?', 'Usually not for freestanding pergolas under 2.5 m — we check local rules during your survey.'],
  ['Can it attach to my house?', 'Yes. Every size comes freestanding or wall-mounted; the configurator price covers both.'],
  ['What happens when it rains?', 'Close the louvres and the roof is rain-tight. With the sensor, it closes automatically.'],
  ['How long does it take?', 'Survey within a week, manufacture in about four weeks, installation in a single day.'],
  ['Is there a warranty?', 'Ten years on the frame and five years on the motor and electronics.'],
];
const faq = row('FAQ', { gap: '56px', padding: '112px 40px 112px 40px' },
  col('FAQ Heading', 280, { gap: '14px' },
    t('Caption Muted', 'FAQ'), p('H2', 'Questions, answered.'), p('Body Muted', 'Still unsure? Book a free survey and ask us anything on site.')),
  col('FAQ Items', 340, { gap: '0px', width: '1.6fr' },
    ...faqs.flatMap(([q, a]) => [rule(), stack('FAQ Item', 'vertical', { width: '100%', gap: '8px', padding: '22px 0px 22px 0px' }, p('H3', q), p('Body Muted', a))]), rule()));

const enquiry = row('Enquiry', { gap: '56px', padding: '112px 40px 112px 40px', backgroundColor: '/Atelier/Surface', stackAlignment: 'start' },
  col('Enquiry Copy', 300, { gap: '18px' },
    t('Caption Muted', 'Free site survey'), p('H2', 'Get a fixed quote in 24 hours.'),
    p('Body L Muted', 'Send us your configuration and a few details. A specialist calls within one working day to book a free, no-obligation survey.'),
    stack('Points', 'vertical', { width: '100%', gap: '10px' },
      p('Body', '✓  Fixed price after the survey — no surprises'), p('Body', '✓  Installation in a single day'), p('Body', '✓  Ten-year frame warranty'))),
  col('Enquiry Form', 340, { gap: '0px', width: '1.3fr' },
    comp('Enquiry Form', U.EnquiryForm, { width: '100%', height: 'fit-content', email: 'hello@atelier-outdoor.com' })));

const cta = stack('Closing CTA Wrap', 'vertical', { width: '100%', padding: '112px 40px 112px 40px' },
  stack('Closing CTA', 'vertical', { width: '100%', stackAlignment: 'center', gap: '22px', padding: '96px 32px 96px 32px', borderRadius: '28px', backgroundColor: '/Atelier/Ink' },
    p('H2 White Center', 'Your terrace, every season.'),
    p('Body White Center', 'Configure it in 3D, get a fixed quote, and have it installed in a day.'),
    button('Configure yours', { dark: false })));

const footer = row('Footer', { stackDistribution: 'space-between', gap: '40px', padding: '56px 40px 56px 40px', borderWidth: '1px 0px 0px 0px', borderStyle: 'solid', borderColor: '/Atelier/Line' },
  col('Brand', 240, { gap: '10px' }, t('Wordmark', 'Atelier'), p('Body Muted', 'Bioclimatic pergolas, made to measure and installed in a day.'), t('Caption Muted', '© 2026 Atelier Outdoor')),
  ...[['Product', ['Configurator', 'Features', 'Specification']], ['Company', ['About', 'Projects', 'Careers']], ['Help', ['Survey', 'Warranty', 'Contact']]]
    .map(([h, items]) => col(h, 140, { gap: '10px', width: 'fit-content' }, t('Caption', h), ...items.map(i => t('Body Muted', i)))));

// Scroll Motion sits once, absolutely, so it never takes space in the layout.
const motion = comp('Scroll Motion', U.ScrollMotion, { position: 'absolute', top: '0px', left: '0px', width: '40px', height: '40px' });

const body = [nav, hero, marquee, stats, features, how, studio, specification, reviews, faq, enquiry, cta, footer, motion].join('');
const xml = `<Desktop nodeId="${desktopId}" backgroundColor="/Atelier/Canvas" layout="stack" stackDirection="vertical" stackAlignment="center" height="fit-content">${body}</Desktop>`;

const count = (re) => (xml.match(re) || []).length;
if (DRY) { console.log(`xml ${xml.length} chars · ${count(/<Text /g)} text · ${count(/<ComponentInstance /g)} components · ${count(/width="100%"[^>]*inlineTextStyle|inlineTextStyle[^>]*width="100%"/g)} wrapping paragraphs`); process.exit(0); }

const res = await fetch(URL_, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
  body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name: 'updateXmlForNode', arguments: { nodeId: desktopId, xml, zoomIntoView: false } } }),
});
let out = await res.text();
if (out.includes('\ndata:')) out = out.split('\n').filter(l => l.startsWith('data:')).at(-1).slice(5);
const bodyJson = JSON.parse(out);
const msg = (bodyJson.result?.content ?? []).map(c => c.text).join('\n') || JSON.stringify(bodyJson.error);
const bad = bodyJson.result?.isError || /^(Encountered an error|Error)/i.test(msg.trim());
console.log(bad ? `ERROR: ${msg.slice(0, 2500)}` : `ok — ${(msg.match(/Created \w+ node/g) || []).length} nodes created`);
const warnings = msg.split('\n').filter(l => /warn|fail|invalid|unknown|not supported|ignored/i.test(l)).slice(0, 15);
if (warnings.length) console.log('warnings:\n  ' + warnings.join('\n  '));
