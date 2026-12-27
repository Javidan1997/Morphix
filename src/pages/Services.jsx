import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Closing, Photo, Process } from "../components/PageParts";
import { Link } from "../components/SiteLink";
import { Quote, Upwork } from "../components/Upwork";
import FeedDemo from "../home/FeedDemo";
import FilmDemo from "../home/FilmDemo";
import PosDemo from "../home/PosDemo";
import Workflow from "../home/Workflow";
import { studioCopy } from "./studioCopy";

const t = studioCopy.en;

// The long descriptions come from servicesPage, so each tab lists the titles.
const TABS = [
  {
    id: "configurators",
    label: "3D configurators & digital twins",
    title: "Let buyers see what they’re ordering.",
    copy: "Buyers change sizes, finishes and options in real time, inside the rules of what you can actually make. Operators get the same clarity from a 3D view of equipment and live data.",
    checksTitle: "What buyers can change",
    checks: [
      "Sizes and proportions",
      "Finishes and materials",
      "Options, with the price updating",
    ],
    action: "Discuss your configurator",
    photo: "terrace",
    more: ["3D Product Configurators"],
    link: ["About our configurators", "/services/3d-product-configurators"],
  },
  {
    id: "shopify",
    label: "Shopify & ecommerce",
    title: "Move stores with a clear plan.",
    copy: "Confident Shopify builds, migrations and store moves. We plan the scope, handle the details and launch a store that’s fast, reliable and easy to run.",
    checksTitle: "What we check",
    checks: [
      "Products & variants",
      "Collections & navigation",
      "Theme & content",
    ],
    quote: [
      "speed and completion was always ahead of schedule.",
      t.move.source,
    ],
    action: "Discuss your store move",
    photo: "store",
    more: ["Commerce-Ready Pages", "Product & Launch Websites"],
    link: ["About Shopify development", "/shopify"],
  },
  {
    id: "quotes",
    label: "AI integration & quotes",
    title: "Stop retyping every quote.",
    copy: "We connect your inbox, store and CRM. ChatGPT pulls the details from each request and drafts a quote. Your team reviews it before anything is sent.",
    checksTitle: "What we automate",
    checks: [
      "Reading customer requests",
      "Flagging missing details",
      "Drafting the quote",
    ],
    action: "Discuss your quotes",
    photo: "desk",
    more: ["Sales & Marketing Automation"],
    demo: <Workflow copy={t.workflow} />,
    link: ["About AI integration", "/services/ai-integration"],
  },
  {
    id: "data",
    label: "CRM & data engineering",
    title: "Keep every system on the same numbers.",
    copy: "Supplier feeds, stores, marketplaces and CRMs that pass data between them, with checks that catch a failed update before a customer does.",
    checksTitle: "What we connect",
    checks: [
      "Supplier feeds and marketplaces",
      "Pipelines and lead routing",
      "Forms, payments and calendars",
    ],
    quote: [
      "Top-tier quality work delivered right on schedule",
      "Supplier feed integration · Upwork client · 5/5",
    ],
    action: "Discuss your data",
    photo: "stockroom",
    more: ["CRM Setup & Migration", "Integrations & Data"],
    demo: <FeedDemo />,
    link: ["About integrations", "/services/shopify-crm-integrations"],
  },
  {
    id: "apps",
    label: "Web & mobile apps",
    title: "Replace the shared spreadsheet.",
    copy: "Customer portals, ordering apps and internal dashboards shaped around how your team already works, with a clean handoff at the end.",
    checksTitle: "What we build",
    checks: [
      "Portals and dashboards",
      "Ordering and point of sale",
      "Sign-in, roles and admin",
    ],
    action: "Discuss your app",
    photo: "pos",
    more: ["Web Applications & Platforms", "iOS & Android Apps"],
    demo: <PosDemo />,
    link: ["Read the case study", "/work/meze-pos"],
  },
  {
    id: "visuals",
    label: "3D animation & visuals",
    title: "Show the product before it exists.",
    copy: "Renders, AR previews and short launch films that show the finish, the scale and the moving parts.",
    checksTitle: "What you receive",
    checks: [
      "Web-ready 3D models",
      "Renders and lifestyle images",
      "Turntables and launch films",
    ],
    action: "Discuss your visuals",
    image: "/pergola-configurators/v2/img/concept-poolside-villa",
    more: [
      "3D Asset Production",
      "Product Renders, Images & Film",
      "Technical Explainers & Demos",
    ],
    demo: <FilmDemo />,
    link: ["About product animation", "/services/3d-product-animation"],
  },
];

