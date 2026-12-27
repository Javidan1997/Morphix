// Post-build prerender: writes every public page to dist/ as complete HTML, with
// its own title, description, canonical, Open Graph tags and JSON-LD, plus the
// sitemap, the RSS feed and the article share images. Runs after `vite build`.
//
// Usage: node scripts/prerender.mjs   (wired into `npm run build`)

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const { pageSeo, seoFor, siteEntities, ORIGIN, ROBOTS } = await import("../src/locales/seo.js");
const { insights } = await import("../src/data/insights.js");
const { servicePages } = await import("../src/data/servicePages.js");
const { clientCases, exampleCases } = await import("../src/data/caseStudies.js");
const { upworkFacts, upworkOffers, upworkProfile } = await import("../src/data/upwork.js");
const { interactiveTemplates } = await import("../src/data/templateGallery.js");
const { photoFile, renderPage, renderPergola, pergolaCopy: copy } = await import(
  pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href
);

const template = readFileSync(join(dist, "index.html"), "utf8");
const en = pageSeo.en;
const articlePaths = insights.map((a) => `/insights/${a.slug}`);

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

/** Like String.replace, but fails the build when the target is missing. */
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`Prerender: ${pattern} not found in index.html`);
  return html.replace(pattern, (...m) => (typeof value === "function" ? value(...m) : value));
}

const setMeta = (html, marker, value) =>
  swap(html, new RegExp(`(<meta\\s+${marker}\\s+content=")[^"]*(")`), (_, a, b) => a + esc(value) + b);

function headFor(seo) {
  let html = swap(template, /<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`);
  html = setMeta(html, 'name="description"', seo.description);
  html = setMeta(html, 'name="robots"', seo.noindex ? "noindex" : ROBOTS);
  for (const [key, value] of [["title", seo.title], ["description", seo.description], ["url", seo.url], ["image", seo.image]]) {
    if (!value) continue;
    html = setMeta(html, `property="og:${key}"`, value);
    if (key !== "url") html = setMeta(html, `name="twitter:${key}"`, value);
  }
  if (seo.article) html = setMeta(html, 'property="og:type"', "article");
  return swap(html, /\s*<link rel="canonical" href="[^"]*" \/>/, seo.url ? `\n    <link rel="canonical" href="${seo.url}" />` : "");
}

let count = 0;
for (const path of [...Object.keys(en).filter((p) => !en[p].standalone), ...articlePaths]) {
  const seo = seoFor(path);
  let html = headFor(seo);
  if (!seo.noindex) {
    html = swap(html, /<\/head>/, `  <script type="application/ld+json" id="page-jsonld">${json(seo.jsonLd)}</script>\n  </head>`);
    const body = renderPage(seo.url.slice(ORIGIN.length));
    if (body.split("<h1").length !== 2) throw new Error(`Prerender: ${path} must have exactly one h1`);
    html = swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
  }
  const dir = join(dist, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html, "utf8");
  count += 1;
}

// Share images: covers have mixed sizes and formats, and not every app reads WebP.
mkdirSync(join(dist, "og"), { recursive: true });
const covers = [
  ...insights.map((a) => [a.slug, a.cover]),
  ...[...servicePages, ...clientCases, ...exampleCases].map((p) => [p.slug, photoFile(p.photo)]),
];
await Promise.all(
  covers.map(([slug, file]) =>
    sharp(join(root, "public", file)).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82 }).toFile(join(dist, "og", `${slug}.jpg`)),
  ),
);

// ---- /pergola-configurator ---------------------------------------------------
// Rendered from React at build time and hydrated on load, so the full page is
// in the initial HTML. Written as dist/pergola-configurator.html: GitHub Pages
// serves it at the extensionless URL with a 200 (a same-named directory would
// force a trailing-slash redirect instead).
{
  const PATH = "/pergola-configurator";
  const url = `${ORIGIN}${PATH}`;
  const seo = en[PATH];
  const shell = readFileSync(join(dist, "pergola.html"), "utf8");
  const image = `${ORIGIN}/pergola-configurators/v2/img/og-pergola-configurator.jpg`;
  const heroSet = [640, 960, 1280, 1920].map((w) => `/pergola-configurators/v2/img/hero-${w}.avif ${w}w`).join(", ");

  const faq = copy.faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...siteEntities,
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: seo.title,
        description: seo.description,
        inLanguage: "en",
        isPartOf: { "@id": `${ORIGIN}/#website` },
        primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        about: { "@id": `${url}#service` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Pergola configurator", item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: seo.serviceName,
        serviceType: "3D product configurator design and development",
        description: seo.description,
        url,
        provider: { "@id": `${ORIGIN}/#organization` },
        areaServed: "Worldwide",
        audience: { "@type": "BusinessAudience", audienceType: "Pergola manufacturers, dealers and installers" },
        offers: copy.services.map(([name, price, description]) => ({
          "@type": "Offer",
          name,
          description,
          priceSpecification: { "@type": "PriceSpecification", minPrice: Number(price.replace(/[^0-9.]/g, "")), priceCurrency: "USD" },
        })),
      },
      { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq },
    ],
  };

  const head = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Configuro" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(copy.heroAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${heroSet}" imagesizes="(min-width: 1024px) 56vw, 100vw" fetchpriority="high" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean).join("\n    ");

  // Inline the page stylesheet: it is small (~7 KB gzipped) and removing the
  // render-blocking request brings first paint and the hero image forward.
  let page = shell.replace("<!--pc-head-->", head).replace("<!--pc-app-->", renderPergola());
  page = page.replace(/<link rel="stylesheet" crossorigin href="(\/assets\/pergola-[^"]+\.css)">/, (tag, href) => `<style>${readFileSync(join(dist, href), "utf8").replace(/<\/style/gi, "<\\/style")}</style>`);
  if (!page.includes("<style>")) throw new Error("Pergola prerender: stylesheet was not inlined");
  if (!page.includes("<h1") || page.includes("<!--pc-")) throw new Error("Pergola prerender failed: placeholders not replaced");
  writeFileSync(join(dist, "pergola-configurator.html"), page, "utf8");
  rmSync(join(dist, "pergola.html"));

  // Old plural URL. GitHub Pages cannot send a custom 301, so this page
  // redirects instantly (script keeps the query and hash; meta refresh is the
  // no-JS fallback) and points search engines at the new canonical URL. Its
  // folder also holds the original 3D assets, which stay where they are.
  const legacy = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Moved: Pergola configurator | Configuro</title>
