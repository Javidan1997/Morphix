import { Arrow, Closing, PageHead } from "../components/PageParts";
import { studioCopy, upworkProfile } from "./studioCopy";

const t = studioCopy.en;

function About({ content }) {
  const { aboutPage } = content;
  return (
    <main>
      <PageHead title={aboutPage.headline} lead={aboutPage.copy} />
      <section className="cs-founder">
        <h2>Founder</h2>
        <p>{t.intro}</p>
        <a
          href={upworkProfile}
          className="cs-line"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.hire}
          <Arrow />
        </a>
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
          <h2>{aboutPage.story.title}</h2>
          <p>{aboutPage.story.copy}</p>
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
      <Closing
        title="Let’s work together."
        copy="We’re always looking for interesting products to help launch."
      />
    </main>
  );
}

export default About;
