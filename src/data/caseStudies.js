// Client projects with their own page under /work/. Facts come from Javidan's
// Upwork profile. The photos are illustrations, not pictures of the clients.
export const caseStudies = [
  {
    slug: "product-feed",
    name: "One product feed. Five markets.",
    kind: "Commerce integration",
    lead: "Connecting supplier data, Shopify and METRO/Makro to keep stock and prices in sync.",
    card: "A single, reliable product feed that keeps Shopify and multiple marketplaces in sync.",
    photo: "stockroom",
    flow: ["Supplier feed", "Shopify", "Marketplace"],
    demo: "feed",
    demoTitle: "Inside the project",
    demoCopy:
      "Change the stock, or send a price that breaks a rule, and follow the update.",
    sections: [
      [
        "The challenge",
        "Keep stock and prices aligned across markets.",
        "Supplier stock and prices keep changing. The Shopify store and five METRO/Makro markets each need the same change, in their own language and at their own price. A market that is missed shows the wrong stock or price.",
      ],
      [
        "The approach",
        "Map supplier data and apply market pricing rules.",
        "Each supplier field is mapped once to a clean product record. Pricing rules then work out the right price for each market, and only approved products go on to become daily offers.",
      ],
      [
        "The integration",
        "Check failed updates before they reach the store.",
        "Product text is sent in the language of each market. Failed updates are checked, so someone can correct them before a customer notices.",
      ],
      [
        "The outcome",
        "One feed that serves the store and five markets.",
        "Stock, prices and product text now start from a single source. The same client came back afterwards for more marketplace work.",
      ],
    ],
    built: [
      "Supplier feed to Shopify",
      "Offers for five METRO/Makro markets",
      "Pricing rules for each market",
      "Multilingual product data",
      "Checks for failed updates",
    ],
    quote:
      "Top-tier quality work delivered right on schedule, highly recommended and will definitely hire again!",
    source: "Supplier feed integration · Upwork client · 5/5",
    topic: "data",
    seo: {
      title: "Case Study: Supplier Feed to Shopify & METRO/Makro | Configuro",
      description:
        "How one supplier feed keeps a Shopify store and five METRO/Makro markets in sync, with pricing rules, multilingual data and checks for failed updates.",
    },
  },
  {
    slug: "pergolast",
    name: "Pergolast",
    title: "Let buyers design the pergola themselves.",
    kind: "3D configurator",
    lead: "A 3D configurator that lets buyers explore sizes, finishes and options with confidence.",
    card: "A 3D configurator that lets buyers explore sizes, finishes and options with confidence.",
    photo: "terrace",
    flow: ["Design", "Price", "Shopify cart"],
    demo: "configurator",
    demoTitle: "Try the idea",
    demoCopy:
      "This pergola demo runs on our own configurator, with example prices.",
    sections: [
      [
        "The challenge",
        "A made-to-measure product is hard to buy from a photo.",
        "A pergola changes with every size, finish and accessory. Buyers want to see their own version and know what it costs before they talk to anyone.",
      ],
      [
        "The approach",
        "Show the real product, and only allow what can be built.",
        "The model is built with Three.js and React and redraws as the buyer changes it. Product rules keep every combination valid, so nobody designs something that can’t be made.",
      ],
      [
        "The integration",
        "Carry the finished design into the sale.",
        "The price updates with each choice. The finished design then goes to the Shopify cart, or reaches the sales team as a lead with every option attached.",
      ],
      [
        "The outcome",
        "Buyers arrive with a design, a price and a clear request.",
        "Size, finish and accessories are decided before the first call, so that call can be about the project instead of the basics.",
      ],
    ],
    built: [
      "Real-time 3D in the browser",
      "Live pricing",
      "Product rules",
      "Shopify cart",
      "Lead capture",
    ],
    topic: "configurators",
    seo: {
      title: "Case Study: Pergolast 3D Pergola Configurator | Configuro",
      description:
        "A Three.js and React pergola configurator with live pricing, product rules, a Shopify cart and lead capture. See how it works and try a similar demo.",
    },
  },
  {
    slug: "meze-pos",
    name: "Meze POS",
    title: "One ordering system for the whole restaurant.",
    kind: "Web app",
    lead: "A modern ordering system for restaurants, from in-house to online.",
    card: "A modern ordering system for restaurants, from in-house to online.",
    photo: "pos",
    flow: ["Order", "Kitchen", "Backoffice"],
    demo: "pos",
    demoTitle: "Take an order",
    demoCopy: "A small version of the ordering screen. Tap a dish to add it.",
    sections: [
      [
        "The challenge",
        "Orders, menus and staff in one place.",
        "A restaurant takes orders at the table, at the counter and online. Each one has to reach the kitchen quickly, and the owner needs to see all of them.",
      ],
      [
        "The approach",
        "A screen for each job.",
        "Staff get a fast point of sale. Owners get a backoffice for the menu, orders and people. Role-based access means everyone sees only what their job needs.",
      ],
      [
        "The integration",
        "An app that opens in the browser.",
        "Meze POS is a progressive web app, so it installs from the browser on the devices a restaurant already has. Sign-in, connected services and cloud hosting are part of the build.",
      ],
      [
        "The outcome",
        "A new restaurant can set itself up.",
        "A guided onboarding flow takes a restaurant from its first sign-in to taking orders.",
      ],
    ],
    built: [
      "Point of sale and orders",
      "Backoffice",
      "Restaurant onboarding",
      "Role-based access",
      "API integrations",
      "Cloud deployment",
    ],
    topic: "apps",
    seo: {
      title: "Case Study: Meze POS Restaurant Ordering App | Configuro",
      description:
        "A restaurant POS built as a progressive web app, with orders, a backoffice, onboarding and role-based access. See what we built and try a sample order.",
    },
  },
];

export const getCase = (slug) => caseStudies.find((c) => c.slug === slug);
