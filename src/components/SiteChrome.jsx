import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { studioCopy, upworkProfile } from "../pages/studioCopy";
import { inbox } from "../pages/studioLead";
import { Link } from "./SiteLink";
import { Upwork } from "./Upwork";

const t = studioCopy.en;

export function SiteHeader() {
  const { pathname } = useLocation();
  const home = pathname === "/";
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          menuButton.current.focus();
        }
      }}
    >
      {home ? (
        <a href="#top" className="cs-brand">
          Configuro Studio
        </a>
      ) : (
        <Link to="/" className="cs-brand">
          Configuro Studio
        </Link>
      )}
      <nav
        id="cs-nav"
        aria-label="Main"
        data-open={open}
        onClick={() => setOpen(false)}
      >
        {t.nav.map(([label, to]) => (
          <Link
            key={to}
            to={to}
            aria-current={
              pathname === to || pathname.startsWith(to + "/")
                ? "page"
                : undefined
            }
          >
            {label}
          </Link>
        ))}
        {t.more.map(([label, to]) => (
          <Link key={to} className="cs-nav-more" to={to}>
            {label}
          </Link>
        ))}
        <a
          className="cs-nav-more"
          href={upworkProfile}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.hire}
        </a>
      </nav>
      <div className="cs-actions">
        <Upwork />
        <Link
          to="/contact"
          className="cs-primary"
          aria-current={pathname.startsWith("/contact") ? "page" : undefined}
        >
          {t.start}
        </Link>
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

export function SiteFooter() {
  return (
    <footer>
      <div className="cs-foot-brand">
        <Link to="/" className="cs-brand">
          Configuro Studio
        </Link>
        <p>{t.footer.copy}</p>
        <a className="cs-mail" href={"mailto:" + inbox}>
          {inbox}
        </a>
      </div>
      {t.footer.groups.map(([title, links]) => (
        <div key={title}>
          <h2>{title}</h2>
          <ul>
            {links.map(([label, href]) => (
              <li key={href}>
                {/* Demos are separate HTML pages, so they need a full load. */}
                {/^\/(pergola|templates|twincore)/.test(href) ? (
                  <a href={href}>{label}</a>
                ) : (
                  <Link to={href}>{label}</Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="cs-foot-base">
        <span>© {new Date().getFullYear()} Configuro Studio</span>
        <a href="#top">{t.back} ↑</a>
      </div>
    </footer>
  );
}
