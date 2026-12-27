import { Closing, Photo } from "../components/PageParts";
import { Link } from "../components/SiteLink";
import { Quote, Upwork, UpworkReviews } from "../components/Upwork";
import { founderFacts } from "../data/founder";
import { studioCopy } from "./studioCopy";

const t = studioCopy.en;
const PATH = [
  [
    "Scoping call",
    "Align on goals, scope and a clear plan for the first version.",
  ],
  [
    "Working prototype",
    "I build a working version you can try, review and give feedback on.",
  ],
  [
    "Launch and handoff",
    "We go live and I hand over the code, setup and documentation.",
  ],
];

function About({ content }) {
  const { aboutPage } = content;
  return (
    <main>
      <section className="as-studio">
        <div>
          <h1>Work directly with the engineer who builds it.</h1>
          <p>
            I’m Javidan Abdullayev, founder of Configuro Studio. I scope the
            project with you, build the first working version and stay through
            handoff.
          </p>
          <p className="as-name">Javidan Abdullayev</p>
          <div className="cs-buttons">
            <Link className="cs-primary" to="/contact">
              Discuss your project
            </Link>
            <Upwork />
          </div>
        </div>
        <Photo name="desk" loading="eager" />
      </section>
      <ol className="as-milestones">
        {PATH.map(([title, body]) => (
          <li key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <section className="as-studio-quote">
        <Quote source={t.founder.source}>{t.founder.quote}</Quote>
      </section>
      <section className="pg-split">
        <h2>{aboutPage.story.title}</h2>
        <div>
          <p>
            Configuro started because good products keep getting let down by
            template sites, manual admin and stock renders.
          </p>
          <p>{aboutPage.story.copy}</p>
        </div>
      </section>
      <section className="pg-split" id="background">
        <h2>Javidan’s background</h2>
        <div className="pg-list">
          {founderFacts.map(([title, lines]) => (
            <article key={title}>
              <h3>{title}</h3>
              <ul>
                {lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section className="pg-band">
        <h2>What we hold ourselves to</h2>
        <div className="pg-cols">
          {aboutPage.principles.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
            </div>
          ))}
        </div>
      </section>
      <UpworkReviews />
      <Closing />
    </main>
  );
}

export default About;
