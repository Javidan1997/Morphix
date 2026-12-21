import { useMemo, useState } from "react";
import { Arrow, Closing, Filters, PageHead } from "../components/PageParts";
import { TEMPLATES_PATH, galleryTemplates, templateFilters } from "../data/templateGallery";

const t = {
  title: "Interactive demos and Shopify concept stores.",
  subtitle:
      "Explore the MOTOR 01 automotive configurator, TWINCORE’s industrial digital twin, and eight original Shopify Online Store 2.0 concept stores.",
  points: [
      ["OS 2.0 sections", "Custom sections and blocks with full schema, editable in the theme editor."],
      ["One codebase", "The public demo runs the exact CSS and JavaScript the Shopify theme ships."],
      ["No paid apps", "Native selling plans, metafields, customer tags and the Ajax Cart API. No jQuery."],
  ],
  filterLabel: "Filter templates",
  open: "Open demo",
  hook: "Engineering",
  note: "All demos use fictional brands or facilities. TWINCORE simulates its readings in the browser. The Shopify demos use sample content and a demo cart.",
  ctaTitle: "Need one of these on your store?",
  ctaCopy: "We build custom Shopify sections, configurators and B2B flows on your existing theme.",
};

function TemplateGallery() {
  const [filter, setFilter] = useState("all");
  const visible = useMemo(
    () => (filter === "all" ? galleryTemplates : galleryTemplates.filter((item) => item.filters.includes(filter))),
    [filter],
  );

  return (
    <main>
      <PageHead title={t.title} lead={t.subtitle} />
      <section className="pg-block">
        <Filters label={t.filterLabel} options={templateFilters} value={filter} onChange={setFilter} />
        <p className="visually-hidden" aria-live="polite">
          {visible.length} of {galleryTemplates.length} shown
        </p>
        <div className="pg-projects">
          {visible.map((item, i) => (
            // Demos are standalone HTML pages, so these are full page loads.
            <a className="pg-project" key={item.slug} href={item.path || `${TEMPLATES_PATH}/${item.slug}`}>
              <div className="pg-cover">
                <img
                  src={`${TEMPLATES_PATH}/covers/${item.slug}-800.webp`}
                  srcSet={`${TEMPLATES_PATH}/covers/${item.slug}-800.webp 800w, ${TEMPLATES_PATH}/covers/${item.slug}-1200.webp 1200w`}
                  sizes="(min-width: 760px) 46vw, 92vw"
                  width="1200"
                  height="750"
                  alt=""
                  loading={i < 2 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
              <small>
                <span>{item.sector}</span>
              </small>
              <h2>{item.name}</h2>
              <p>{item.oneLiner}</p>
              <p>
                <strong>{t.hook}</strong> {item.hook}
              </p>
              <span className="cs-line">
                {t.open}
                <Arrow />
              </span>
            </a>
          ))}
        </div>
        <p className="pg-note">{t.note}</p>
      </section>
      <section className="pg-band">
        <h2>What’s inside each store</h2>
        <div className="pg-cols">
          {t.points.map(([title, copy]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <Closing title={t.ctaTitle} copy={t.ctaCopy} />
    </main>
  );
}

export default TemplateGallery;