function Services({ content }) {
  const { servicesPage } = content;
  const { hash } = useLocation();
  const [active, setActive] = useState("shopify");
  const tabs = useRef({});
  // Links such as /services/#quotes open their own tab.
  useEffect(() => {
    const id = hash.slice(1);
    if (!TABS.some((tab) => tab.id === id)) return;
    setActive(id);
    document.getElementById("services").scrollIntoView({ behavior: "instant" });
  }, [hash]);
  const move = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const at = TABS.findIndex((tab) => tab.id === active);
    const next = TABS[(at + step + TABS.length) % TABS.length].id;
    setActive(next);
    tabs.current[next].focus();
  };
  return (
    <main>
      <section className="as-band">
        <img
          src="/studio/astra/hinge-1942.avif"
          alt=""
          width="1942"
          height="809"
        />
        <div>
          <h1>Find the right build for your business.</h1>
          <p>
            Product configurators, commerce, automation and custom software for
            growth-minded brands.
          </p>
        </div>
      </section>
      <section className="as-services" id="services">
        <div
          role="tablist"
          aria-label="Services"
          aria-orientation="vertical"
          onKeyDown={move}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              ref={(node) => {
                tabs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              id={"tab-" + tab.id}
              aria-controls={"panel-" + tab.id}
              aria-selected={active === tab.id}
              tabIndex={active === tab.id ? 0 : -1}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {TABS.map((tab) => (
          <div
            key={tab.id}
            className="as-panel"
            role="tabpanel"
            id={"panel-" + tab.id}
            aria-labelledby={"tab-" + tab.id}
            hidden={active !== tab.id}
          >
            <div className="as-panel-copy">
              <h2>{tab.title}</h2>
              <p>{tab.copy}</p>
              <h3>{tab.checksTitle}</h3>
              <ul className="as-ticks">
                {tab.checks.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
              {tab.quote && <Quote source={tab.quote[1]}>{tab.quote[0]}</Quote>}
              <Link className="cs-primary" to={`/contact?topic=${tab.id}`}>
                {tab.action}
              </Link>
              <div className="cs-buttons">
                <Upwork />
                {tab.link && (
                  <Link className="cs-line" to={tab.link[1]}>
                    {tab.link[0]}
                  </Link>
                )}
              </div>
            </div>
            <div className="as-panel-photo">
              {tab.photo ? (
                <Photo
                  name={tab.photo}
                  sizes="(min-width: 860px) 45vw, 100vw"
                />
              ) : (
                <img src={tab.image + "-960.avif"} alt="" loading="lazy" />
              )}
            </div>
            {/* Mounted only when open, so hidden demos do no work. */}
            {tab.demo && active === tab.id && (
              <div className="as-panel-demo">{tab.demo}</div>
            )}
            <div className="as-panel-more">
              {servicesPage.services
                .filter((s) => tab.more.includes(s.title))
                .map((s) => (
                  <article key={s.title}>
                    <h3>{s.title}</h3>
                    <p>{s.copy}</p>
                    <small>{s.tags.slice(1).join(" · ")}</small>
                  </article>
                ))}
            </div>
          </div>
        ))}
      </section>
      <section className="pg-band">
        <div className="cs-flow-head">
          <h2>{servicesPage.story.title}</h2>
          <p>{servicesPage.story.copy}</p>
        </div>
        <div className="pg-cols">
          {servicesPage.story.points.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
            </div>
          ))}
        </div>
      </section>
      <Process />
      <Closing />
    </main>
  );
}

export default Services;
