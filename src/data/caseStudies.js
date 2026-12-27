// Projects with their own page under /work/. Facts about client work come from
// Javidan's Upwork profile. Entries with `example: true` are made-up scenarios.
// The photos are illustrations, not pictures of the clients.
export const caseStudies = [
  {
    slug: "product-feed",
    name: "One product feed. Five markets.",
    kind: "Commerce integration",
    lead: "Connecting supplier data, Shopify and METRO/Makro to keep stock and prices in sync.",
    card: "A single, reliable product feed that keeps Shopify and multiple marketplaces in sync.",
    photo: "stockroom",
    updated: "2026-12-27",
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
    updated: "2026-12-27",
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
    updated: "2026-12-27",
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
  {
    slug: "store-duplication",
    name: "A full store, duplicated.",
    title: "One Shopify store became two.",
    kind: "Shopify migration",
    lead: "Copying an Australian fashion store into a new one, with its theme, products, collections and content, and new prices throughout.",
    card: "A complete fashion store copied into a new one, with updated prices.",
    photo: "store",
    flow: ["Old store", "Check", "New store"],
    updated: "2026-12-27",
    sections: [
      [
        "The challenge",
        "Open a second store without rebuilding the first.",
        "The client already had a working Shopify store and needed a complete copy in a new one. A copied theme on its own is an empty shop, so everything around it had to move too.",
      ],
      [
        "The approach",
        "Move the theme, products, collections and content.",
        "Each part was carried over, so the new store opened with the full catalog and content instead of an empty theme.",
      ],
      [
        "The changes",
        "Update prices across the new store.",
        "The copy was not meant to be identical. Prices were updated across the whole new store as part of the same job.",
      ],
      [
        "The outcome",
        "A complete second store, ahead of schedule.",
        "The client’s review says the work was accurate and that completion was always ahead of schedule.",
      ],
    ],
    built: [
      "Theme",
      "Products",
      "Collections",
      "Store content",
      "Prices across the new store",
    ],
    quote:
      "super responsive, work was all perfected and accurate, speed and completion was always ahead of schedule.",
    source: "Shopify store duplication · Upwork client · 5/5",
    topic: "shopify",
    seo: {
      title: "Case Study: Duplicating a Full Shopify Store | Configuro",
      description:
        "How an Australian fashion store was copied into a new Shopify store with its theme, products, collections and content, and new prices throughout.",
    },
  },
  {
    slug: "gohighlevel-quotes",
    name: "Quotes inside GoHighLevel.",
    title: "Quotes built from the CRM’s own data.",
    kind: "CRM automation",
    lead: "Connecting a quote builder to GoHighLevel, so the sales team works from the customer and pipeline data it already has.",
    card: "A quote builder connected to existing customer and pipeline data.",
    photo: "desk",
    flow: ["Customer", "Quote", "Pipeline"],
    updated: "2026-12-27",
    sections: [
      [
        "The challenge",
        "The CRM knew the customer. The quote builder didn’t.",
        "When a quote tool stands apart from the CRM, someone has to carry names, contact details and deal information between them.",
      ],
      [
        "The approach",
        "Use the data that is already there.",
        "The quote builder is connected to GoHighLevel and reads the existing customer and pipeline data, so a quote starts from the customer record.",
      ],
      [
        "The outcome",
        "The sales team creates quotes from one source.",
        "Customer details are kept in GoHighLevel and used in the quote, instead of being typed again.",
      ],
    ],
    built: [
      "Quote builder connection",
      "Customer data from GoHighLevel",
      "Pipeline data from GoHighLevel",
    ],
    topic: "data",
    seo: {
      title: "Case Study: Quote Builder Connected to GoHighLevel | Configuro",
      description:
        "A quote builder connected to GoHighLevel, so a sales team can create quotes from the customer and pipeline data already in the CRM.",
    },
  },
  // Examples, not client work. Every page and link that shows one says so.
  {
    slug: "example-ai-quote-assistant",
    example: true,
    name: "An AI quote assistant for a pergola dealer",
    title: "From a one-line email to a draft quote.",
    kind: "AI integration",
    lead: "How we would help a pergola dealer answer price requests faster, without letting AI set the price.",
    photo: "sketch",
    flow: ["Email", "Details", "Draft quote"],
    updated: "2026-12-27",
    demo: "quotes",
    demoTitle: "Watch it work",
    demoCopy: "Two sample emails. The marked words become fields in the draft.",
    sections: [
      [
        "The situation",
        "Price requests arrive half complete.",
        "Imagine a dealer that gets thirty emails a week asking “how much for a pergola?”. Some give a size, some give a color, most leave something out. A salesperson retypes each one and writes back to ask for the rest.",
      ],
      [
        "How it would work",
        "AI fills in the form. Your price list does the math.",
        "The assistant reads each email and fills in width, depth, finish and location. Missing details stay empty and trigger one short reply that asks for them. Complete requests are priced by ordinary code from the dealer’s own list.",
      ],
      [
        "What stays with people",
        "Nobody gets a quote that a person hasn’t seen.",
        "The draft appears in the CRM with the original email beside it. A salesperson checks it, changes what is needed and presses send. Odd sizes and complaints skip the assistant and go straight to a person.",
      ],
      [
        "How to tell if it worked",
        "Compare it with the way you work now.",
        "Before building, time how long twenty requests take today. Then track three numbers: minutes per quote, fields the assistant got wrong, and hours until the first reply.",
      ],
    ],
    built: [
      "Inbox connection",
      "Fields that match your price list",
      "Replies that ask for missing details",
      "Draft quotes in your CRM",
      "A test set of your old emails",
      "An approval step",
    ],
    topic: "quotes",
    seo: {
      title: "Example: AI Quote Assistant for a Pergola Dealer | Configuro",
      description:
        "An example project: AI reads price requests, fills in the details and prepares a draft quote for a person to approve. With a demo and what to measure.",
    },
  },
  {
    slug: "example-ai-support-assistant",
    example: true,
    name: "A support assistant for an equipment supplier",
    title: "Answers from the manual, with the page number.",
    kind: "AI integration",
    lead: "How we would help a supplier’s support team answer repeat questions from its own manuals and warranty terms.",
    photo: "cutaway",
    flow: ["Question", "Documents", "Answer"],
    updated: "2026-12-27",
    demo: "ask",
    demoTitle: "Ask it something",
    demoCopy:
      "Two questions have an answer in the documents. The third one doesn’t.",
    sections: [
      [
        "The situation",
        "The answer exists, but nobody can find it.",
        "Imagine a supplier with two hundred manuals in a shared folder. Customers ask how to clean, install and repair things. The support team knows the answer is written down somewhere, and spends most of each call looking for it.",
      ],
      [
        "How it would work",
        "Search first, then write.",
        "The manuals are split into short passages and indexed. For each question, the system finds the passages that match and gives only those to the AI. The answer always shows the document and page it came from.",
      ],
      [
        "What stays with people",
        "No source means no answer.",
        "If nothing in the documents matches, the assistant says so and passes the question on. Prices, refunds and safety questions go to a person every time.",
      ],
      [
        "How to tell if it worked",
        "Test it with questions you already answered.",
        "Collect fifty real questions and the correct answers. Check how many the assistant gets right, how many it passes on, and above all how many it gets wrong with confidence. That last number decides whether it is ready.",
      ],
    ],
    built: [
      "Index of your documents",
      "Answers with document and page",
      "Handover to a person",
      "List of unanswered questions",
      "Test questions with known answers",
      "Updates when a manual changes",
    ],
    topic: "quotes",
    seo: {
      title: "Example: AI Support Assistant for Product Manuals | Configuro",
      description:
        "An example project: an AI assistant that answers support questions from your own manuals, shows the page it used and passes the rest to a person.",
    },
  },
  {
    slug: "example-launch-animation",
    example: true,
    name: "A launch film for a louvered pergola",
    title: "Twenty-one seconds that explain the product.",
    kind: "3D product animation",
    lead: "How we would launch a new pergola with one 3D model that becomes a film, a set of images and a configurator.",
    photo: "villa",
    flow: ["Storyboard", "Model", "Film"],
    updated: "2026-12-27",
    demo: "film",
    demoTitle: "Play the film",
    demoCopy:
      "Five shots, each with one job. Switch the format to see it reframe.",
    sections: [
      [
        "The situation",
        "The product has to sell before it can be photographed.",
        "Imagine a manufacturer with a new louvered roof and a trade show in the spring. The first units are still in production, and a brochure drawing doesn’t show the one thing buyers ask about: how the roof moves.",
      ],
      [
        "How it would work",
        "One idea per shot.",
        "The storyboard starts with the full product, then the louvers, the glass, a second finish and the evening light. Each shot answers one question. Anything that doesn’t answer a question is cut.",
      ],
      [
        "What stays with people",
        "Your engineers approve the movement.",
        "An animation can show things that can’t happen. Before the final render, the people who make the product check the angles, the order of assembly and the finish codes.",
      ],
      [
        "How to tell if it worked",
        "Count what people do next.",
        "Watch how many visitors reach the last shot, how many open the configurator afterwards, and whether the sales team stops getting the question the film was made to answer.",
      ],
    ],
    built: [
      "Storyboard",
      "3D model from your CAD files",
      "Film in 16:9, 1:1 and 9:16",
      "Still images from the same scene",
      "Light model for the web",
    ],
    topic: "visuals",
    seo: {
      title: "Example: 3D Launch Animation for a Pergola | Configuro",
      description:
        "An example project: a 21-second 3D product film planned shot by shot, played live in your browser, with the same model reused for images and a configurator.",
    },
  },
];

export const clientCases = caseStudies.filter((c) => !c.example);
export const exampleCases = caseStudies.filter((c) => c.example);
export const getCase = (slug) => caseStudies.find((c) => c.slug === slug);
