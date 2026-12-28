export { upworkProfile } from "../data/upwork.js";

export const studioCopy = {
  en: {
    nav: [
      ["Work", "/work"],
      ["Services", "/services"],
      ["Studio", "/about"],
    ],
    // Shown in the phone menu, and in the footer everywhere.
    more: [
      ["Live demos", "/shopify-templates"],
      ["Pricing", "/pricing"],
      ["Insights", "/insights"],
    ],
    start: "Start a project",
    hire: "Hire on Upwork",
    title: "Help buyers choose with confidence.",
    description:
      "Product configurators, Shopify stores and connected sales workflows.",
    explore: "Explore the work",
    fix: {
      title: "What would you like to fix?",
      rows: [
        [
          "Buyers need to see their options",
          "3D configurators & digital twins",
          "strip-louvre",
          "#configurator",
        ],
        [
          "Your team retypes every quote",
          "AI workflows & CRM",
          "strip-quote",
          "#ai",
        ],
        [
          "Photos can’t explain your product",
          "3D product animation",
          "strip-hinge",
          "#film",
        ],
        [
          "Your store needs to move or connect",
          "Shopify migrations & integrations",
          "strip-shelf",
          "#move",
        ],
      ],
      more: "Explore apps, data engineering and 3D visualization",
    },
    config: {
      title: "Let buyers build their own quote.",
      copy: "We build configurators that show buyers their options and send your team a usable brief. This one is live, so go ahead and change it.",
      action: "Discuss your configurator",
    },
    stage: {
      alt: "Interactive 3D pergola. Drag sideways to turn it, or use the controls below.",
      controls: "Pergola options",
      width: "Width",
      roof: "Louvers",
      finish: "Finish",
      glass: "Close glass",
      night: "Evening",
      play: "Play the demo",
      pause: "Pause the demo",
      open: "Full configurator",
    },
    scene: {
      title: "See it before it’s built.",
      copy: "Renders, films and live 3D for products that are made to order.",
      action: "Explore product visuals",
      note: "Concept visuals of a louvered pergola",
    },
    selected: "Selected work",
    all: "See all work",
    demos: "Or open a live demo",
    showroom: {
      title: "Follow one order through the shop.",
      intro:
        "Choose a panel and a quantity. The same numbers reach the quote and the stockroom without anyone typing them again.",
      stops: "Stops in the shop",
      steps: [
        [
          "At the sample wall",
          "The buyer picks a material and sees the price change.",
          "3D configurators",
          "/services#configurators",
        ],
        [
          "At the counter",
          "The request turns into a draft quote for your team to check.",
          "Quote automation",
          "/services#quotes",
        ],
        [
          "In the stockroom",
          "Stock is corrected everywhere the product is sold.",
          "Data engineering",
          "/services#data",
        ],
      ],
      sample: "Simulation with sample products and prices.",
      play: "Play",
      pause: "Pause",
    },
    move: {
      title: "Move stores with a clear plan.",
      copy: "We map your products, collections and theme, then walk through the new store with you before launch.",
      checksTitle: "What we check",
      checks: [
        "Products and variants",
        "Collections and navigation",
        "Theme and store content",
      ],
      quote:
        "work was all perfected and accurate, speed and completion was always ahead of schedule.",
      source: "Shopify store duplication · Upwork client · 5/5",
      action: "Discuss your store move",
    },
    ai: {
      title: "Put AI to work in the tools you have.",
      copy: "We connect models such as ChatGPT and Claude to your documents, inbox and CRM. They read and draft. Your team decides.",
      action: "Discuss an AI project",
      more: "How AI integration works",
    },
    film: {
      title: "Show how it moves.",
      copy: "3D films that open the product up and explain it without a voice-over. Jump to any shot, or switch the format.",
      action: "Discuss an animation",
      more: "How a film is made",
    },
    guides: {
      title: "Guides from the studio",
      all: "All guides",
    },
    process: "From first call to handoff.",
    steps: [
      ["Scope", "A written plan."],
      ["Prototype", "A working version to try."],
      ["Build & test", "Your workflow checked."],
      ["Launch", "Code and documentation."],
    ],
    founder: {
      title: "Work directly with Javidan Abdullayev.",
      copy: "I’m the founder of Configuro Studio. I scope the project with you, build the first working version and stay through handoff.",
      quote:
        "Exceptional professional with flawless communication and deliverables that exceeded all expectations.",
      source: "Shopify & Makro integration · Upwork client · 5/5",
      packages: "See fixed-price packages",
      more: "About the studio",
    },
    closing: "What are you building?",
    brief: "Send a project brief",
    workflow: {
      title: "From inquiry to quote, without the retyping.",
      intro:
        "We connect your inbox, Shopify and CRM. ChatGPT pulls the details from each request and drafts a quote for your team to review.",
      sample: "Sample request",
      change: "Try another example",
      action: "Discuss automation",
      email: "Customer email",
      extraction: "Details found",
      draft: "Draft quote",
      review: "Ready for review",
      labels: ["Width", "Depth", "Finish"],
      product: "Pergola",
      // Marked words carry the number of the detail they fill in.
      examples: [
        {
          message: [
            "Hi, can I get a ",
            ["4", 0],
            " × ",
            ["3 m", 1],
            " pergola in ",
            ["black", 2],
            "?",
          ],
          finish: "Black",
          size: [4, 3],
        },
        {
          message: [
            "Could you quote a ",
            ["white", 2],
            " pergola, ",
            ["5 m wide", 0],
            " and ",
            ["4 m deep", 1],
            "?",
          ],
          finish: "White",
          size: [5, 4],
        },
      ],
    },
    menu: "Menu",
    services: [
      [
        "AI integration & quote automation",
        "Turn a customer email into a structured brief, flag missing specs and draft a quote for your team to review.",
      ],
      [
        "3D configurators & digital twins",
        "Let buyers change sizes, finishes and fittings in real time. Give operators a 3D view of equipment and live data.",
      ],
      [
        "Shopify & ecommerce",
        "Connect product options to available variants, pricing and checkout. Give your team reusable campaign sections.",
      ],
      [
        "CRM & data engineering",
        "Route each quote to the right person in HubSpot, Zoho or GoHighLevel. Track which campaigns lead to sales.",
      ],
      [
        "Web & mobile apps",
        "Replace shared spreadsheets with a customer portal, ordering app or internal dashboard built around your workflow.",
      ],
      [
        "3D animation & visualization",
        "Show the finish, scale and moving parts of a product with renders, AR previews and short launch films.",
      ],
    ],
    contact: {
      eyebrow: "Start a project",
      title: "Tell me what you’re building.",
      copy: "I’m Javidan Abdullayev, founder of Configuro Studio. You’ll work directly with me from scoping through handoff.",
      nextTitle: "What happens next",
      next: [
        "Share the brief",
        "Agree on scope and deliverables",
        "Try the first working version",
        "Review, launch and hand off",
      ],
      name: "Your name",
      email: "Work email",
      service: "What do you need?",
      pick: "Select a focus area",
      brief: "What should work better?",
      placeholder: "Tell me what happens today and what you want to change.",
      send: "Send project brief",
      prefer: "Prefer to work through Upwork?",
      profile: "View Javidan’s profile",
      // ?topic= in a link to this page preselects a service.
      topics: ["quotes", "configurators", "shopify", "data", "apps", "visuals"],
    },
    other: "Help me decide",
    busy: "Sending…",
    sent: "Brief received. We’ll reply by email.",
    retry: "We couldn’t confirm receipt. Try again or email us directly.",
    invalid:
      "Enter your name, a valid email and at least 10 characters about your project.",
    again: "Send another brief",
    footer: {
      copy: "Shopify stores, 3D configurators and custom software that automates quotes and orders.",
      groups: [
        [
          "Services",
          [
            ["AI integration", "/services/ai-integration"],
            ["3D product animation", "/services/3d-product-animation"],
            ["3D configurators", "/services/3d-product-configurators"],
            ["Integrations", "/services/shopify-crm-integrations"],
            ["Shopify development", "/shopify"],
          ],
        ],
        [
          "Explore",
          [
            ["Work", "/work"],
            ["All services", "/services"],
            ["Live demos", "/shopify-templates"],
            ["Pergola configurator", "/pergola-configurator"],
          ],
        ],
        [
          "Studio",
          [
            ["About", "/about"],
            ["Pricing", "/pricing"],
            ["Insights", "/insights"],
            ["Contact", "/contact"],
            ["Hire on Upwork", "/upwork"],
            ["Freelance platforms", "/freelance"],
            ["Client portal", "/portal"],
          ],
        ],
        [
          "Guides",
          [
            ["AI integration cost", "/insights/ai-integration-cost"],
            ["Animation cost", "/insights/3d-product-animation-cost"],
            ["Configurator cost", "/insights/3d-product-configurator-cost"],
            [
              "Pergola configurators",
              "/insights/pergola-configurator-software-guide",
            ],
            [
              "Duplicate a Shopify store",
              "/insights/duplicate-shopify-store-checklist",
            ],
          ],
        ],
      ],
    },
    back: "Back to top",
  },
};
