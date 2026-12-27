// Reviews, facts and listings from Javidan's Upwork profile, read on
// December 27, 2026. Reviews are word for word, including typos. When a price
// or a review changes on Upwork, change it here too.
export const upworkProfile =
  "https://www.upwork.com/freelancers/~01b44b432ab6741528";

export const upworkFacts = [
  ["5.0", "average from 3 reviews"],
  ["100%", "Job Success score"],
  ["5", "Upwork contracts"],
];

export const upworkReviews = [
  {
    quote:
      "Possibly the best experience i've had working with an upworker, super responsive, work was all perfected and accurate, speed and completion was always ahead of schedule. Thank you Javidan very much.",
    job: "Duplicate Full Shopify store to another new store",
    date: "December 2026",
    score: 5,
  },
  {
    quote:
      "Exceptional professional with flawless communication and deliverables that exceeded all expectations. Top-tier quality work delivered right on schedule, highly recommended and will definitely hire again!",
    job: "Connect Existing Supplier Feed to Shopify & Makro Marketplace",
    date: "September 2026",
    score: 5,
  },
  {
    quote: "Javidan is one of the best freelancer here",
    job: "Connect Existing Shopify Feed to Makro Marketplace ( Rebranding)",
    date: "November 2026",
    score: 5,
    note: "Same client, second contract",
  },
];

const listing = (slug) => `https://www.upwork.com/services/${slug}`;

// Each package: [name, price in USD, days, what is included]
export const upworkOffers = [
  {
    id: "configurator",
    label: "3D configurator",
    title: "A 3D product configurator for Shopify",
    url: listing(
      "product/development-it-an-interactive-3d-product-configurator-with-three-js-2101343531264141043",
    ),
    packages: [
      [
        "3D Configurator MVP",
        350,
        4,
        "One product with rotate, zoom, colors or materials and basic options.",
      ],
      [
        "Full 3D Configurator",
        900,
        7,
        "Interactive 3D configurator with options, mobile support and JSON or API output.",
      ],
      [
        "3D Configurator + Integration",
        1800,
        14,
        "Advanced configurator with pricing, Shopify or API integration and optimization.",
      ],
    ],
  },
  {
    id: "pricing",
    label: "Cart price fix",
    title: "Correct cart and checkout prices for custom options",
    url: listing(
      "product/development-it-your-product-customizer-pricing-fixed-in-the-shopify-cart-and-checkout-2102353831037166400",
    ),
    packages: [
      [
        "Diagnose & quick fix",
        40,
        1,
        "Find why the cart price is wrong on one product and fix one small issue.",
      ],
      [
        "Full pricing fix",
        90,
        2,
        "Full fix for one customizer, with options and the correct price passed to checkout.",
      ],
      [
        "Multi-product fix",
        180,
        4,
        "Up to 5 products, non-Plus pricing setup, clean order details and test orders.",
      ],
    ],
  },
  {
    id: "theme",
    label: "Shopify theme fix",
    title: "Theme fixes for mobile layouts, product pages and cart bugs",
    url: listing(
      "product/development-it-fast-shopify-fixes-and-custom-theme-development-2101383898558654195",
    ),
    packages: [
      [
        "Quick Shopify Fix",
        20,
        1,
        "One small Shopify bug, layout issue or simple theme edit.",
      ],
      [
        "Shopify Theme Upgrade",
        55,
        2,
        "Up to 3 fixes, or one custom Shopify section with responsive styling.",
      ],
      [
        "Advanced Store Upgrade",
        120,
        3,
        "Up to 5 fixes, a custom section and product page improvements.",
      ],
    ],
  },
  {
    id: "consultation",
    label: "Data consultation",
    title: "A call about one SQL or data pipeline problem",
    url: listing("consultation/development-it-javidan-2102350236967052161"),
    packages: [
      [
        "Consultation",
        45,
        2,
        "Review one slow query, failed job or broken data load on a call, then get a written summary with next steps.",
      ],
    ],
  },
];
