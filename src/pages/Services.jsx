import { Closing, PageHead } from "../components/PageParts";

const GROUPS = [
  ["Build", "Apps, stores and configurators your customers and team use every day."],
  ["Automate", "CRM, follow-up and data that move without anyone copying and pasting."],
  ["Visualize", "Models, renders and film that explain the product before a call."],
];

function Services({ content }) {
  const { servicesPage } = content;
  const { story, process, bottomCta, services } = servicesPage;
  return (
    <main>
      <PageHead title={servicesPage.headline} lead={servicesPage.copy} />
      {GROUPS.map(([group, copy]) => (
        <section className="pg-split" key={group}>
          <div>
            <h2>{group}</h2>
            <p>{copy}</p>
          </div>
          <div className="pg-list">
            {services
              .filter((s) => s.tags[0] === group)
              .map((s) => (
                <article key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.copy}</p>
                  <small>{s.tags.slice(1).join(" · ")}</small>
                </article>
              ))}
          </div>
        </section>
      ))}
      <section className="pg-band">
        <div className="cs-flow-head">
          <h2>{story.title}</h2>
          <p>{story.copy}</p>
        </div>
        <div className="pg-cols">
          {story.points.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="cs-process">
        <img
          src="/studio/drawing.webp"
          alt=""
          width="1152"
          height="768"
          loading="lazy"
        />
        <div>
          <h2>{process.eyebrow}</h2>
          {process.steps.map((s) => (
            <div key={s.step}>
              <h3>
                <span>{s.step}</span>
                {s.title}
              </h3>
              <p>{s.copy}</p>
            </div>
          ))}
        </div>
      </section>
      <Closing title={bottomCta.title} copy={bottomCta.copy} />
    </main>
  );
}

export default Services;
