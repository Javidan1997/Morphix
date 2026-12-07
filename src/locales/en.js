const en = {
  inquiryDelivery: {
    pending: "Sending…",
    unconfirmed: "We couldn't confirm delivery. Please email",
  },
  meta: {
    title: "Configuro | Design, Build & Automate — Apps, Systems & 3D",
    description:
      "Configuro is a small design and engineering team. We build web and mobile apps, 3D configurators, and product sites, automate your CRM (Zoho, GoHighLevel, HubSpot), and produce premium 3D renders, video, and imagery.",
  },
  common: {
    brandName: "Configuro",
    homeAriaLabel: "Configuro home",
    primaryNavAriaLabel: "Primary",
    languageSwitcherLabel: "Language",
    productExamplesAriaLabel: "Product configurator examples",
    mobileNavOpenLabel: "Open navigation menu",
    mobileNavCloseLabel: "Close navigation menu",
  },
  nav: {
    home: "Home",
    services: "Services",
    playground: "Live demo",
    templates: "Templates",
    shopifyTemplates: "Shopify Templates",
    work: "Work",
    pricing: "Pricing",
    about: "About",
    contact: "Contact",
    insights: "Insights",
    portal: "Client portal",
    cta: "Start a project",
  },
  // ── HOME PAGE ──
  hero: {
    headline: "We build what your product needs, then automate what slows it down.",
    subline:
      "Configuro is a small, senior team. We build web and mobile apps and interactive 3D configurators, set up and automate your CRM on Zoho, GoHighLevel or HubSpot, and produce the 3D renders and film that make premium products look the part. One partner for the whole job, instead of juggling five.",
    primaryCta: "Start a project",
    secondaryCta: "See our work",
  },
  valueProps: {
    eyebrow: "Why Configuro",
    items: [
      {
        title: "One team, not five vendors",
        copy: "No stitching together an agency, a dev shop, a CRM consultant and a 3D studio. We do all of it in-house, and the people doing it actually talk to each other.",
      },
      {
        title: "Production work, not prototypes",
        copy: "Web, iOS, Android, WebGL, CRM automation. We ship things that run fast, hold up in the real world, and are easy for your team to take over.",
      },
      {
        title: "Built to earn its keep",
        copy: "The design and the 3D are there to help people understand your product and buy it. If something doesn't help, we leave it out.",
      },
    ],
  },
  servicesPreview: {
    eyebrow: "What we do",
    title: "Whatever your product needs, we can build it.",
    items: [
      { title: "Web & Mobile Apps", copy: "Web platforms and native iOS and Android apps, from MVP to production." },
      { title: "3D Configurators", copy: "Interactive product configurators buyers can customize in real time." },
      { title: "Product & Launch Sites", copy: "High-converting product websites and immersive launch experiences." },
      { title: "CRM Automation", copy: "Full setup and automation on Zoho, GoHighLevel, and HubSpot." },
      { title: "3D & Product Renders", copy: "Photoreal architectural and product visualization." },
      { title: "Video & Image Production", copy: "Cinematic launch films, turntables, and studio-grade imagery." },
    ],
    cta: "All services",
  },
  portfolioPreview: {
    eyebrow: "Selected work",
    title: "Spaces and products we've brought to life.",
    projects: [
      {
        name: "Outdoor Living Configurator",
        type: "Pergola System",
        result: "Customers configure size, finish, lighting, and accessories in a guided 3D flow. Reduced pre-sales questions by half.",
      },
      {
        name: "Consumer Electronics Launch",
        type: "Product Website",
        result: "Interactive feature walkthrough that increased time on page 3x and drove a measurable lift in demo requests.",
      },
    ],
    cta: "View all work",
  },
  trust: {
    eyebrow: "What one team covers",
    items: [
      { metric: "Build", label: "web & mobile apps, configurators, and product sites" },
      { metric: "Automate", label: "CRM setup and automation on Zoho, GoHighLevel, and HubSpot" },
      { metric: "Visualize", label: "photoreal 3D, product renders, video, and imagery" },
    ],
  },
  homeContact: {
    eyebrow: "Quick enquiry",
    title: "Have a project in mind?",
    copy: "Drop us a line. We'll get back within 48 hours.",
    fields: {
      name: { label: "Name", placeholder: "Alex Morgan" },
      email: { label: "Email", placeholder: "alex@company.com" },
      message: { label: "Message", placeholder: "Tell us briefly about your project..." },
    },
    submit: "Send message",
    successTitle: "Sent!",
    successCopy: "We'll be in touch soon.",
  },
  homeCta: {
    headline: "Tell us what you're building.",
    copy: "An app, a CRM setup, or a full launch. Send it over and we'll tell you how we'd approach it.",
    button: "Get in touch",
  },
  mediaSlotsShared: {
    eyebrow: "Media slots",
    title: "Reserved space for images and render video.",
    copy:
      "Use these placeholders across the site for final product stills, launch motion, turntable renders, or short walkthrough captures as assets become available.",
    items: [
      {
        type: "image",
        label: "Image slot",
        title: "Still image or render",
        copy: "Use this for product photography, close-up materials, annotated stills, or polished hero renders.",
      },
      {
        type: "video",
        label: "Render video slot",
        title: "Motion render or walkthrough",
        copy: "Use this for turntable videos, feature reveals, UI captures, or short launch sequences.",
      },
    ],
    note: "These placeholders are designed to be replaced with final assets later without restructuring each page.",
  },
  // ── SERVICES PAGE ──
  servicesPage: {
    eyebrow: "Services",
    headline: "If it can be designed or built, we can do it.",
    copy:
      "Most of our work falls into three areas: software, automation, and visuals. You might need one of them or all three. Here's what each one looks like in practice.",
    servicesIntro: {
      eyebrow: "What we can build",
      title: "Pick one piece, or hand us the whole thing.",
      copy:
        "Some clients want a single deliverable. Others give us the whole product to run: the app, the automation, and the assets. We're comfortable either way.",
    },
    story: {
      panelLabel: "What clients usually need",
      title: "A partner who can think about the product and build the whole thing.",
      copy:
        "Most teams do not come to us with a tidy brief. They come with a strong idea, half-finished assets, a sales process held together by manual work, and pressure to launch.",
      points: [
        {
          title: "Clear thinking before code or pixels",
          copy: "We start by understanding what your buyers and your team actually need before we design and build around it.",
        },
        {
          title: "Design, build, and automation in one room",
          copy: "Copy, UI, 3D, front-end, back-end, and CRM automation are shaped together, so nothing feels stitched together.",
        },
        {
          title: "Useful long after launch",
          copy: "Apps, systems, and assets are built for your team to keep running, updating, and extending after go-live.",
        },
      ],
      note:
        "We are especially helpful when the product has options, technical depth, a real software need, or a sales process that should be automated instead of manual.",
    },
    services: [
      {
        title: "Web Applications & Platforms",
        copy:
          "Custom web apps, dashboards, portals, and SaaS front-ends, with the APIs and back-end to run them. We build the whole thing so it scales and stays easy for your team to maintain.",
        tags: ["Build", "Web / APIs", "Scalable"],
      },
      {
        title: "iOS & Android Apps",
        copy:
          "Native and cross-platform mobile apps, from MVP to production. We take an idea through design, build, testing, and store release, then keep improving it after launch.",
        tags: ["Build", "Mobile", "Native / Cross-platform"],
      },
      {
        title: "3D Product Configurators",
        copy:
          "Interactive product experiences where customers can change materials, dimensions, options, and presentation states in real time. Useful when the buying decision depends on seeing the product adapt.",
        tags: ["Build", "Three.js", "Commerce-Ready"],
      },
      {
        title: "Product & Launch Websites",
        copy:
          "Launch pages and product sites that do more than look polished. We structure the story, proof, and calls to action so the page explains the product and builds confidence at the same time.",
        tags: ["Build", "Launch", "Conversion"],
      },
      {
        title: "Commerce-Ready Pages",
        copy:
          "Product pages for considered purchases, where people need reassurance before checkout. Stronger hierarchy, visual proof, and interaction so the price makes sense before the cart appears.",
        tags: ["Build", "E-commerce", "Premium"],
      },
      {
        title: "CRM Setup & Migration",
        copy:
          "We set up, configure, and migrate your CRM on Zoho, GoHighLevel, or HubSpot. That means clean pipelines, custom fields, and a structure your team will actually use. Moving off spreadsheets or an old system? We handle the migration.",
        tags: ["Automate", "Zoho · GHL · HubSpot", "Onboarding"],
      },
      {
        title: "Sales & Marketing Automation",
        copy:
          "Automated workflows, lead routing, follow-up sequences, and email/SMS so no lead slips and your team stops doing manual busywork. Full automation, built around how you actually sell.",
        tags: ["Automate", "Workflows", "Pipelines"],
      },
      {
        title: "Integrations & Data",
        copy:
          "Connect your CRM to your site, forms, payments, calendars, and the rest of your stack, so data flows automatically and everything stays in sync.",
        tags: ["Automate", "APIs", "Integrations"],
      },
      {
        title: "3D Asset Production",
        copy:
          "Optimized models, clean materials, still renders, cutaways, and web-ready asset sets that work across the site, presentations, paid campaigns, and the configurator itself.",
        tags: ["Visualize", "Models", "WebGL Assets"],
      },
      {
        title: "Product Renders, Images & Film",
        copy:
          "Studio-grade product renders, lifestyle imagery, turntables, and cinematic launch films, the same quality you see moving behind this site. Everything arrives ready for your website, ads, marketplace listings, and pitch decks.",
        tags: ["Visualize", "Photoreal Renders", "Web & Ad Ready"],
      },
      {
        title: "Technical Explainers & Demos",
        copy:
          "Guided demos, animated component breakdowns, and motion-led walkthroughs that make complex products understandable before anyone talks to sales — great for reducing repetitive questions.",
        tags: ["Visualize", "Animation", "Complex Products"],
      },
    ],
    mediaShowcase: {
      eyebrow: "Work samples",
      title: "A few good examples will sell this page better than more claims.",
      copy:
        "Use this area for the pieces that help someone quickly understand the level of work: one short video, a strong still, an interface capture, and a simple proof image.",
      layout: "storyboard",
      highlights: ["Short intro video", "Strong still", "Interface capture", "Proof image"],
      items: [
        {
          type: "video",
          label: "Opening film",
          meta: "First impression",
          title: "Brand reveal, project intro, or short walkthrough",
          copy: "Keep this short. It only needs to give people a feel for the quality of the work.",
          size: "hero",
        },
        {
          type: "image",
          label: "Detail still",
          meta: "Craft signal",
          title: "Close-up render, material family, or product finish system",
          copy: "Use one clear still that shows the finish, detail, or visual quality you want to be known for.",
          size: "standard",
        },
        {
          type: "video",
          label: "UX capture",
          meta: "Interaction proof",
          title: "Configurator sequence, mobile flow, or UI walkthrough",
          copy: "If interaction is part of the service, this is the place to show it plainly.",
          size: "tall",
        },
        {
          type: "image",
          label: "Comparison frame",
          meta: "Value explanation",
          title: "Before-and-after screen, annotation layer, or proof graphic",
          copy: "A simple comparison or annotated image often explains the value faster than another paragraph.",
          size: "wide",
        },
        {
          type: "image",
          label: "Delivery board",
          meta: "What ships",
          title: "Asset library, campaign stills, or client-ready handoff frame",
          copy: "Finish with something that shows the work is usable after launch, not just nice to look at.",
          size: "standard",
        },
      ],
      note:
        "This section should feel like real evidence of the work, not a promise of what might be added later.",
    },
    playgroundRedirect: {
      eyebrow: "Playground",
      title: "The interactive part now lives in Playground.",
      copy:
        "That is the better place to actually test materials, upload files, and explore product options. The Services page should explain the offer clearly, then hand people off to a dedicated environment when they want to interact.",
      features: [
        {
          title: "Cleaner journey",
          copy: "Visitors can read about the service here, then move into a focused interface when they are ready to try it.",
        },
        {
          title: "More room to explore",
          copy: "Playground can carry uploads, material changes, dual-color testing, and future editor features without making this page feel crowded.",
        },
        {
          title: "Better UX on mobile",
          copy: "The mobile-friendly Playground flow is a better home for interaction than an embedded demo inside a long marketing page.",
        },
      ],
      primaryCta: "Open Playground",
      secondaryCta: "Start a project",
      previewLabel: "Playground preview",
      previewTitle: "A stronger handoff from story to interaction",
      previewCopy:
        "Instead of dropping a mini configurator into the page, we now preview the experience and send people to the full Playground when they want to explore properly.",
      previewChips: ["Asset upload", "Material controls", "Mobile-friendly"],
      previewCards: [
        {
          title: "Bring in real models",
          copy: "Use supported 3D files to review products in a space designed for testing instead of just browsing.",
        },
        {
          title: "Adjust finishes with intent",
          copy: "Swap RAL colors, use custom picking, and test main plus sub color combinations for more realistic presentations.",
        },
        {
          title: "Give the UI room to breathe",
          copy: "Playground is easier to extend, easier to use, and a much better place for interaction than a compressed demo block.",
        },
      ],
    },
    process: {
      eyebrow: "How we work",
      title: "A simple process, even when the product is complex.",
      copy:
        "We keep the workflow clear on purpose. You should always know what we are making, why it matters, and what is happening next.",
      steps: [
        {
          step: "01",
          title: "Discovery",
          copy: "We figure out what the product is, what makes it valuable, and where the current presentation is losing people.",
        },
        {
          step: "02",
          title: "Direction",
          copy: "We shape the narrative, page flow, interaction plan, and visual references before deep production begins.",
        },
        {
          step: "03",
          title: "Build",
          copy: "Design, 3D, frontend, and asset production move together so the final experience feels consistent across every touchpoint.",
        },
        {
          step: "04",
          title: "Release",
          copy: "We polish, test, launch, and hand things over in a way your team can actually keep using and extending.",
        },
      ],
    },
    bottomCta: {
      title: "Got something that needs building or fixing?",
      copy: "Tell us the problem and we'll show you how we'd solve it.",
    },
  },
  // ── WORK PAGE ──
  workPage: {
    eyebrow: "Work",
    headline: "Real projects we've designed, built, and shipped.",
    copy: "A selection of work across software, automation, and visualization: web apps, mobile/POS workflows, CRM systems, AI automations, 3D configurators, product launches, and render packages.",
    projects: [
      {
        name: "Pergola Configurator System",
        type: "Outdoor Products",
        result: "A full configurator experience: size, side options, lighting, accessories, and mounting — all in one guided buying flow.",
        details: "Reduced pre-sales inquiries by 50%. Customers self-configure with confidence before contacting the team.",
      },
      {
        name: "Premium Consumer Electronics",
        type: "Product Launch",
        result: "Interactive feature walkthroughs and comparison views that made a complex product line feel approachable.",
        details: "3× increase in time on page. Measurable lift in demo requests within the first month.",
      },
      {
        name: "Enterprise SaaS Platform",
        type: "Product Website",
        result: "Turned abstract platform value into a concrete, visual story for decision-makers and evaluators.",
        details: "Shortened the sales cycle by giving prospects the clarity they needed before the first call.",
      },
      {
        name: "Furniture Collection Launch",
        type: "E-commerce",
        result: "3D product viewer with finish and environment switching. Customers explore every angle before buying.",
        details: "40% higher add-to-cart rate compared to the previous static product pages.",
      },
      {
        name: "Industrial Equipment Explainer",
        type: "Technical Product",
        result: "Animated component breakdowns that made complex machinery understandable to non-technical buyers.",
        details: "Used across trade shows, sales decks, and the main product site.",
      },
    ],
  },
  // ── PRICING PAGE ──
  pricingPage: {
    eyebrow: "Pricing",
    headline: "Simple engagements. Scoped to your goals.",
    copy: "Pick the way of working that fits. Every project is scoped to your product, timeline, and goals. No rigid templates, no vague hourly guesswork.",
    badge: "Most popular",
    cta: "Start a project",
    tiers: [
      {
        tier: "Project",
        price: "Fixed scope",
        subtitle: "A defined build with a clear start and finish.",
        features: [
          "Discovery and scoping workshop",
          "One product: app, site, or configurator",
          "Design, build, and QA",
          "Clean handoff and documentation",
        ],
      },
      {
        tier: "Retainer",
        price: "Monthly",
        subtitle: "Ongoing build, automation, and iteration.",
        features: [
          "Continuous design and development",
          "CRM automation and integrations",
          "Renders, content, and updates on demand",
          "A dedicated team that knows your product",
        ],
        featured: true,
      },
      {
        tier: "Custom",
        price: "Let's talk",
        subtitle: "Complex platforms, multi-service, and partnerships.",
        features: [
          "Web and mobile app platforms",
          "End-to-end CRM automation",
          "3D configurators and visual production",
          "Long-term roadmap and support",
        ],
      },
    ],
    faq: [
      {
        q: "How do you price a project?",
        a: "Every engagement is scoped to what you actually need: the platform, the complexity, and the timeline. You get a clear fixed quote or a monthly retainer, never a vague hourly estimate.",
      },
      {
        q: "Can we start small and grow?",
        a: "Yes. Most clients start with one project and move into a retainer as the work and the results add up.",
      },
      {
        q: "How long does a typical project take?",
        a: "A focused website or configurator is usually a few weeks. Apps and full CRM automation are scoped together based on complexity.",
      },
      {
        q: "Do you work with our existing tools and designs?",
        a: "Yes. We work with your brand, your stack, and your CRM, whether that's Zoho, GoHighLevel, or HubSpot. If you don't have them yet, we set them up from scratch.",
      },
    ],
  },
  // ── ABOUT PAGE ──
  aboutPage: {
    eyebrow: "About",
    headline: "A small team that does the whole job.",
    copy: "Configuro started because good products keep getting let down by template sites, manual admin, and stock renders. We're a small group of designers, engineers, automation people and 3D artists who would rather own the whole thing than pass it between vendors.",
    principles: [
      {
        title: "Clarity over spectacle",
        copy: "We use design, code, and 3D to make things clearer and easier to use, not to decorate. If it doesn't help the user, it doesn't ship.",
      },
      {
        title: "Built for real teams",
        copy: "Everything we ship, whether it's an app, an automation, a site or a set of assets, is structured for updates, QA, and long-term ownership. No throwaway builds.",
      },
      {
        title: "One team, one process",
        copy: "Strategy, design, engineering, automation, and 3D live under one roof. Fewer handoffs means fewer things lost in translation.",
      },
    ],
    story: {
      title: "How we work",
      copy: "We work with product, marketing, and operations teams selling complex, configurable, or premium products. Our job is to make the product easier to build, sell, and run: better software, less manual work, and an experience that does some of the explaining for you.",
    },
  },
  // ── CONTACT PAGE (multi-step wizard) ──
  contactPage: {
    eyebrow: "Get in touch",
    headline: "Let's build something worth remembering.",
    copy: "Walk through a few quick steps so we can understand your project and respond with a tailored proposal.",
    facts: [
      "Response within 48 hours",
      "Tailored proposal, not a template",
      "No obligations, no pressure",
    ],
    wizard: {
      stepLabel: "Step",
      previous: "Back",
      next: "Continue",
      submit: "Send brief",
      successTitle: "Brief sent!",
      successCopy: "Thanks for the details. We'll get back to you within 48 hours with next steps.",
      steps: [
        { title: "About you", copy: "Tell us who you are and where to reach you." },
        { title: "Your project", copy: "What are you building and what stage is it at?" },
        { title: "Scope & goals", copy: "What do you need, and what should the experience achieve?" },
        { title: "Timeline & budget", copy: "Help us understand your constraints so we can scope accurately." },
      ],
    },
    fields: {
      fullName: { label: "Your name", placeholder: "Alex Morgan" },
      email: { label: "Work email", placeholder: "alex@company.com" },
      company: { label: "Company", placeholder: "Northline Systems" },
      website: { label: "Current website", placeholder: "northline.com" },
      productName: { label: "Product or offer", placeholder: "Modular pergola range" },
      brief: {
        label: "Additional context",
        placeholder: "Anything we should know about your buying cycles, launch timeline, or technical constraints?",
      },
    },
    groups: {
      projectType: {
        label: "What are you planning?",
        description: "Choose the primary engagement type.",
        multi: false,
        options: [
          { value: "web-app", label: "Web App / Platform" },
          { value: "mobile-app", label: "Mobile App (iOS / Android)" },
          { value: "configurator", label: "3D Configurator" },
          { value: "product-site", label: "Product Website" },
          { value: "launch-site", label: "Launch Experience" },
          { value: "crm-automation", label: "CRM & Automation" },
          { value: "interactive-demo", label: "Interactive Demo" },
          { value: "redesign", label: "Site Redesign" },
        ],
      },
      productStage: {
        label: "Where is the project today?",
        description: "Current stage of the product or campaign.",
        multi: false,
        options: [
          { value: "new-launch", label: "New launch" },
          { value: "growth", label: "Growth push" },
          { value: "repositioning", label: "Repositioning" },
          { value: "sales-enable", label: "Sales enablement" },
        ],
      },
      goals: {
        label: "What should the experience drive?",
        description: "Pick all that apply.",
        multi: true,
        options: [
          { value: "clarity", label: "Clarify a complex offer" },
          { value: "show-options", label: "Show options visually" },
          { value: "lead-quality", label: "Improve lead quality" },
          { value: "sales-support", label: "Support sales conversations" },
          { value: "launch-momentum", label: "Strengthen a launch" },
        ],
      },
      deliverables: {
        label: "What do you need us to deliver?",
        description: "Select the workstreams you want us to own.",
        multi: true,
        options: [
          { value: "strategy", label: "Strategy & messaging" },
          { value: "design-build", label: "UI design & front-end" },
          { value: "backend", label: "Backend & APIs" },
          { value: "mobile", label: "Mobile development" },
          { value: "crm", label: "CRM automation" },
          { value: "integrations", label: "Integrations" },
          { value: "threejs", label: "Three.js / WebGL" },
          { value: "models", label: "3D model production" },
          { value: "renders", label: "Renders & motion" },
          { value: "cms", label: "CMS integration" },
        ],
      },
      platforms: {
        label: "Which platforms or tools?",
        description: "Select any that apply. It helps us match the right team.",
        multi: true,
        options: [
          { value: "zoho", label: "Zoho" },
          { value: "gohighlevel", label: "GoHighLevel" },
          { value: "hubspot", label: "HubSpot" },
          { value: "ios", label: "iOS" },
          { value: "android", label: "Android" },
          { value: "web", label: "Web" },
        ],
      },
      timeline: {
        label: "Preferred timeline",
        description: "Choose the pace you're targeting.",
        multi: false,
        options: [
          { value: "2-weeks", label: "Within 2 weeks" },
          { value: "1-month", label: "Within 1 month" },
          { value: "2-3-months", label: "2–3 months" },
          { value: "flexible", label: "Flexible" },
        ],
      },
      budget: {
        label: "Budget range",
        description: "Helps us recommend the right scope.",
        multi: false,
        options: [
          { value: "4900-9900", label: "$4,900 – $9,900" },
          { value: "10000-19900", label: "$10,000 – $19,900" },
          { value: "20000-49900", label: "$20,000 – $49,900" },
          { value: "50000-plus", label: "$50,000+" },
        ],
      },
    },
    stepLayout: [
      { fieldKeys: ["fullName", "email", "company", "website"] },
      { fieldKeys: ["productName"], groupKeys: ["projectType", "productStage"] },
      { groupKeys: ["goals", "deliverables", "platforms"] },
      { fieldKeys: ["brief"], groupKeys: ["timeline", "budget"] },
    ],
  },
  // ── CONFIGURATOR DEMO (kept on Services page) ──
  configuratorDemo: {
    eyebrow: "Live Demo",
    title: "Try it yourself.",
    copy: "Switch between products, change finishes, adjust scale, and orbit freely. This is a real WebGL configurator, the same technology we ship to clients.",
    sidebar: {
      label: "What this proves",
      title: "One interface. Multiple product types.",
      copy: "The same configurator architecture supports furniture, consumer tech, and XR hardware, all fast enough for a premium website.",
      points: [
        "Real GLB models",
        "Finish and scale presets",
        "Scene-aware staging",
        "AR / VR ready",
      ],
    },
    delivery: {
      copy: "Extensible with variant logic, pricing rules, CMS data, analytics, and device-specific AR/VR handoff.",
    },
    shell: {
      label: "Configurator",
      title: "Live 3D viewer with product switching and option logic.",
      copy: "Change the model, test presets, orbit freely, and launch AR or VR on supported devices.",
      stageBadge: "Live preview",
      footerPoints: [
        "Real 3D assets",
        "Orbit and zoom",
        "Finish logic",
        "AR / VR ready",
      ],
      viewer: {
        loading: "Loading model…",
        error: "This model could not be loaded. Please refresh and try again.",
        dragHint: "Drag to orbit · Scroll to zoom",
        xrNote: "AR and VR on supported browsers and devices via WebXR.",
        arLaunch: "Enter AR",
        arExit: "Exit AR",
        arUnsupported: "AR unavailable",
        vrLaunch: "Enter VR",
        vrExit: "Exit VR",
        vrUnsupported: "VR unavailable",
      },
    },
  },
  heroConfiguratorProducts: [
    {
      key: "sofa",
      label: "Lounge Sofa",
      category: "Furniture",
      previewNote: "Real sofa model with finish, footprint, and staging presets.",
      controls: [
        {
          id: "size",
          label: "Footprint",
          type: "pill",
          options: [
            { value: "compact", label: "Compact" },
            { value: "standard", label: "Standard" },
            { value: "expansive", label: "Expansive" },
          ],
        },
        {
          id: "finish",
          label: "Upholstery",
          type: "swatch",
          options: [
            { value: "graphite", label: "Graphite", color: "#6f7983" },
            { value: "sand", label: "Sand", color: "#d8d0c6" },
            { value: "sage", label: "Sage", color: "#7d8977" },
          ],
        },
        {
          id: "feature",
          label: "Focus",
          type: "pill",
          options: [
            { value: "lounge", label: "Lounge view" },
            { value: "detail", label: "Material detail" },
            { value: "styling", label: "Styling angle" },
          ],
        },
        {
          id: "environment",
          label: "Scene",
          type: "pill",
          options: [
            { value: "loft", label: "Loft" },
            { value: "showroom", label: "Showroom" },
            { value: "editorial", label: "Editorial" },
          ],
        },
      ],
    },
    {
      key: "phone",
      label: "iPhone 14 Pro Max",
      category: "Consumer tech",
      previewNote: "Real device model with finish, scale, and feature-focus presets.",
      controls: [
        {
          id: "size",
          label: "Scale",
          type: "pill",
          options: [
            { value: "pocket", label: "Pocket" },
            { value: "standard", label: "Standard" },
            { value: "hero", label: "Hero shot" },
          ],
        },
        {
          id: "finish",
          label: "Finish",
          type: "swatch",
          options: [
            { value: "graphite", label: "Graphite", color: "#5c6470" },
            { value: "silver", label: "Silver", color: "#d4d9e1" },
            { value: "blue", label: "Deep blue", color: "#5d708e" },
          ],
        },
        {
          id: "feature",
          label: "Focus",
          type: "pill",
          options: [
            { value: "camera", label: "Camera system" },
            { value: "display", label: "Display glass" },
            { value: "frame", label: "Titanium frame" },
          ],
        },
        {
          id: "environment",
          label: "Scene",
          type: "pill",
          options: [
            { value: "studio", label: "Studio" },
            { value: "retail", label: "Retail" },
            { value: "night", label: "Night" },
          ],
        },
      ],
    },
    {
      key: "headset",
      label: "VR Headset",
      category: "XR hardware",
      previewNote: "Real headset model with fit, finish, and mode presets.",
      controls: [
        {
          id: "size",
          label: "Fit",
          type: "pill",
          options: [
            { value: "compact", label: "Compact" },
            { value: "standard", label: "Standard" },
            { value: "extended", label: "Extended" },
          ],
        },
        {
          id: "finish",
          label: "Finish",
          type: "swatch",
          options: [
            { value: "carbon", label: "Carbon", color: "#4d5663" },
            { value: "frost", label: "Frost", color: "#d6dde6" },
            { value: "neon", label: "Neon", color: "#6f8ffc" },
          ],
        },
        {
          id: "feature",
          label: "Mode",
          type: "pill",
          options: [
            { value: "gaming", label: "Gaming" },
            { value: "productivity", label: "Productivity" },
            { value: "demo", label: "Demo" },
          ],
        },
        {
          id: "environment",
          label: "Scene",
          type: "pill",
          options: [
            { value: "stage", label: "Stage" },
            { value: "lab", label: "Lab" },
            { value: "immersive", label: "Immersive" },
          ],
        },
      ],
    },
  ],
  footer: {
    copy: "A small team building apps, configurators and product sites, automating CRMs on Zoho, GoHighLevel and HubSpot, and producing high-end 3D and film.",
    cta: "Start a project",
    servicesTitle: "Services",
    services: [
      "Web & Mobile Apps",
      "3D Configurators",
      "Product & Launch Sites",
      "CRM Automation",
      "3D Renders & Film",
    ],
    companyTitle: "Company",
    company: ["About", "Work", "Pricing", "Contact"],
    contactTitle: "Contact",
    contactItems: [
      "hello@configuro.studio",
      "Global delivery, remote-first",
    ],
    copyright: "© 2026 Configuro. All rights reserved.",
  },
};

export default en;
