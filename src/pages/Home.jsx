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
function Brand() {
  return (
    <a href="#top" className="cs-brand">
      <svg width="40" height="44" viewBox="0 0 40 44" aria-hidden="true">
        <defs>
          <linearGradient id="cs-ice" x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="#75eeff" />
            <stop offset=".5" stopColor="#0b1821" />
            <stop offset="1" stopColor="#325161" />
          </linearGradient>
        </defs>
        <g fill="url(#cs-ice)" stroke="#85ebff" strokeLinejoin="round">
          <path d="M20 1 39 11.5V32.5L20 43 1 32.5V11.5Z" />
          <path fill="none" d="M1 11.5 20 22 39 11.5M20 22V43" />
        </g>
      </svg>
      Configuro Studio
    </a>
  );
}

function Brief({ t, language }) {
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
            <select disabled={busy} name="service" defaultValue="-1">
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

export default function Home({ language = "en", setLanguage }) {
  const t = studioCopy[language] || studioCopy.en;
  const [slide, setSlide] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [name, href, photo] = slide
    ? projects[slide - 1]
    : [
        "PERGOLA",
        "/pergola-configurator" + (language === "az" ? "?lang=az" : ""),
        "/studio/terrace.webp",
      ];
  const menuButton = useRef(null);
  return (
    <div className="cs" id="top" lang={language}>
      <div className="cs-inner">
        <header
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              menuButton.current.focus();
            }
          }}
        >
          <Brand />
          <nav id="cs-nav" data-open={open} onClick={() => setOpen(false)}>
            {["work", "services", "studio"].map((id, i) => (
              <a key={id} href={"#" + id}>
                {t.nav[i]}
              </a>
            ))}
            <a href={upwork} target="_blank" rel="noopener noreferrer">
              Upwork
              <Arrow />
            </a>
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
        <main>
          <section className="cs-hero">
            <div className="cs-intro">
              <h1>
                {t.title[0]}
                <br />
                {t.title[1]}
                <br />
                <span>{t.title[2]}</span>
              </h1>
              <p>{t.description}</p>
              <div className="cs-buttons">
                <a className="cs-primary" href="#brief">
                  {t.start}
                  <Arrow />
                </a>
                <a href="#work">{t.work} ↓</a>
              </div>
            </div>
            <div className="cs-scene">
              <img
                key={photo}
                src={slide ? photo.replace("-800.webp", "-1200.webp") : photo}
                alt={slide ? t.projects[slide - 1] : "Pergola · " + t.concept}
                srcSet={
                  !slide
                    ? "/studio/terrace-sm.webp 800w, /studio/terrace.webp 1536w"
                    : photo +
                      " 800w, " +
                      photo.replace("-800.webp", "-1200.webp") +
                      " 1200w"
                }
                sizes="(max-width:760px) 100vw, 74vw"
                fetchPriority="high"
                width="1536"
                height="1024"
              />
              {!slide && (
                <a className="cs-pin" href={href}>
                  ＋ <span>{t.hotspot}</span>
                </a>
              )}
              <div className="cs-control">
                <div aria-live="polite">
                  0{slide + 1} / 03　 {name}
                </div>
                <a href={href}>
                  {t.demo}
                  <Arrow />
                </a>
                <button
                  aria-label={t.previous}
                  onClick={() => setSlide((i) => (i + 2) % 3)}
                >
                  ‹
                </button>
                <button
                  aria-label={t.next}
                  onClick={() => setSlide((i) => (i + 1) % 3)}
                >
                  ›
                </button>
              </div>
            </div>
          </section>
          <section id="work">
            <div className="cs-heading">
              <h2>{t.selected}</h2>
              <Link to="/work">
                {t.all}
                <Arrow />
              </Link>
            </div>
            <div className="cs-grid">
              {projects.map(([title, url, cover], i) => (
                <a key={url} href={url}>
                  <div>
                    <img src={cover} alt="" width="800" height="500" />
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
          <section id="services" className="cs-services">
            <div>
              <h2>{t.nav[1]}</h2>
              <img
                src="/studio/pergola.webp"
                alt=""
                loading="lazy"
                width="820"
                height="547"
              />
              <small>{t.concept} / PERGOLA</small>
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
          <section className="cs-founder" id="studio">
            <h2>Javidan Abdullayev</h2>
            <span>{t.role}</span>
            <a href={upwork} target="_blank" rel="noopener noreferrer">
              {t.hire}
              <Arrow />
            </a>
          </section>
          <Brief t={t} language={language} />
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
    </div>
  );
}
