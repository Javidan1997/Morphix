import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TEMPLATES_PATH, galleryTemplates, templateFilters } from "../data/templateGallery";

const COPY = {
  en: {
    eyebrow: "Configuro templates",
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
    empty: "No templates in this category yet.",
    note: "All demos use fictional brands or facilities. TWINCORE simulates its readings in the browser. The Shopify demos use sample content and a demo cart.",
    studioTitle: "Want to sketch your own layout first?",
    studioCopy: "Template Studio lets you stack sections, swap palettes and send the result to us.",
    studioCta: "Open Template Studio",
    ctaTitle: "Need one of these on your store?",
    ctaCopy: "We build custom Shopify sections, configurators and B2B flows on your existing theme.",
  },
  az: {
    eyebrow: "Configuro şablonları",
    title: "İnteraktiv demolar və Shopify konsept mağazaları.",
    subtitle:
      "MOTOR 01 avtomobil konfiquratorunu, TWINCORE sənaye simulyasiyasını və səkkiz orijinal Shopify Online Store 2.0 konsept mağazasını kəşf edin.",
    points: [
      ["OS 2.0 bölmələri", "Tam schema ilə xüsusi bölmələr və bloklar, tema redaktorunda redaktə olunur."],
      ["Bir kod bazası", "İctimai demo Shopify temasının eyni CSS və JavaScript fayllarını işlədir."],
      ["Ödənişli tətbiq yoxdur", "Selling plan-lar, metafield-lər, müştəri teqləri və Ajax Cart API. jQuery yoxdur."],
    ],
    filterLabel: "Şablonları filtrlə",
    open: "Demonu aç",
    hook: "Mühəndislik",
    empty: "Bu kateqoriyada hələ şablon yoxdur.",
    note: "Demolar uydurma brendlər və obyektlər əsasında hazırlanıb. TWINCORE ölçmələri brauzerdə simulyasiya edir. Shopify demoları nümunə məzmun və demo səbətdən istifadə edir.",
    studioTitle: "Əvvəlcə öz layout-unuzu qurmaq istəyirsiniz?",
    studioCopy: "Şablon Studiyasında bölmələri yığın, palitranı dəyişin və nəticəni bizə göndərin.",
    studioCta: "Şablon Studiyasını aç",
    ctaTitle: "Bunlardan biri mağazanızda lazımdır?",
    ctaCopy: "Mövcud temanızda xüsusi Shopify bölmələri, konfiquratorlar və B2B axınları qururuq.",
  },
};

function TemplateGallery({ content, language }) {
  const t = COPY[language] || COPY.en;
  const [filter, setFilter] = useState("all");
  const visible = useMemo(
    () => (filter === "all" ? galleryTemplates : galleryTemplates.filter((item) => item.filters.includes(filter))),
    [filter],
  );

  return (
    <main className="page-templates">
      <section className="page-header section-block">
        <div className="container">
          <div className="eyebrow reveal">{t.eyebrow}</div>
          <h1 className="page-title reveal">{t.title}</h1>
          <p className="page-subtitle reveal">{t.subtitle}</p>
          <ul className="tpl-points reveal">
            {t.points.map(([title, copy]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{copy}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-block tpl-gallery">
        <div className="container">
          <div className="work-filter reveal" role="group" aria-label={t.filterLabel}>
            {templateFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                className={`work-filter-pill${filter === f.id ? " is-active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="tpl-count" aria-live="polite">
            {visible.length} / {galleryTemplates.length}
          </p>

          {visible.length ? (
            <ul className="tpl-grid">
              {visible.map((item, i) => (
                <li className="tpl-card reveal" key={item.slug} style={{ "--tpl-accent": item.accent, transitionDelay: `${(i % 2) * 0.08}s` }}>
                  {/* Demos are standalone HTML pages, so these are full page loads. */}
                  <a className="tpl-card-cover" href={item.path || `${TEMPLATES_PATH}/${item.slug}`} tabIndex={-1} aria-hidden="true">
                    <img
                      src={`${TEMPLATES_PATH}/covers/${item.slug}-800.webp`}
                      srcSet={`${TEMPLATES_PATH}/covers/${item.slug}-800.webp 800w, ${TEMPLATES_PATH}/covers/${item.slug}-1200.webp 1200w`}
                      sizes="(min-width: 960px) 540px, 100vw"
                      width="1200"
                      height="750"
                      alt=""
                      loading={i < 2 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </a>
                  <div className="tpl-card-body">
                    <p className="tpl-card-sector">{item.sector}</p>
                    <h2 className="tpl-card-title">{item.name}</h2>
                    <p className="tpl-card-copy">{item.oneLiner}</p>
                    <p className="tpl-card-tags">{item.tags.join(" · ")}</p>
                    <p className="tpl-card-hook">
                      <span>{t.hook}</span> {item.hook}
                    </p>
                    <a className="primary-button tpl-card-cta" href={item.path || `${TEMPLATES_PATH}/${item.slug}`}>
                      {t.open}
                      <span className="visually-hidden">: {item.name}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tpl-empty">{t.empty}</p>
          )}

          <p className="tpl-note">{t.note}</p>

          <div className="tpl-studio reveal">
            <div>
              <h2>{t.studioTitle}</h2>
              <p>{t.studioCopy}</p>
            </div>
            <Link className="secondary-button" to="/templates">
              {t.studioCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="section-block cta-section">
        <div className="container cta-container reveal">
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaCopy}</p>
          <Link className="primary-button" to="/contact">
            {content.nav.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default TemplateGallery;
