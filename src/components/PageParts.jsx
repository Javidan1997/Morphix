import { useId, useState } from "react";
import { studioCopy } from "../pages/studioCopy";
import { LiveTitle } from "./LiveTitle";
import { Link } from "./SiteLink";
import { Upwork } from "./Upwork";

const t = studioCopy.en;

export function Arrow() {
  return (
    <svg
      className="cs-arrow"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M3 17 16 4M4 4H16V16" />
    </svg>
  );
}

/** Slats that close over the end of one section to bring in the next. */
export function Louvers() {
  return (
    <div className="cs-louvers" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} style={{ "--i": i }} />
      ))}
    </div>
  );
}

export function PageHead({ title, lead, children }) {
  return (
    <section className="pg-head">
      <h1>{title}</h1>
      <div>
        <p>{lead}</p>
        {children}
      </div>
    </section>
  );
}

export function Closing({ title = t.closing, copy, topic, action = t.brief }) {
  return (
    <section className="pg-closing">
      <Louvers />
      <div>
        <LiveTitle>{title}</LiveTitle>
        {copy && <p>{copy}</p>}
      </div>
      <div className="cs-buttons">
        <Link
          className="cs-primary"
          to={"/contact" + (topic ? `?topic=${topic}` : "")}
        >
          {action}
        </Link>
        <Upwork />
      </div>
    </section>
  );
}

/** Marks up questions that are shown on the page, for search engines. */
export function FaqData({ items }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** Pictures that link to case studies and example projects. */
export function WorkLinks({ items }) {
  return (
    <div>
      {items.map((c) => (
        <Link to={`/work/${c.slug}`} key={c.slug} data-cursor="View project">
          <Photo name={c.photo} sizes="(min-width: 860px) 45vw, 100vw" />
          <strong>{c.name}</strong>
          <span>{c.example ? `Example project · ${c.kind}` : c.kind}</span>
        </Link>
      ))}
    </div>
  );
}

export function Filters({ label, options, value, onChange }) {
  return (
    <div className="pg-filters" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Rows that open one at a time. Used for services and questions. */
export function Accordion({ items, initial = 0 }) {
  const [active, setActive] = useState(initial);
  const id = useId();
  return items.map(([label, body], i) => (
    <div className="cs-row" key={label}>
      <h3>
        <button
          aria-expanded={active === i}
          aria-controls={id + i}
          onClick={() => setActive(active === i ? -1 : i)}
        >
          {label}
          <span className="cs-plus" aria-hidden="true" />
        </button>
      </h3>
      <p hidden={active !== i} id={id + i}>
        {body}
      </p>
    </div>
  ));
}

export function Tiers({ pricing }) {
  return (
    <div className="pg-tiers">
      {pricing.tiers.map((tier) => (
        <article key={tier.tier} data-featured={tier.featured || undefined}>
          <h3>{tier.tier}</h3>
          {tier.featured && <small>{pricing.badge}</small>}
          <strong>{tier.price}</strong>
          <p>{tier.subtitle}</p>
          <ul>
            {tier.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <Link className="cs-line" to="/contact">
            {pricing.cta}
            <Arrow />
          </Link>
        </article>
      ))}
    </div>
  );
}

/** Cover for software projects, which have no product photography. */
export function TypeCover({ project }) {
  return (
    <div className="pg-type" data-kind={project.category} aria-hidden="true">
      <span>
        {project.category === "automation" ? "Automation" : "Software"}
      </span>
      <strong>{project.scope.slice(0, 3).join("\n")}</strong>
      <small>{project.stack?.slice(0, 4).join(" / ")}</small>
    </div>
  );
}

export const formatDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export function ArticleCard({ article, large }) {
  return (
    <Link
      className={"pg-article" + (large ? " pg-article-lead" : "")}
      to={`/insights/${article.slug}`}
      data-cursor="Read"
    >
      <div>
        <img src={article.cover} alt="" loading="lazy" />
      </div>
      <div>
        <small>
          {formatDate(article.date)} · {article.readingMinutes} min read
        </small>
        <h3>{article.title}</h3>
        <p>{article.description}</p>
      </div>
    </Link>
  );
}

const ICONS = {
  Scope: "M14 6h16l8 8v28H14zM30 6v8h8M20 22h12M20 28h12M20 34h8",
  Prototype:
    "M24 5l17 9.500v19L24 43 7 33.500v-19zM7 14.500L24 24l17-9.500M24 24v19",
  "Build & test": "M6 9h36v27H6zM6 17h36M11 13h.1M15 13h.1M17 26l5 5 9-9",
  Launch: "M24 30V6M15 15l9-9 9 9M8 28v13h32V28",
};

/** Four steps joined by a line that draws itself as the section scrolls in. */
export function Process() {
  return (
    <section className="as-process">
      <h2>{t.process}</h2>
      <ol>
        {t.steps.map(([title, body]) => (
          <li key={title}>
            <svg
              viewBox="0 0 48 48"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path pathLength="1" d={ICONS[title]} />
            </svg>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The largest file of a picture, for share images. */
export function photoFile(name) {
  const [widths, , file = "/studio/astra/" + name] = PHOTOS[name];
  return `${file}-${widths.at(-1)}.avif`;
}

/** Pictures exported from the design at the listed widths. */
export function Photo({ name, sizes = "100vw", ...props }) {
  const [widths, ratio, file = "/studio/astra/" + name] = PHOTOS[name];
  const url = (w) => `${file}-${w}.avif`;
  const largest = widths.at(-1);
  return (
    <img
      src={url(largest)}
      srcSet={
        widths.length > 1
          ? widths.map((w) => `${url(w)} ${w}w`).join()
          : undefined
      }
      sizes={widths.length > 1 ? sizes : undefined}
      width={largest}
      height={Math.round(largest / ratio)}
      alt=""
      loading="lazy"
      {...props}
    />
  );
}
const RENDERS = "/pergola-configurators/v2/img/concept-";
const PHOTOS = {
  stockroom: [[800, 1672], 1.777],
  pos: [[800, 1672], 1.777],
  rack: [[923], 1.637],
  desk: [[814], 1.18],
  terrace: [[712], 1.724],
  store: [[729], 1.25],
  cutaway: [[1000, 1508], 2.26],
  sketch: [[637], 1.6],
  villa: [[640, 960, 1536], 1.5, `${RENDERS}poolside-villa`],
  exploded: [[640, 960, 1536], 1.5, `${RENDERS}exploded-components`],
  rooftop: [[640, 960, 1536], 1.5, `${RENDERS}hospitality-rooftop`],
  screen: [[640, 960], 1.5, `${RENDERS}glass-screen-detail`],
  evening: [[640, 960], 1.5, `${RENDERS}garden-terrace-evening`],
  "strip-hinge": [[598], 5.07],
  "strip-louvre": [[598], 5.07],
  "strip-quote": [[598], 5.25],
  "strip-shelf": [[598], 5.03],
};