<link rel="canonical" href="${url}" />
<script>location.replace("${PATH}" + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${PATH}" />
</head>
<body><p>This page has moved to <a href="${PATH}">${url}</a>.</p></body>
</html>
`;
  mkdirSync(join(dist, "pergola-configurators"), { recursive: true });
  writeFileSync(join(dist, "pergola-configurators", "index.html"), legacy, "utf8");
  count += 1;
}

// Served with status 404 for anything unknown. The app renders the page.
writeFileSync(join(dist, "404.html"), headFor(seoFor("/404")), "utf8");

// Sitemap: final addresses only. A lastmod appears where a real date is known.
const newest = insights.map((a) => a.updated || a.date).sort().at(-1);
const entries = [
  ...Object.keys(en).filter((p) => !en[p].noindex).map((p) => [seoFor(p).url, p === "/insights" ? newest : en[p].updated]),
  ...insights.map((a) => [seoFor(`/insights/${a.slug}`).url, a.updated || a.date]),
  ...interactiveTemplates.map((demo) => [ORIGIN + demo.path]),
];
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(([loc, lastmod]) => `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`,
  "utf8",
);

const items = [...insights].sort((a, b) => b.date.localeCompare(a.date)).map((a) => {
  const url = seoFor(`/insights/${a.slug}`).url;
  return `<item><title>${esc(a.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`;
});
writeFileSync(
  join(dist, "rss.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Configuro Studio guides</title><link>${ORIGIN}/insights/</link><description>${esc(en["/insights"].description)}</description><language>en</language>\n${items.join("\n")}\n</channel></rss>\n`,
  "utf8",
);

// A plain summary for AI assistants and other tools that read llms.txt. Search
// engines do not need it. Everything in it is also shown on the site.
const link = (path, note) => {
  const seo = seoFor(path);
  return `- [${note || seo.title}](${seo.url}): ${seo.description}`;
};
const packages = upworkOffers.map(({ label, packages: list }) => {
  const prices = list.map(([, price]) => price);
  const [low, high] = [Math.min(...prices), Math.max(...prices)].map((n) => `$${n.toLocaleString("en-US")}`);
  return `- ${label}: ${low === high ? low : `${low} to ${high}`}`;
});
writeFileSync(
  join(dist, "llms.txt"),
  `# Configuro Studio

> ${siteEntities[0].description} Founded by Javidan Abdullayev, who works directly with every client. Projects are remote and worldwide.

## Facts
- Email: hello@configuro.studio
- Start a project: ${ORIGIN}/contact/
- Hire on Upwork: ${upworkProfile}
- Upwork record on December 27, 2026: ${upworkFacts.map(([value, label]) => `${value} ${label}`).join(", ")}
- Pergola configurator, design and development: from $2,000
- Other projects: fixed quote after the scope is agreed

## Fixed-price packages on Upwork
${packages.join("\n")}

## Services
${servicePages.map((s) => link(`/services/${s.slug}`, s.name)).join("\n")}
${link("/shopify", "Shopify development")}

## Client projects
${clientCases.map((c) => link(`/work/${c.slug}`, c.title || c.name)).join("\n")}

## Example projects (scenarios, not client work)
${exampleCases.map((c) => link(`/work/${c.slug}`, c.name)).join("\n")}

## Live demos
${link("/pergola-configurator", "3D pergola configurator")}
${link("/shopify-templates", "Interactive demos and Shopify concept stores")}

## Guides
${insights.map((a) => link(`/insights/${a.slug}`, a.title)).join("\n")}

## About
${link("/about", "Studio and founder")}
${link("/pricing", "Ways to work together")}
`,
  "utf8",
);

console.log(`Prerendered ${count} pages + 404, sitemap (${entries.length} urls) and RSS into dist/`);
