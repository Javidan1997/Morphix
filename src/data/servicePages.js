// The service pages under /services/. Each one answers one kind of search.
// `updated` is the last real change to the text and goes into the sitemap.
export const servicePages = [
  {
    slug: "ai-integration",
    name: "AI integration",
    title: "AI that works inside the tools you already have.",
    lead: "We connect models such as ChatGPT and Claude to your inbox, CRM, store and documents. The AI reads, sorts and drafts. Your team approves what goes out.",
    photo: "desk",
    updated: "2026-12-27",
    facts: [
      ["Good for", "Work that starts with text and repeats every day."],
      ["You get", "One working automation inside your current tools."],
      ["Start with", "Twenty real examples of the task."],
    ],
    demo: "ask",
    demoTitle: "Ask it something",
    demoCopy:
      "Pick a question. The assistant answers from the documents, or passes it to a person.",
    sections: [
      [
        "What we can connect",
        "Most useful AI projects are small and sit between two systems you already pay for.",
        [
          "Email and web forms: read a request, fill in the fields and flag what is missing",
          "CRM: summarize a lead and suggest the next step in HubSpot, Zoho or GoHighLevel",
          "Documents: answer questions from manuals, price lists and policies, with the source shown",
          "Shopify: draft product text and sort products by type, ready for review",
          "Quotes: prepare a draft from your own price rules",
        ],
      ],
      [
        "What stays with your team",
        "A language model is good at reading and writing. It is not a price list, and it should not make promises for you.",
        [
          "Prices are calculated by ordinary code from your rules",
          "A person approves replies until the drafts have earned your trust",
          "Questions without an answer in your documents go to a person",
          "If the AI service is down, the request still arrives, just without the summary",
        ],
      ],
      [
        "How a project runs",
        "We test on your old examples before anything touches a customer.",
        [
          "You send around twenty past requests, including the messy ones",
          "We build the first version and compare its results with what your team did",
          "It runs beside your current process while you check it",
          "You switch over and get the code, the instructions and the test set",
        ],
      ],
    ],
    cost: {
      copy: "You get a fixed quote after we have seen the task and a few examples. These are the things that move it.",
      drivers: [
        [
          "Systems to connect",
          "One inbox and one CRM is simple. Each extra system adds sign-in, testing and error handling.",
        ],
        [
          "State of your material",
          "A tidy price list saves days. Scanned PDFs and conflicting documents need work first.",
        ],
        [
          "Cost of a mistake",
          "An internal summary needs light checks. A reply to a customer needs approval steps and more testing.",
        ],
      ],
      note: [
        "Not sure it is worth building? Book a paid call on Upwork first.",
        "consultation",
      ],
    },
    faqs: [
      [
        "Which AI model do you use?",
        "The one that does your task best at a sensible price. We test ChatGPT, Claude or another model on your own examples, and keep the connection simple to change later.",
      ],
      [
        "Will our data be used to train the AI?",
        "That depends on the provider and the plan, so we check the data terms with you before anything is sent. We also send only the fields the task needs.",
      ],
      [
        "Can AI answer customers without a person?",
        "It can for simple questions that your documents clearly answer. We suggest starting with drafts, then automating the types of reply your team no longer edits.",
      ],
      [
        "Do we need to replace our CRM?",
        "No. The aim is to add AI to the tools you use now. If your CRM has an API or webhooks, it can usually be connected.",
      ],
    ],
    guides: [
      "ai-integration-cost",
      "add-ai-to-existing-software",
      "ai-assistant-answers-from-documents",
    ],
    work: ["example-ai-quote-assistant", "example-ai-support-assistant"],
    topic: "quotes",
    action: "Discuss an AI project",
    seo: {
      title: "AI Integration Services: ChatGPT & Claude in Your Tools",
      description:
        "Connect ChatGPT or Claude to your inbox, CRM, Shopify store and documents. Try a live demo, see what sets the price and what stays with your team.",
      serviceType: "AI integration",
    },
  },
  {
    slug: "3d-product-animation",
    name: "3D product animation",
    title: "Show how your product works.",
    lead: "Short 3D films that open the product up, show the moving parts and change the finish. The same model can then supply your images and your configurator.",
    photo: "exploded",
    updated: "2026-12-27",
    facts: [
      ["Good for", "Products with moving parts, options or hidden details."],
      ["You get", "Finished films for your site, ads and sales team."],
      ["Start with", "CAD files, or drawings and clear photos."],
    ],
    demo: "film",
    demoTitle: "Play a product film",
    demoCopy:
      "Five shots of a louvered pergola. Jump between them or switch the format.",
    sections: [
      [
        "What we animate",
        "Animation earns its place when a photo can’t explain the product.",
        [
          "How it moves: louvers, hinges, drawers, doors and lifts",
          "What is inside: exploded views and cutaways",
          "What can change: finishes, sizes and add-ons",
          "How it is installed: one clear step at a time",
          "How it looks in place: day, evening and weather",
        ],
      ],
      [
        "Rendered film or live 3D",
        "A rendered film looks its best and plays anywhere. Live 3D, like the demo above, runs in the browser and lets people take over.",
        [
          "Choose a film for ads, social posts, trade shows and marketplaces",
          "Choose live 3D for your own product page",
          "Choose both when one model has to do many jobs",
        ],
      ],
      [
        "How a project runs",
        "The storyboard comes first, because changing a sentence is cheaper than changing a finished shot.",
        [
          "Agree on the one thing the viewer should understand",
          "Approve a storyboard with every shot and its length",
          "Approve the model, then the movement in plain gray",
          "Receive the finished film in each format you need",
        ],
      ],
    ],
    cost: {
      copy: "You get a fixed quote once the storyboard is agreed. Length matters less than people expect.",
      drivers: [
        [
          "The model",
          "Usable CAD files save time. A product built from photos has to be modelled first.",
        ],
        [
          "What moves",
          "A turning product is quick. An exploded view with forty parts takes planning.",
        ],
        [
          "The setting",
          "A plain background costs less than a furnished terrace at sunset.",
        ],
      ],
    },
    faqs: [
      [
        "What do you need from us to start?",
        "CAD files if you have them. If not, send drawings, measurements, close-up photos and the exact finish codes. Two or three films you like also help.",
      ],
      [
        "Can you use the same model for a configurator?",
        "Yes, if we plan for it. The web version needs a lighter model than the film, so we build both from the same source.",
      ],
      [
        "Which formats do we get?",
        "The usual set is 16:9 for your website, 1:1 for feeds and 9:16 for stories. Tell us where the film will run and we frame the shots for it.",
      ],
      [
        "Can AI video tools do this instead?",
        "They are useful for mood and background shots. They can change the shape or details of your product, so we use a real 3D model when accuracy matters.",
      ],
    ],
    guides: [
      "3d-product-animation-cost",
      "product-animation-vs-3d-configurator",
      "3d-renders-vs-product-photography",
    ],
    work: ["example-launch-animation", "pergolast"],
    topic: "visuals",
    action: "Discuss an animation",
    seo: {
      title: "3D Product Animation Services for Manufacturers | Configuro",
      description:
        "3D product films that show moving parts, exploded views and finishes. Play a live example, see how a project runs and what sets the price.",
      serviceType: "3D product animation",
    },
  },
  {
    slug: "3d-product-configurators",
    name: "3D product configurators",
    title: "Let buyers build the product they want.",
    lead: "We build 3D configurators that follow your product rules, update the price and send your team a finished specification. They run on Shopify or any website.",
    photo: "terrace",
    updated: "2026-12-27",
    facts: [
      ["Good for", "Products sold by size, finish or combination."],
      ["You get", "A configurator, the 3D models and the code."],
      ["Start with", "One product and its price list."],
    ],
    demo: "configurator",
    demoTitle: "Try one now",
    demoCopy:
      "Change the size, roof, finish and light. The prices are examples.",
    sections: [
      [
        "What buyers can do",
        "The buyer sees their own version instead of guessing from a photo.",
        [
          "Change dimensions within the sizes you can make",
          "Pick finishes, materials and add-ons",
          "See the price or an estimate move with each choice",
          "Save the design, share it or send it as a request",
        ],
      ],
      [
        "What your team receives",
        "The result has to be useful after the last click.",
        [
          "Every option written in the words your team uses",
          "A Shopify cart line, a CRM deal or an email, depending on how you sell",
          "A way to reopen the same design when the customer calls",
          "Rules that stop combinations you can’t build",
        ],
      ],
      [
        "Built for the browser",
        "A configurator only sells if it opens quickly on a phone.",
        [
          "Built with Three.js and React, with no app to install",
          "Heavy CAD files turned into light web models",
          "A normal photo shown first, with 3D loaded when it is needed",
          "Readable text around the 3D, so search engines understand the page",
        ],
      ],
    ],
    cost: {
      copy: "A pergola configurator with one model and simple options starts at $2,000 for design and development. Smaller fixed packages for Shopify start at $350 on Upwork.",
      drivers: [
        [
          "Number of models",
          "Ten sizes of one product can share a model. Ten different products can’t.",
        ],
        [
          "Product rules",
          "Colors are simple. Options that affect each other must be defined and tested.",
        ],
        [
          "Where the design goes",
          "An email is easy. A cart line, CRM deal or production file is integration work.",
        ],
      ],
      note: [
        "Want the smallest version first? Fixed packages are on Upwork.",
        "configurator",
      ],
    },
    faqs: [
      [
        "How long does a configurator take?",
        "Our plan for one simple product is four weeks: scope, model, build, then testing and launch. Complex rules and integrations get their own schedule.",
      ],
      [
        "Does it work on Shopify?",
        "Yes. It can sit in your theme as a section on selected products. How the price reaches the cart depends on your options and your Shopify plan.",
      ],
      [
        "Do we need 3D files already?",
        "No. CAD files help, but drawings, measurements and good photos are often enough to build a web model.",
      ],
      [
        "Who owns the models and the code?",
        "You do. Completed and paid work is handed over with its source files and setup notes.",
      ],
    ],
    guides: [
      "3d-product-configurator-cost",
      "shopify-3d-product-configurator",
      "product-animation-vs-3d-configurator",
    ],
    work: ["pergolast", "example-launch-animation"],
    topic: "configurators",
    action: "Discuss your configurator",
    seo: {
      title: "Custom 3D Product Configurator Development | Configuro",
      description:
        "3D product configurators for Shopify and any website, with product rules, live pricing and quote requests. Try a demo and see starting prices.",
      serviceType: "3D product configurator development",
    },
  },
  {
    slug: "shopify-crm-integrations",
    name: "Shopify, feed & CRM integrations",
    title: "Connect the systems you update by hand.",
    lead: "We link supplier feeds, Shopify, marketplaces and CRMs, so stock, prices and customer details move without copy and paste. Failed updates are flagged, not hidden.",
    photo: "stockroom",
    updated: "2026-12-27",
    facts: [
      ["Good for", "Teams keeping two or more systems in step."],
      ["You get", "A tested integration, the code and handover notes."],
      ["Start with", "One real product or order."],
    ],
    demo: "feed",
    demoTitle: "Follow one update",
    demoCopy:
      "Change the stock, or send a price that breaks a rule, and see where it goes.",
    sections: [
      [
        "What we connect",
        "The work is usually the same: map the fields, apply your rules, check the result.",
        [
          "Supplier feeds to Shopify",
          "Shopify to marketplaces, including METRO/Makro",
          "Quote builders and forms to GoHighLevel, HubSpot or Zoho",
          "One Shopify store to another, including theme, products and content",
        ],
      ],
      [
        "What keeps it reliable",
        "Every integration fails at some point. What matters is who finds out first.",
        [
          "Prices below your limit are held instead of published",
          "Failed updates are logged and shown to someone who can fix them",
          "Running the same update twice doesn’t create duplicates",
          "Changes run on a schedule you can see and pause",
        ],
      ],
      [
        "How a project runs",
        "We prove it on one product before touching the whole catalog.",
        [
          "You show us the two systems and one example of the problem",
          "We map the fields and agree the rules in writing",
          "One real product goes through from end to end",
          "The rest follows in batches, then you get the handover notes",
        ],
      ],
    ],
    cost: {
      copy: "You get a fixed quote after we have seen both systems. These are the things that move it.",
      drivers: [
        [
          "Access",
          "A documented API is quick. A system that only exports files by email takes longer.",
        ],
        [
          "Data quality",
          "Missing barcodes and mixed units have to be cleaned before they can be matched.",
        ],
        [
          "Rules",
          "One price is simple. Prices by market, currency and customer group need more testing.",
        ],
      ],
      note: [
        "Is the problem a wrong price in the cart? There is a fixed package for that on Upwork.",
        "pricing",
      ],
    },
    faqs: [
      [
        "Can you connect systems without an API?",
        "Often, yes. A scheduled CSV or XML file works well for stock and prices. We check what the system can export before quoting.",
      ],
      [
        "How often can stock be updated?",
        "As often as both systems allow. Hourly is enough for many stores. Fast-selling products may need updates within minutes.",
      ],
      [
        "What happens when an update fails?",
        "The old value stays, the error is logged and someone is told. It is tried again when the cause is fixed.",
      ],
      [
        "Have you done this before?",
        "Yes. One client’s supplier feed now serves a Shopify store and five METRO/Makro markets. You can read the case study on this page.",
      ],
    ],
    guides: [
      "sync-supplier-feed-shopify-marketplace",
      "duplicate-shopify-store-checklist",
      "shopify-custom-option-price-wrong-in-cart",
    ],
    work: ["product-feed", "store-duplication", "gohighlevel-quotes"],
    topic: "data",
    action: "Discuss an integration",
    seo: {
      title: "Shopify, Product Feed & CRM Integration Services | Configuro",
      description:
        "Connect supplier feeds, Shopify, marketplaces and CRMs such as GoHighLevel, HubSpot and Zoho. See a live demo, real projects and what sets the price.",
      serviceType: "Ecommerce and CRM integration",
    },
  },
];

export const getService = (slug) => servicePages.find((s) => s.slug === slug);
