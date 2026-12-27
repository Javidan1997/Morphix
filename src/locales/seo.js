import { caseStudies } from "../data/caseStudies.js";
import { getInsight } from "../data/insights.js";
import { servicePages } from "../data/servicePages.js";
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
      title: "3D Configurators, AI Integration & Shopify | Configuro Studio",
      description:
        "3D product configurators, AI integration, product animation and Shopify stores. Try the live demos, read client reviews or hire the founder on Upwork.",
    },
    "/services": {
      title: "Services: 3D, AI Integration, Shopify & CRM | Configuro",
      description:
        "3D configurators and animation, AI integration, Shopify stores, CRM and data integrations, and custom web apps. Compare the services and try a demo of each.",
    },
    "/work": {
      title: "Our Work: Case Studies in 3D, Shopify & Apps | Configuro",
      description:
        "Case studies in 3D configurators, Shopify migrations, product feeds, CRM and restaurant software, plus example projects for AI and product animation.",
    },
    "/pricing": {
      title: "Pricing: Fixed Scope, Monthly or Custom | Configuro",
      description:
        "Three ways to work with us: a fixed-scope project, a monthly retainer or a custom build for apps, configurators, automation and 3D.",
    },
    "/about": {
      title: "About Configuro Studio: Design, 3D & Engineering",
      description:
        "Meet Javidan Abdullayev, founder of Configuro Studio. See his background in data engineering and AI, how projects run and what clients say.",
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
      title: "Guides to AI Integration, 3D, Shopify & CRM | Configuro",
      description:
        "Practical guides to AI integration, 3D configurator and animation costs, Shopify pricing problems, product feeds and choosing a CRM.",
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

for (const { slug, name, seo, photo, updated, example } of caseStudies)
  pageSeo.en[`/work/${slug}`] = {
    ...seo,
    updated,
    photo,
    ogImage: `https://configuro.studio/og/${slug}.jpg`,
    trail: [["Work", "/work"], [name, `/work/${slug}`]],
    // Only real projects are described as created work.
    project: example ? undefined : name,
  };
for (const { slug, name, seo, photo, updated } of servicePages)
  pageSeo.en[`/services/${slug}`] = {
    ...seo,
    updated,
    photo,
    serviceName: name,
    ogImage: `https://configuro.studio/og/${slug}.jpg`,
    trail: [["Services", "/services"], [name, `/services/${slug}`]],
  };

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

const FOUNDER = { "@id": `${ORIGIN}/about/#javidan` };

/** The studio, its founder and the site. Every page names them, so its links to them resolve. */
export const siteEntities = [
  {
    "@type": ["Organization", "ProfessionalService"],
    ...ORG,
    name: "Configuro Studio",
    alternateName: "Configuro",
    url: `${ORIGIN}/`,
    email: "hello@configuro.studio",
    description:
      "Studio building 3D product configurators, AI integrations, 3D product animation, Shopify stores, CRM automation and custom web apps.",
    logo: `${ORIGIN}/morphix-logo.svg`,
    image: `${ORIGIN}/og-image.jpg`,
    founder: FOUNDER,
    sameAs: [upworkProfile],
    knowsAbout: [
      "3D product configurators",
      "AI integration",
      "3D product animation",
      "Product feed integration",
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
    "@type": "Person",
    ...FOUNDER,
    name: "Javidan Abdullayev",
    jobTitle: "Founder and lead engineer",
    url: `${ORIGIN}/about/`,
    worksFor: ORG,
    knowsLanguage: ["az", "en", "tr", "ru"],
    sameAs: [upworkProfile],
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
      "@type": path === "/about" ? "ProfilePage" : "WebPage",
      "@id": `${url}#webpage`,
      url,
      ...(path === "/about" && { mainEntity: FOUNDER }),
      ...(seo.updated && { dateModified: seo.updated }),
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
      serviceType: seo.serviceType || seo.serviceName,
      description: seo.description,
      url,
      provider: ORG,
      areaServed: "Worldwide",
    });
  if (seo.project)
    graph.push({
      "@type": "CreativeWork",
      "@id": `${url}#project`,
      name: seo.project,
      description: seo.description,
      url,
      image: seo.ogImage,
      creator: ORG,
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
