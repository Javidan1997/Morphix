import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Closing, Photo, WorkLinks } from "../components/PageParts";
import { Link } from "../components/SiteLink";
import { Quote, Upwork } from "../components/Upwork";
import { caseStudies, getCase } from "../data/caseStudies";
import { servicePages } from "../data/servicePages";
import { demos } from "../home/demos";
import NotFound from "./NotFound";

const idOf = (title) => title.toLowerCase().replace(/\W+/g, "-");

/** Marks the section being read in the contents list. */
function useReading(ids) {
  const [reading, setReading] = useState(ids[0]);
  const key = ids.join();
  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((e) => e.isIntersecting);
        if (seen) setReading(seen.target.id);
      },
      { rootMargin: "-30% 0px -60%" },
    );
    key.split(",").forEach((id) => {
      const node = document.getElementById(id);
      if (node) watcher.observe(node);
    });
    return () => watcher.disconnect();
  }, [key]);
  return reading;
}

function Study({ item }) {
  const builtTitle = item.example ? "What it would include" : "What we built";
  const contents = [
    ...item.sections.map(([title]) => title),
    ...(item.demo ? [item.demoTitle] : []),
    builtTitle,
    ...(item.quote ? ["Feedback"] : []),
  ];
  const service = servicePages.find((s) => s.work.includes(item.slug));
  const reading = useReading(contents.map(idOf));
  // Its own kind first: client work beside client work, examples beside examples.
  const others = caseStudies
    .filter((c) => c !== item)
    .sort((a, b) => (b.example === item.example) - (a.example === item.example))
    .slice(0, 3);
  return (
    <main>
      <section className="as-case-head">
        <Photo
          name={item.photo}
          data-picture
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 860px) 70vw, 100vw"
        />
        <div>
          <nav aria-label="Breadcrumb">
            <Link to="/work">Work</Link>
            <span aria-hidden="true">/</span>
            <span>
              {item.example ? `Example project · ${item.kind}` : item.kind}
            </span>
          </nav>
          <h1>{item.title || item.name}</h1>
          <p>{item.lead}</p>
          {item.example && (
            <p className="as-example">
              This is a scenario, not a client project.
            </p>
          )}
        </div>
      </section>

      <ul className="as-case-sum">
        {item.sections.slice(0, 3).map(([title, short], i) => (
          <li key={title}>
            <h2>
              {item.example
                ? ["Situation", "Approach", "People"][i]
                : title
                    .replace("The ", "")
                    .replace(/^./, (c) => c.toUpperCase())}
            </h2>
            <p>{short}</p>
          </li>
        ))}
      </ul>

      <div className="as-case">
        <nav aria-label="Contents">
          <h2>Contents</h2>
          <ul>
            {contents.map((title) => (
              <li key={title}>
                <a
                  href={"#" + idOf(title)}
                  aria-current={
                    reading === idOf(title) ? "location" : undefined
                  }
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {item.sections.map(([title, short, body]) => (
            <section key={title} id={idOf(title)}>
              <h2>{title}</h2>
              <p className="as-lead">{short}</p>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </div>

      {item.demo && (
        <section className="as-case-demo" id={idOf(item.demoTitle)}>
          <div className="cs-heading">
            <div>
              <h2>{item.demoTitle}</h2>
              <p>{item.demoCopy}</p>
            </div>
            <ol className="as-path">
              {item.flow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          {demos[item.demo]}
        </section>
      )}

      <section className="as-built" id={idOf(builtTitle)}>
        <h2>{builtTitle}</h2>
        <ul className="as-ticks">
          {item.built.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      {item.quote && (
        <section className="as-feedback" id="feedback">
          <Quote source={item.source}>{item.quote}</Quote>
          <div>
            <p>
              Planning something similar? Tell me what you have today and what
              should change.
            </p>
            <div className="cs-buttons">
              <Link className="cs-primary" to={`/contact?topic=${item.topic}`}>
                Discuss a similar project
              </Link>
              <Upwork />
            </div>
          </div>
        </section>
      )}

      <section className="as-next">
        <h2>More work</h2>
        <WorkLinks items={others} />
      </section>
      {service && (
        <p className="as-service-link">
          Read more about{" "}
          <Link className="cs-line" to={`/services/${service.slug}`}>
            {service.name}
          </Link>
        </p>
      )}
      <Closing topic={item.topic} />
    </main>
  );
}

export default function CaseStudy() {
  const item = getCase(useParams().slug);
  // The key restarts the contents list and demo when moving between projects.
  return item ? <Study item={item} key={item.slug} /> : <NotFound />;
}
