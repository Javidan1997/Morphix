import { caseStudies } from "../data/caseStudies.js";
import { getInsight } from "../data/insights.js";
import { galleryTemplates, templates } from "../data/templateGallery.js";
import { pageHref } from "../pageHref.js";
import { upworkProfile } from "../pages/studioCopy.js";

// Per-page SEO metadata. Every route gets a unique, keyword-rich title and
// description (search engines penalise duplicate titles across pages).
// Keyed by language, then by pathname. Falls back to content.meta when a
// route is missing here.

export const pageSeo = {
  en: {
    // Standalone page: scripts/prerender.mjs renders its body and JSON-LD.
    "/pergola-configurator": {
      title: "3D Pergola Configurator Software for Manufacturers | Configuro",
      description: "Try a live 3D pergola configurator: size, louvers, sliding glass, ZIP screens and lighting with real product rules. Built for your website from $2,000.",
      serviceName: "3D Pergola Configurator Development",
      standalone: true,
    },
    "/": {
      title: "3D Product Configurators & Shopify Development | Configuro",
      description:
        "Product configurators, Shopify stores and connected sales workflows. Try the live demos, read client reviews and hire the founder directly on Upwork.",
    },
    "/services": {
      title: "3D Configurator, Shopify & CRM Automation Services | Configuro",
      description:
        "3D product configurators, web and mobile apps, Shopify stores, CRM automation on Zoho, GoHighLevel and HubSpot, and product renders, from one team.",
    },
    "/work": {
      title: "Our Work: 3D Configurators, Web Apps & Renders | Configuro",
      description:
        "See 3D configurators, web apps, CRM automation and photoreal product and architectural renders built by Configuro.",
    },
    "/pricing": {
      title: "Pricing: Fixed Scope, Monthly or Custom | Configuro",
      description:
        "Three ways to work with us: a fixed-scope project, a monthly retainer or a custom build for apps, configurators, automation and 3D.",
    },
    "/about": {
      title: "About Configuro Studio: Design, 3D & Engineering",
      description:
        "A small team that designs, builds and automates. Meet the founder and see how we work on configurators, stores and custom software.",
    },
    "/contact": {
      title: "Start a Project | Configuro Studio",
      description:
        "Send a short brief about your configurator, Shopify store, app or automated workflow. You work directly with the founder from scoping through handoff.",
    },
    "/shopify-templates": {
      title: `Interactive Demos & ${templates.length} Shopify Concept Stores | Configuro`,
      description:
        "Explore the MOTOR 01 automotive configurator, the TWINCORE industrial digital twin, and eight Shopify storefronts with installable Online Store 2.0 themes.",
      itemList: true,
      ogImage: "https://configuro.studio/shopify-templates/og/shopify-templates.jpg",
    },
    "/insights": {
      title: "Guides to 3D Configurators, Shopify & Automation | Configuro",
      description:
        "Practical guides to configurator costs, 3D models, Shopify limits, quote automation and choosing a CRM, written by the team that builds them.",
    },
    "/portal": {
      title: "Client Portal | Configuro",
      description: "Sign in to your Configuro client portal to track your project, assets, and invoices.",
      noindex: true,
    },
    "/freelance": {
      title: "Hire Configuro on Upwork, Fiverr & Freelancer.com",
      description:
        "Start a project through Upwork, Freelancer.com or Fiverr, or work with us directly. Compare scope, milestones, reviews and delivery on each.",
      serviceName: "Freelance platform design and development services",
    },
    "/upwork": {
      title: "Upwork Web App, 3D & Automation Studio | Configuro",
      description:
        "Hiring on Upwork? Get a clear scope, 3–5 reviewable milestones, weekly demos and a documented handoff for apps, 3D configurators, CRM and Shopify.",
      serviceName: "Upwork project design and development",
    },
    "/freelancer": {
      title: "Freelancer.com Web & Automation Studio | Configuro",
      description:
        "Turn your Freelancer.com post into a dependable build, with an itemized scope, proposed milestones, visible risks and an organized handoff.",
      serviceName: "Freelancer.com project design and development",
    },
    "/fiverr": {
      title: "Fiverr Custom Web, 3D & Automation Offers | Configuro",
      description:
        "Need more than a standard Gig? We scope custom Fiverr offers for UX, React, 3D product work and CRM automation with clear deliverables.",
      serviceName: "Fiverr custom digital production services",
    },
    "/toptal": {
      title: "Toptal Alternative: Senior Product Studio | Configuro",
      description:
        "A compact senior team for companies comparing elite talent options: product engineering, UX, automation and interactive 3D together.",
      serviceName: "Senior product design and engineering team",
    },
    "/shopify": {
      title: "Shopify Development, Themes, Apps & Migration | Configuro",
      description:
        "Shopify store builds, custom theme sections, apps, integrations, migration and speed work, with a practical handoff for your team.",
      serviceName: "Shopify development and migration services",
    },
  },
};

