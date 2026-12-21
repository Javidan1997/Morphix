import { useId, useState } from "react";
import { Link } from "react-router-dom";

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

/** Sets the closing phrase of a headline in italics, as on the homepage. */
export function Accent({ children }) {
  const text = String(children);
  const cut = Math.max(
    text.slice(0, -1).lastIndexOf(". ") + 1,
    text.lastIndexOf(", ") + 1,
  );
  if (cut < 1) return text;
  return (
    <>
      {text.slice(0, cut)} <em>{text.slice(cut + 1)}</em>
    </>
  );
}

export function PageHead({ title, lead, children }) {
  return (
    <section className="pg-head">
      <h1>
        <Accent>{title}</Accent>
      </h1>
      <div>
        <p>{lead}</p>
        {children}
      </div>
    </section>
  );
}

export function Closing({
  title,
  copy,
  to = "/contact",
  label = "Start a project",
}) {
  return (
    <section className="pg-closing">
      <h2>
        <Accent>{title}</Accent>
      </h2>
      <div>
        <p>{copy}</p>
        <Link className="cs-primary" to={to}>
          {label}
          <Arrow />
        </Link>
      </div>
    </section>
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
          <span aria-hidden="true">{active === i ? "−" : "+"}</span>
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
      <span>{project.category === "automation" ? "Automation" : "Software"}</span>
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
