import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "@fontsource-variable/geist";
import { studioCopy } from "./studioCopy";
import { inbox, sendLead } from "./studioLead";
import "./studio.css";

const upwork = "https://www.upwork.com/freelancers/javidan";
const projects = [
  [
    "MOTOR 01",
    "/templates/motor-01/",
    "/shopify-templates/covers/motor-01-800.webp",
  ],
  [
    "MAISON 08",
    "/shopify-templates/maison-08",
    "/shopify-templates/covers/maison-08-800.webp",
  ],
  ["TWINCORE", "/twincore/", "/shopify-templates/covers/twincore-800.webp"],
];
const footerRoutes = [
  "/pricing",
  "/shopify-templates",
  "/insights",
  "/about",
  "/contact",
  "/playground",
];

function Arrow() {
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
function Brief({ t, language, service, onService }) {
  const [state, setState] = useState("idle");
  const pending = useRef(null);
  const busy = state === "busy";
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (k) => String(form.get(k) || "").trim();
    const serviceIndex = Number(value("service"));
    const lead = {
      fullName: value("fullName"),
      email: value("email"),
      brief: value("brief"),
      projectType:
        studioCopy.en.services[serviceIndex]?.[0] || studioCopy.en.other,
      language,
    };
    if (
      value("companyFax") ||
      !lead.fullName ||
      lead.brief.length < 10 ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(lead.email) ||
      /[\r\n]/.test(lead.fullName)
    ) {
      setState("invalid");
      return;
    }
    setState("busy");
    try {
      const key = JSON.stringify(lead);
      if (pending.current?.key !== key)
        pending.current = { key, id: crypto.randomUUID() };
      await sendLead({ ...lead, id: pending.current.id });
      pending.current = null;
      setState("sent");
    } catch (error) {
      console.warn("Homepage submission unconfirmed", error.name);
      setState("retry");
    }
  }
  return (
    <section className="cs-brief" id="brief">
      <div>
        <h2>
          {t.ask[0]} <span>{t.ask[1]}</span>
        </h2>
        <a className="cs-mail" href={"mailto:" + inbox}>
          {inbox}
        </a>
      </div>
      {state === "sent" ? (
        <div role="status">
          <p>{t.sent}</p>
          <button className="cs-primary" onClick={() => setState("idle")}>
            {t.again}
          </button>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={busy}>
          <input
            hidden
            aria-hidden="true"
            tabIndex="-1"
            name="companyFax"
            autoComplete="off"
          />
          <label>
            {t.fields[0]}
            <input
              disabled={busy}
              name="fullName"
              autoComplete="name"
              required
              maxLength={100}
            />
          </label>
          <label>
            {t.fields[1]}
            <input
              disabled={busy}
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
          <label>
            {t.fields[2]}
            <select
              disabled={busy}
              name="service"
              value={service}
              onChange={(e) => onService(e.target.value)}
            >
              <option value="-1">{t.other}</option>
              {t.services.map(([name], i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.fields[3]}
            <textarea
              disabled={busy}
              name="brief"
              rows={3}
              required
              minLength={10}
              maxLength={4000}
            />
          </label>
          {["invalid", "retry"].includes(state) && (
            <div role="alert">
              {t[state]}{" "}
              {state === "retry" && (
                <a
                  href={
                    "mailto:" + inbox + "?subject=Configuro%20homepage%20brief"
                  }
                >
                  {inbox}
                </a>
              )}
            </div>
          )}
          <button type="submit" className="cs-primary" disabled={busy}>
            {busy ? (
              t.busy
            ) : (
              <>
                {t.send}
                <Arrow />
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}

function Navigation({ t, language, setLanguage }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          menuButton.current.focus();
        }
      }}
    >
      <a href="#top" className="cs-brand">
        Configuro Studio
      </a>
      <nav id="cs-nav" data-open={open} onClick={() => setOpen(false)}>
        {["work", "services", "studio"].map((id, i) => (
          <a key={id} href={"#" + id}>
            {t.nav[i]}
          </a>
        ))}
      </nav>
      <div className="cs-actions">
        <select
          value={language}
          aria-label={t.lang}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="en">EN</option>
          <option value="az">AZ</option>
        </select>
        <a href="#brief" className="cs-outline">
          {t.start}
          <Arrow />
        </a>
        <button
          ref={menuButton}
          className="cs-menu"
          aria-label={t.menu}
          aria-controls="cs-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            aria-hidden="true"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d={open ? "M4 4L20 20M4 20L20 4" : "M1 7H23M1 16H23"} />
          </svg>
        </button>
      </div>
    </header>
  );
}

function ScenePins({ t }) {
  const [active, setActive] = useState(0);
  return t.spots.map(([item, material], i) => (
    <div key={i} className={"cs-spot cs-spot-" + i}>
      <button
        aria-label={item}
        aria-expanded={active === i}
        aria-controls={"spot-" + i}
        onClick={() => setActive(active === i ? null : i)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setActive(null);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M9 3v12M3 9h12" />
        </svg>
      </button>
      <div className="cs-tag" id={"spot-" + i} hidden={active !== i}>
        <div className="cs-swatch" aria-hidden="true" />
        <div>
          <strong>{item}</strong>
          <small>{material}</small>
        </div>
      </div>
    </div>
  ));
}

function Hero({ t, language, setLanguage }) {
  const [slide, setSlide] = useState(0);
  const scenes = [
    [
      projects[1][1],
      "/studio/salon-sm.webp 960w, /studio/salon.webp 1774w",
      "/studio/salon.webp",
    ],
    [
      "/pergola-configurator" + (language === "az" ? "?lang=az" : ""),
      "/studio/terrace-sm.webp 800w, /studio/terrace.webp 1536w",
      "/studio/terrace.webp",
    ],
    [
      projects[0][1],
      projects[0][2] +
        " 800w, /shopify-templates/covers/motor-01-1200.webp 1200w",
      projects[0][2],
    ],
  ];
  const [href, srcSet, photo] = scenes[slide];
  return (
    <section className="cs-hero" data-slide={slide}>
      <Navigation t={t} language={language} setLanguage={setLanguage} />
      <div className="cs-intro">
        <h1>
          {t.title[0]}
          <br />
          {t.title[1]}
          <br />
          <em>{t.title[2]}</em>
        </h1>
        <p>{t.description}</p>
        <div className="cs-buttons">
          <a className="cs-primary" href="#work">
            {t.work} <span aria-hidden="true">↓</span>
          </a>
          <a href="#brief" className="cs-line">
            {t.start}
            <Arrow />
          </a>
        </div>
      </div>
      <div className="cs-scene">
        <img
          key={photo}
          src={photo}
          srcSet={srcSet}
          sizes="100vw"
          alt=""
          fetchPriority="high"
        />
        {slide === 0 && <ScenePins t={t} />}
        <div className="cs-control">
          <span>0{slide + 1} &nbsp;/&nbsp; 03</span>
          <a
            href={href}
            aria-label={t.showcase[slide] + " · " + t.demo}
            aria-live="polite"
          >
            {t.showcase[slide]}
            <Arrow />
          </a>
          {[-1, 1].map((delta) => (
            <button
              key={delta}
              aria-label={delta === 1 ? t.next : t.previous}
              onClick={() =>
                setSlide((slide + delta + scenes.length) % scenes.length)
              }
            >
              <svg
                width="28"
                height="20"
                viewBox="0 0 28 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path
                  transform={delta < 0 ? "rotate(180 14 10)" : undefined}
                  d="M2 10h23m-8-8 8 8-8 8"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function PergolaSketch() {
  return (
    <svg
      className="cs-sketch"
      viewBox="0 0 220 108"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M7 80l77-27 129 21-79 32z" strokeWidth=".6" />
      <path d="M20 29v51l5-1V29m109 18v53l5-2V46m60-24v52l-4-1V22M82 9v49l4-1V9" />
      <path
        d="M17 26L83 5l119 14-66 25zM17 26v6l119 19 66-25v-7M136 44v7"
        fill="#fffdf6"
      />
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M${25 + i * 7} ${27 + i * 1.055} l65 -${21 + i * 0.25}`}
        />
      ))}
      <path
        d="M31 80l43-16m-34 18 51-19M51 84l55-19M60 86l57-19M72 88l58-20M83 90l59-21M94 92l60-21M105 94l61-21M116 96l62-21"
        strokeWidth=".6"
      />
    </svg>
  );
}

function Workflow({ copy, onDiscuss }) {
  const [example, setExample] = useState(0);
  const [message, finish, dimensions] = copy.examples[example];
  const values = [...dimensions.map((x) => x + " m"), finish];
  return (
    <section className="cs-flow">
      <div className="cs-flow-head">
        <h2>
          {copy.title[0]}
          <br />
          {copy.title[1]}
        </h2>
        <div>
          <p>{copy.intro}</p>
          <a href="#brief" className="cs-line" onClick={onDiscuss}>
            {copy.action}
            <Arrow />
          </a>
        </div>
      </div>
      <div
        className="cs-sample"
        aria-label={copy.sample}
        role="group"
        aria-live="polite"
      >
        <div className="cs-letter">
          <strong>{copy.email}</strong>
          <p>{message}</p>
          <PergolaSketch />
        </div>
        <div className="cs-data">
          <strong>{copy.extraction}</strong>
          {copy.labels.map((k, i) => (
            <div key={k}>
              <span>{k}</span>
              {values[i]}
            </div>
          ))}
        </div>
        <div className="cs-ticket">
          <strong>{copy.draft}</strong>
          <PergolaSketch />
          <div>
            {copy.product} · {dimensions.join(" × ")} m · {finish}
          </div>
          <b>{copy.review}</b>
        </div>
      </div>
      <button
        type="button"
        className="cs-line"
        onClick={() => setExample((example + 1) % copy.examples.length)}
      >
        {copy.change} <span aria-hidden="true">↻</span>
      </button>
    </section>
  );
}

export default function Home({ language = "en", setLanguage }) {
  const t = studioCopy[language] || studioCopy.en;
  const [active, setActive] = useState(0);
  const [service, setService] = useState("-1");
  return (
    <div className="cs" id="top" lang={language}>
      <main>
        <Hero t={t} language={language} setLanguage={setLanguage} />
        <section className="cs-founder" id="studio">
          <h2>{t.studio}</h2>
          <p>{t.intro}</p>
          <a
            href={upwork}
            className="cs-line"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.hire}
            <Arrow />
          </a>
        </section>
        <section id="work">
          <div className="cs-heading">
            <h2>{t.selected}</h2>
            <Link className="cs-line" to="/work">
              {t.all}
              <Arrow />
            </Link>
          </div>
          <div className="cs-grid">
            {projects.map(([title, url, cover], i) => (
              <a key={url} href={url}>
                <div>
                  <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    width="800"
                    height="500"
                  />
                </div>
                <strong>
                  {title}
                  <Arrow />
                </strong>
                <small>{t.projects[i]}</small>
              </a>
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
            <h2>{t.process}</h2>
            {t.steps.map(([title, body], i) => (
              <div key={i}>
                <h3>
                  <span>0{i + 1}</span>
                  {title}
                </h3>
                <p>{body}</p>
              </div>
            ))}
            <a href="#brief" className="cs-line">
              {t.start}
              <Arrow />
            </a>
          </div>
        </section>
        <Workflow copy={t.workflow} onDiscuss={() => setService("0")} />
        <section id="services" className="cs-services">
          <div>
            <h2>{t.nav[1]}</h2>
            <a className="cs-line" href="#brief">
              {t.start}
              <Arrow />
            </a>
          </div>
          <div>
            {t.services.map(([label, body], i) => (
              <div className="cs-row" key={i}>
                <h3>
                  <button
                    aria-expanded={active === i}
                    aria-controls={"cs-s" + i}
                    onClick={() => setActive(active === i ? -1 : i)}
                  >
                    {label}
                    <span aria-hidden="true">{active === i ? "−" : "+"}</span>
                  </button>
                </h3>
                <p hidden={active !== i} id={"cs-s" + i}>
                  {body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Brief
          t={t}
          language={language}
          service={service}
          onService={setService}
        />
      </main>
      <footer>
        {footerRoutes.map((route, i) => (
          <Link key={route} to={route}>
            {t.more[i]}
          </Link>
        ))}
        <a href="#top">{t.back} ↑</a>
      </footer>
    </div>
  );
}
