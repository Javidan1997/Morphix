import { useEffect, useRef, useState } from "react";
import { Photo } from "../components/PageParts";
import { Upwork } from "../components/Upwork";
import { studioCopy } from "./studioCopy";
import { inbox, sendLead } from "./studioLead";

const t = studioCopy.en;
const c = t.contact;

function Contact() {
  const [state, setState] = useState("idle");
  const [service, setService] = useState("");
  const pending = useRef(null);
  const notes = useRef(null);
  const busy = state === "busy";

  // Links from other pages carry the topic, and a configuration if there is one.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const topic = c.topics.indexOf(query.get("topic"));
    if (topic >= 0) setService(String(topic));
    const text = query.get("notes");
    if (text && !notes.current.value) notes.current.value = text.slice(0, 600);
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (k) => String(form.get(k) || "").trim();
    const lead = {
      fullName: value("fullName"),
      email: value("email"),
      brief: value("brief"),
      projectType: t.services[value("service") || -1]?.[0] || t.other,
      language: "en",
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
      // Keeps the default "home-form" source, which triggers the email alert.
      await sendLead({ ...lead, id: pending.current.id });
      pending.current = null;
      setState("sent");
    } catch (error) {
      console.warn("Contact submission unconfirmed", error.name);
      setState("retry");
    }
  }

  return (
    <main>
      <section className="as-contact">
        <div className="as-contact-copy">
          <p className="as-eyebrow">{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p>{c.copy}</p>
          <Photo name="sketch" loading="eager" />
          <h2>{c.nextTitle}</h2>
          <ol className="as-timeline">
            {c.next.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="as-contact-form">
          {state === "sent" ? (
            <div role="status">
              <h2>{t.sent}</h2>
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
                {c.name}
                <input
                  disabled={busy}
                  name="fullName"
                  autoComplete="name"
                  required
                  maxLength={100}
                />
              </label>
              <label>
                {c.email}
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
                {c.service}
                <select
                  disabled={busy}
                  name="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                >
                  <option value="">{c.pick}</option>
                  {t.services.map(([name], i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                  <option value="-1">{t.other}</option>
                </select>
              </label>
              <label>
                {c.brief}
                <textarea
                  ref={notes}
                  disabled={busy}
                  name="brief"
                  rows={6}
                  required
                  minLength={10}
                  maxLength={4000}
                  placeholder={c.placeholder}
                />
              </label>
              {["invalid", "retry"].includes(state) && (
                <div role="alert">
                  {t[state]}{" "}
                  {state === "retry" && (
                    <a href={"mailto:" + inbox + "?subject=Configuro%20brief"}>
                      {inbox}
                    </a>
                  )}
                </div>
              )}
              <button type="submit" className="cs-primary" disabled={busy}>
                {busy ? t.busy : c.send}
              </button>
            </form>
          )}
          <p className="as-prefer">
            {c.prefer} <Upwork>{c.profile}</Upwork>
          </p>
          <p>
            <a className="cs-mail" href={"mailto:" + inbox}>
              {inbox}
            </a>
          </p>
        </div>
      </section>
      <section className="as-steps-strip">
        <img
          src="/studio/astra/hinge-960.avif"
          alt=""
          loading="lazy"
          width="960"
          height="400"
        />
        <h2>{t.process}</h2>
        <ol>
          {t.steps.map(([title, body]) => (
            <li key={title}>
              <strong>{title}</strong> {body}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

export default Contact;
