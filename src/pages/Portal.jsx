import { useState } from "react";
import { Link } from "../components/SiteLink";
import { Arrow, PageHead } from "../components/PageParts";

// Client portal shell. Auth here is a lightweight front-end session so the flow
// is real and demoable; wire `signIn` to your backend / CRM when ready.
const CALL = "https://cal.com/configuro";
const PANELS = [
  ["Active projects", "No active projects yet. Once your engagement kicks off, milestones appear here."],
  ["Shared files", "No files shared yet. Renders, builds and deliverables will show up here."],
  ["Invoices", "No invoices yet. Billing history and payment links will appear here."],
];
const SESSION_KEY = "configuro-portal-session";

function readSession() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function Portal() {
  const [session, setSession] = useState(readSession);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const signIn = (e) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    const next = { email, since: new Date().toISOString() };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    setError("");
  };

  const signOut = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setEmail("");
  };

  if (!session) {
    return (
      <main>
        <PageHead
          title="Your projects, in one place."
          lead="Sign in to track project progress, review shared assets and manage invoices."
        />
        <section className="cs-brief">
          <div>
            <h2>Sign in</h2>
            <p>
              Access is set up for each engagement. New here?{" "}
              <Link className="cs-line" to="/contact">
                Start a project
              </Link>{" "}
              or{" "}
              <a className="cs-line" href={CALL} target="_blank" rel="noopener noreferrer">
                book a 30-minute call
              </a>
              .
            </p>
          </div>
          <form onSubmit={signIn} noValidate>
            <label className="pg-wide">
              Email
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
              />
            </label>
            {error && <div role="alert">{error}</div>}
            <button className="cs-primary" type="submit">
              Continue
              <Arrow />
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main>
      <PageHead title="Welcome back." lead={`Signed in as ${session.email}`}>
        <button className="cs-line" type="button" onClick={signOut}>
          Sign out
        </button>
      </PageHead>
      <section className="pg-block">
        <div className="pg-steps">
          {PANELS.map(([title, copy]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{copy}</p>
            </div>
          ))}
          <div>
            <h2>Book a call</h2>
            <p>Need to talk something through? Grab a 30-minute slot.</p>
            <a className="cs-line" href={CALL} target="_blank" rel="noopener noreferrer">
              Book a call
              <Arrow />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Portal;