for (const { slug, name, seo } of caseStudies)
  pageSeo.en[`/work/${slug}`] = { ...seo, trail: [["Work", "/work"], [name, `/work/${slug}`]] };

const breadcrumbLabels = {
  "/services": "Services",
  "/work": "Work",
  "/pricing": "Pricing",
  "/about": "About",
  "/contact": "Contact",
  "/shopify-templates": "Shopify templates",
  "/insights": "Insights",
  "/freelance": "Freelance platforms",
  "/upwork": "Upwork services",
  "/freelancer": "Freelancer.com services",
  "/fiverr": "Fiverr services",
  "/toptal": "Senior product team",
  "/shopify": "Shopify development",
};

export const ORIGIN = "https://configuro.studio";
export const ROBOTS = "index, follow, max-image-preview:large";
const ORG = { "@id": `${ORIGIN}/#organization` };

/** The studio and the site. Every page names them, so its links to them resolve. */
export const siteEntities = [
  {
    "@type": ["Organization", "ProfessionalService"],
    ...ORG,
    name: "Configuro Studio",
    alternateName: "Configuro",
    url: `${ORIGIN}/`,
    email: "hello@configuro.studio",
    description:
      "Studio building 3D product configurators, Shopify stores, CRM automation and custom web apps.",
    logo: `${ORIGIN}/morphix-logo.svg`,
    image: `${ORIGIN}/og-image.jpg`,
    founder: { "@type": "Person", name: "Javidan Abdullayev", sameAs: [upworkProfile] },
    knowsAbout: [
      "3D product configurators",
      "Shopify development",
      "CRM automation",
      "Quote automation",
      "Web application development",
      "Digital twins",
      "Product rendering",
    ],
    areaServed: "Worldwide",
  },
  {
    "@type": "WebSite",
    "@id": `${ORIGIN}/#website`,
    url: `${ORIGIN}/`,
    name: "Configuro Studio",
    publisher: ORG,
  },
];

const crumbs = (trail) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: ORIGIN + pageHref(path),
  })),
});

function pageGraph(path, url, seo) {
  const graph = [
    ...siteEntities,
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: seo.title,
      description: seo.description,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      inLanguage: "en",
    },
  ];
  if (path !== "/" && breadcrumbLabels[path])
    graph.push(crumbs([[breadcrumbLabels[path], path]]));
  if (seo.trail) graph.push(crumbs(seo.trail));
  if (seo.itemList)
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#templates`,
      name: "Configuro concept demos",
      itemListElement: galleryTemplates.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${t.name}: ${t.sector}`,
        url: `${ORIGIN}${t.path || `/shopify-templates/${t.slug}`}`,
      })),
    });
  if (seo.serviceName)
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: seo.serviceName,
      serviceType: seo.serviceName,
      description: seo.description,
      url,
      provider: ORG,
      areaServed: "Worldwide",
    });
  return graph;
}

function articleGraph(article, url, image) {
  return [
    ...siteEntities,
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.description,
      datePublished: article.date,
      dateModified: article.updated || article.date,
      image,
      author: ORG,
      publisher: ORG,
      mainEntityOfPage: url,
      inLanguage: "en",
      url,
    },
    crumbs([
      ["Insights", "/insights"],
      [article.title, `/insights/${article.slug}`],
    ]),
  ];
}

/** Everything a page's <head> needs. The build and the browser both use this. */
export function seoFor(pathname) {
  const path = pathname.replace(/(.)\/+$/, "$1");
  const url = ORIGIN + pageHref(path);
  const article = getInsight(path.match(/^\/insights\/([^/]+)$/)?.[1]);
  if (article) {
    const image = `${ORIGIN}/og/${article.slug}.jpg`;
    return {
      title: article.seoTitle || article.title,
      description: article.description,
      url,
      image,
      article,
      jsonLd: { "@context": "https://schema.org", "@graph": articleGraph(article, url, image) },
    };
  }
  const seo = pageSeo.en[path];
  if (!seo)
    return {
      title: "Page not found | Configuro",
      description: "This page has moved or never existed.",
      noindex: true,
    };
  return {
    ...seo,
    url,
    image: seo.ogImage || `${ORIGIN}/og-image.jpg`,
    jsonLd: { "@context": "https://schema.org", "@graph": pageGraph(path, url, seo) },
  };
}
