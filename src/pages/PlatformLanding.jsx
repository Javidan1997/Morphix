import { useMemo, useRef, useState } from "react";
import { Link } from "../components/SiteLink";
import {
  Accordion,
  Arrow,
  FaqData,
  PageHead,
  TypeCover,
} from "../components/PageParts";
import { UpworkHire, UpworkReviews } from "../components/Upwork";
import { platformOrder, platformPages } from "../data/platformPages";
import { projects } from "../data/projects";
import { studioCopy } from "./studioCopy";
import { sendLead } from "./studioLead";

const projectSlugs = ["pergolade", "glass-group-operations", "signal-lead-orchestrator"];

function PlatformLanding({ platform }) {
  const config = platformPages[platform];
  const [form, setForm] = useState({ name: "", email: "", budget: "", brief: "" });
  const [state, setState] = useState("idle");
  const pending = useRef(null);
  const selectedProjects = useMemo(
    () => projectSlugs.map((slug) => projects.find((project) => project.slug === slug)).filter(Boolean),
    [],
  );

  const update = (key, value) => {
    setState("idle");
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const key = JSON.stringify(form);
      if (pending.current?.key !== key)
        pending.current = { key, id: crypto.randomUUID() };
      await sendLead({
        id: pending.current.id,
        source: `${config.slug}-landing-page`,
        fullName: form.name.trim(),
        email: form.email.trim(),
        budget: form.budget,
        brief: `[${config.platform} landing page] ${form.brief}`,
        language: "en",
      });
      pending.current = null;
      setState("sent");
    } catch (error) {
      console.warn("Landing page submission unconfirmed", error.name);
      setState("retry");
    }
  };

  return (
    <main>
      <PageHead title={config.headline} lead={config.lede}>
        <div className="cs-buttons">
          <a className="cs-primary" href="#project-brief">
            {config.primaryCta}
            <Arrow />
          </a>
          <a className="cs-line" href="#relevant-work">
            {config.secondaryCta}
          </a>
        </div>
      </PageHead>
      <ul className="pg-proof">
        {config.proof.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {platform === "upwork" && (
        <>
          <UpworkReviews />
          <UpworkHire briefHref="#project-brief" />
        </>
      )}

      <section className="pg-block">
        <div className="pg-intro">
          <h2>{config.processTitle}</h2>
          <p>{config.processIntro}</p>
        </div>
        <div className="pg-steps">
          {config.process.map((step) => (
            <div key={step.title}>
              <span>{step.mark}</span>
              <h3>{step.title}</h3>
              <p>{step.output}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pg-band">
        <div className="cs-flow-head">
          <h2>{config.fitTitle}</h2>
          <p>{config.fitCopy}</p>
        </div>
        <div className="pg-cols">
          {config.fit.map(([title, copy]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pg-split">
        <div>
          <h2>{config.servicesTitle}</h2>
          <Link className="cs-line" to="/services">
            Explore all services
            <Arrow />
          </Link>
        </div>
        <div className="pg-list">
          {config.services.map(([title, copy]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {config.migration && (
        <section className="pg-split">
          <div>
            <h2>Migrate with confidence</h2>
            <p>Move the business, preserve the signals, validate the new store.</p>
          </div>
          <ol className="pg-flow">
            {config.migration.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="pg-block" id="relevant-work">
        <div className="cs-heading">
          <h2>Relevant work</h2>
          <Link className="cs-line" to="/work">
            All projects
            <Arrow />
          </Link>
        </div>
        <div className="cs-grid">
          {selectedProjects.map((project) => (
            <Link to="/work" key={project.slug}>
              <div>
                {project.images ? (
                  <img src={project.images[0].src} alt="" loading="lazy" />
                ) : (
                  <TypeCover project={project} />
                )}
              </div>
              <strong>
                {project.name}
                <Arrow />
              </strong>
              <small>{project.outcome || project.summary}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="cs-services">
        <div>
          <h2>Questions before we start</h2>
        </div>
        <div>
          <Accordion items={config.faqs} />
          <FaqData items={config.faqs} />
        </div>
      </section>

      <section className="cs-brief" id="project-brief">
        <div>
          <h2>{config.briefTitle}</h2>
          <p>{config.briefCopy}</p>
        </div>
        {state === "sent" ? (
          <div role="status">
            <h3>Brief received.</h3>
            <p>We’ll review it and reply with the most useful next step.</p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <label>
              Name
              <input
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </label>
            <label>
              Budget range
              <select
                required
                value={form.budget}
                onChange={(e) => update("budget", e.target.value)}
              >
                <option value="">Select range</option>
                <option>$2k–$5k</option>
                <option>$5k–$15k</option>
                <option>$15k–$40k</option>
                <option>$40k+</option>
              </select>
            </label>
            <label>
              Project brief
              <textarea
                required
                rows="4"
                value={form.brief}
                onChange={(e) => update("brief", e.target.value)}
                placeholder="Goal, current state, key deliverables, timeline and relevant links"
              />
            </label>
            {state === "retry" && <div role="alert">{studioCopy.en.retry}</div>}
            <button
              className="cs-primary"
              type="submit"
              disabled={state === "busy"}
            >
              {state === "busy" ? studioCopy.en.busy : "Get a scoped reply"}
              <Arrow />
            </button>
          </form>
        )}
      </section>

      <section className="pg-block pg-related">
        <p>
          Found us somewhere else?{" "}
          {platformOrder
            .filter((slug) => slug !== config.slug)
            .map((slug) => (
              <Link className="cs-line" to={`/${slug}`} key={slug}>
                {platformPages[slug].platform}
              </Link>
            ))}
        </p>
        <small>{config.disclaimer}</small>
      </section>
    </main>
  );
}

export default PlatformLanding;
