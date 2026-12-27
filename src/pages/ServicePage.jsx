import { useParams } from "react-router-dom";
import {
  ArticleCard,
  Closing,
  FaqData,
  Photo,
  WorkLinks,
} from "../components/PageParts";
import { Link } from "../components/SiteLink";
import { Upwork, UpworkOffer } from "../components/Upwork";
import { getCase } from "../data/caseStudies";
import { getInsight } from "../data/insights";
import { getService, servicePages } from "../data/servicePages";
import { demos } from "../home/demos";
import NotFound from "./NotFound";

export default function ServicePage() {
  const item = getService(useParams().slug);
  if (!item) return <NotFound />;
  return (
    // The key restarts the demo when moving between services.
    <main key={item.slug}>
      <section className="as-case-head">
        <Photo
          name={item.photo}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 860px) 70vw, 100vw"
        />
        <div>
          <nav aria-label="Breadcrumb">
            <Link to="/services">Services</Link>
            <span aria-hidden="true">/</span>
            <span>{item.name}</span>
          </nav>
          <h1>{item.title}</h1>
          <p>{item.lead}</p>
          <div className="cs-buttons">
            <Link className="cs-primary" to={`/contact?topic=${item.topic}`}>
              {item.action}
            </Link>
            <Upwork />
          </div>
        </div>
      </section>

      <ul className="as-case-sum">
        {item.facts.map(([title, text]) => (
          <li key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </li>
        ))}
      </ul>

      <section className="as-case-demo as-service-demo">
        <div className="cs-heading">
          <div>
            <h2>{item.demoTitle}</h2>
            <p>{item.demoCopy}</p>
          </div>
        </div>
        {demos[item.demo]}
      </section>

      {item.sections.map(([title, intro, points]) => (
        <section className="pg-split as-service-part" key={title}>
          <h2>{title}</h2>
          <div>
            <p className="as-lead">{intro}</p>
            <ul className="as-ticks">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="pg-band" id="cost">
        <div className="cs-flow-head">
          <h2>What it costs</h2>
          <p>{item.cost.copy}</p>
        </div>
        <div className="pg-cols">
          {item.cost.drivers.map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        {item.cost.note && (
          <p className="as-cost-note">
            {item.cost.note[0]} <UpworkOffer id={item.cost.note[1]} />
          </p>
        )}
      </section>

      <section className="as-next">
        <h2>Related projects</h2>
        <WorkLinks items={item.work.map(getCase)} />
      </section>

      <section className="pg-split" id="questions">
        <h2>Common questions</h2>
        <div className="pg-list">
          {item.faqs.map(([question, answer]) => (
            <article key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </article>
          ))}
        </div>
        <FaqData items={item.faqs} />
      </section>

      <section className="pg-block pg-more">
        <h2>Guides</h2>
        <div className="pg-articles">
          {item.guides.map((slug) => (
            <ArticleCard key={slug} article={getInsight(slug)} />
          ))}
        </div>
      </section>

      <section className="pg-block pg-related as-other-services">
        <h2>Other services</h2>
        <p>
          {servicePages
            .filter((s) => s !== item)
            .map((s) => (
              <Link className="cs-line" to={`/services/${s.slug}`} key={s.slug}>
                {s.name}
              </Link>
            ))}
        </p>
      </section>
      <Closing topic={item.topic} />
    </main>
  );
}
