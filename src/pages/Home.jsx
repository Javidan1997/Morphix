import { useState } from "react";
import { SiteFooter } from "../components/SiteChrome";
import { Link } from "../components/SiteLink";
import {
  Arrow,
  ArticleCard,
  Closing,
  Louvers,
  Photo,
  Process,
} from "../components/PageParts";
import { Quote, Upwork, UpworkHire, UpworkReviews } from "../components/Upwork";
import { caseStudies } from "../data/caseStudies";
import { insights } from "../data/insights";
import AskDemo from "../home/AskDemo";
import Configurator from "../home/Configurator";
import FilmDemo from "../home/FilmDemo";
import HingeHero from "../home/HingeHero";
import Scene from "../home/Scene";
import Showroom from "../home/Showroom";
import { studioCopy } from "./studioCopy";

const demos = [
  ["MOTOR 01", "/templates/motor-01/", "motor-01", "Car configurator"],
  [
    "MAISON 08",
    "/shopify-templates/maison-08",
    "maison-08",
    "Walk-through home store",
  ],
  ["TWINCORE", "/twincore/", "twincore", "Industrial digital twin"],
  ["KEYS 01", "/templates/keys-01/", "keys-01", "Keyboard configurator"],
  ["Northgate", "/shopify-templates/northgate", "northgate", "Wholesale store"],
];

const night = "/pergola-configurators/v2/img/concept-garden-terrace-";
const cover = (time) => ({
  src: `${night}${time}-960.avif`,
  srcSet: [640, 960, 1536].map((w) => `${night}${time}-${w}.avif ${w}w`).join(),
  sizes: "(min-width: 860px) 32vw, 100vw",
  loading: "lazy",
  alt: "",
});

/** The Pergolast card changes from day to evening. */
function DayCard() {
  const [evening, setEvening] = useState(false);
  return (
    <>
      <div className="as-day" data-evening={evening || undefined}>
        <img {...cover("day")} />
        <img {...cover("evening")} />
      </div>
      <div className="as-switch" role="group" aria-label="Time of day">
        {["Day", "Evening"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={evening === Boolean(i)}
            onClick={() => setEvening(Boolean(i))}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

export function FlowLine({ steps }) {
  return (
    <p className="as-line">
      {steps.map((step) => (
        <span key={step}>{step}</span>
      ))}
    </p>
  );
}

const guides = [
  "ai-integration-cost",
  "3d-product-animation-cost",
  "shopify-custom-option-price-wrong-in-cart",
].map((slug) => insights.find((a) => a.slug === slug));
const order = ["pergolast", "product-feed", "meze-pos"];

export default function Home() {
  const t = studioCopy.en;
  return (
    <div className="cs" id="top">
      <main>
        <HingeHero t={t} />

        <section className="as-fix">
          <Louvers />
          <h2>{t.fix.title}</h2>
          <ul>
            {t.fix.rows.map(([problem, service, photo, href]) => (
              <li key={problem}>
                <a href={href}>
                  <span className="as-strip">
                    <Photo name={photo} />
                  </span>
                  <strong>{problem}</strong>
                  <span>{service}</span>
                </a>
              </li>
            ))}
          </ul>
          <Link className="cs-line" to="/services">
            {t.fix.more} <span aria-hidden="true">→</span>
          </Link>
        </section>

        <Configurator t={t} />
        <Scene copy={t.scene} />

        <section className="as-work" id="work">
          <Louvers />
          <div className="cs-heading">
            <h2>{t.selected}</h2>
            <Link className="cs-line" to="/work">
              {t.all} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="as-cards">
            {order.map((slug) => {
              const item = caseStudies.find((c) => c.slug === slug);
              return (
                <article key={slug} data-cursor="Read the case">
                  <div className="as-card-photo">
                    {slug === "pergolast" ? (
                      <DayCard />
                    ) : (
                      <>
                        <Photo
                          name={item.photo}
                          sizes="(min-width: 860px) 45vw, 100vw"
                        />
                        {slug === "product-feed" && (
                          <FlowLine steps={item.flow} />
                        )}
                      </>
                    )}
                  </div>
                  <h3>
                    <Link to={`/work/${slug}`}>{item.name}</Link>
                  </h3>
                  <p>{item.card}</p>
                </article>
              );
            })}
          </div>
          <h3 className="as-demos-title">{t.demos}</h3>
          <div className="as-demos">
            {demos.map(([title, url, slug, note]) => (
              <a key={url} href={url} data-cursor="Open demo">
                <img
                  src={`/shopify-templates/covers/${slug}-800.webp`}
                  alt=""
                  loading="lazy"
                  width="800"
                  height="500"
                />
                <strong>
                  {title}
                  <Arrow />
                </strong>
                <small>{note}</small>
              </a>
            ))}
          </div>
        </section>

        <Showroom copy={t.showroom} />

        <section className="as-move" id="move">
          <div className="as-move-head">
            <h2>{t.move.title}</h2>
            <p>{t.move.copy}</p>
          </div>
          <div className="as-move-photo">
            <Photo name="rack" />
          </div>
          <div className="as-move-side">
            <h3>{t.move.checksTitle}</h3>
            <ul className="as-ticks">
              {t.move.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            <Quote source={t.move.source}>{t.move.quote}</Quote>
            <Link className="cs-line" to="/contact?topic=shopify">
              {t.move.action} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="as-ai" id="ai">
          <div className="as-room-intro">
            <h2>{t.ai.title}</h2>
            <div>
              <p>{t.ai.copy}</p>
              <div className="cs-buttons">
                <Link className="cs-line" to="/contact?topic=quotes">
                  {t.ai.action}
                </Link>
                <Link className="cs-line" to="/services/ai-integration">
                  {t.ai.more}
                </Link>
              </div>
            </div>
          </div>
          <AskDemo />
        </section>

        <section className="as-films" id="film">
          <Louvers />
          <div className="as-room-intro">
            <h2>{t.film.title}</h2>
            <div>
              <p>{t.film.copy}</p>
              <div className="cs-buttons">
                <Link className="cs-line" to="/contact?topic=visuals">
                  {t.film.action}
                </Link>
                <Link className="cs-line" to="/services/3d-product-animation">
                  {t.film.more}
                </Link>
              </div>
            </div>
          </div>
          <FilmDemo />
        </section>

        <Process />

        <section className="as-founder">
          <figure>
            <Photo name="desk" />
          </figure>
          <div>
            <h2>{t.founder.title}</h2>
            <p>{t.founder.copy}</p>
            <Quote source={t.founder.source}>{t.founder.quote}</Quote>
            <div className="cs-buttons">
              <Upwork />
              <a className="cs-line" href="#hire">
                {t.founder.packages}
              </a>
              <Link className="cs-line" to="/about">
                {t.founder.more}
              </Link>
            </div>
          </div>
        </section>

        <UpworkReviews />
        <UpworkHire />
        <section className="pg-block pg-more" id="guides">
          <div className="cs-heading">
            <h2>{t.guides.title}</h2>
            <Link className="cs-line" to="/insights">
              {t.guides.all} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="pg-articles">
            {guides.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
        <Closing />
      </main>
      <SiteFooter />
    </div>
  );
}
