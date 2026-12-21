import { Link } from "react-router-dom";

const FALLBACK_SERVICES_INTRO = {
  eyebrow: "Where we help most",
  title: "Support that matches the way people actually buy.",
  copy:
    "Some teams need a launch site. Others need stronger assets, clearer product explanations, or an interactive layer that helps sales conversations move faster.",
};

const FALLBACK_SERVICES_STORY = {
  panelLabel: "Built for real launches",
  title: "We help when the product is ready, but the digital story is not.",
  copy:
    "Most clients come to us with a strong product, scattered assets, and a deadline. We bring the message, visuals, and frontend together so the final experience feels deliberate from day one.",
  points: [
    {
      title: "One team, one thread",
      copy: "Strategy, copy, 3D, motion, and build move together instead of across disconnected vendors.",
    },
    {
      title: "Designed around buyer questions",
      copy: "We focus on what people need to understand before they trust the product or book the call.",
    },
    {
      title: "Launch-ready, not concept-only",
      copy: "Layouts, assets, and interactions are planned together so nothing feels bolted on at the end.",
    },
  ],
  note:
    "We are especially useful when the product has multiple options, technical detail, or a premium price that needs stronger explanation.",
};

const FALLBACK_BOTTOM_CTA = {
  title: "Have a product that needs a clearer story?",
  copy: "Let's turn it into something people can understand, trust, and remember.",
};

function Services({ content }) {
  const { servicesPage, nav } = content;
  const servicesIntro = servicesPage.servicesIntro ?? FALLBACK_SERVICES_INTRO;
  const servicesStory = servicesPage.story ?? FALLBACK_SERVICES_STORY;
  const bottomCta = servicesPage.bottomCta ?? FALLBACK_BOTTOM_CTA;

  return (
    <main className="page-services">
      <section className="page-header section-block">
        <div className="container">
          <div className="services-header-grid">
            <div className="services-header-copy">
              <div className="eyebrow reveal">{servicesPage.eyebrow}</div>
              <h1 className="page-title reveal">{servicesPage.headline}</h1>
              <p className="page-subtitle reveal">{servicesPage.copy}</p>
            </div>

            <aside className="glass-card services-header-panel reveal">
              <span className="metric-label">{servicesStory.panelLabel}</span>
              <h2>{servicesStory.title}</h2>
              <p>{servicesStory.copy}</p>

              <div className="services-header-points">
                {servicesStory.points.map((point) => (
                  <div className="services-header-point" key={point.title}>
                    <strong>{point.title}</strong>
                    <span>{point.copy}</span>
                  </div>
                ))}
              </div>

              <p className="services-header-note">{servicesStory.note}</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head reveal">
            <div className="eyebrow">{servicesIntro.eyebrow}</div>
            <h2>{servicesIntro.title}</h2>
            <p>{servicesIntro.copy}</p>
          </div>

          <div className="service-grid">
            {servicesPage.services.map((service, index) => (
              <article className="glass-card service-card reveal" key={service.title} style={{ transitionDelay: `${index * 0.06}s` }}>
                <span className="service-index">0{index + 1}</span>
                <h3>{service.title}</h3>
                <p>{service.copy}</p>
                <div className="tag-row">
                  {service.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block process-section">
        <div className="container">
          <div className="section-head centered reveal">
            <div className="eyebrow">{servicesPage.process.eyebrow}</div>
            <h2>{servicesPage.process.title}</h2>
            <p>{servicesPage.process.copy}</p>
          </div>
          <div className="process-grid">
            {servicesPage.process.steps.map((step, index) => (
              <article className="glass-card process-card reveal" key={step.step} style={{ transitionDelay: `${index * 0.08}s` }}>
                <span className="process-step">{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block cta-section">
        <div className="container cta-container reveal">
          <h2>{bottomCta.title}</h2>
          <p>{bottomCta.copy}</p>
          <Link className="primary-button" to="/contact">
            {nav.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Services;
