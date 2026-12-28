import { useParams } from "react-router-dom";
import {
  ArticleCard,
  Closing,
  FaqData,
  formatDate,
} from "../components/PageParts";
import { Link } from "../components/SiteLink";
import { insightBodies } from "../data/insightBodies";
import { getInsight, insights } from "../data/insights";
import { getService, servicePages } from "../data/servicePages";
import NotFound from "./NotFound";

// The service a guide leads to, when no service page lists the guide itself.
const SERVICE_FOR = {
  ai: "ai-integration",
  automation: "shopify-crm-integrations",
  configurators: "3d-product-configurators",
  design: "3d-product-animation",
  shopify: "shopify-crm-integrations",
};
const STANDALONE =
  /^\/(pergola-configurator|templates\/|twincore|shopify-templates\/.)/;

/** **bold** and [links](/path) inside a line of text. */
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**"))
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, to] = link;
    // Demos and other sites are separate pages, so they need a full load.
    return /^https?:/.test(to) || STANDALONE.test(to) ? (
      <a href={to} key={i}>
        {label}
      </a>
    ) : (
      <Link to={to} key={i}>
        {label}
      </Link>
    );
  });
}

const anchor = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const cells = (line) =>
  line
    .split("|")
    .slice(1, -1)
    .map((c) => c.trim());

/** Text without **bold** and link marks. */
const plain = (text) =>
  text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/** The questions under "Common questions", as [question, answer]. */
function questionsIn(blocks) {
  const list = [];
  const start = blocks.indexOf("## Common questions");
  if (start < 0) return list;
  for (const block of blocks.slice(start + 1)) {
    if (block.startsWith("## ")) break;
    if (block.startsWith("### ")) list.push([block.slice(4), ""]);
    else if (list.length) {
      const last = list.at(-1);
      last[1] = (last[1] + " " + plain(block)).trim();
    }
  }
  return list;
}

function Block({ text }) {
  if (text.startsWith("### ")) return <h3>{text.slice(4)}</h3>;
  if (text.startsWith("## ")) {
    const title = text.slice(3);
    return <h2 id={anchor(title)}>{title}</h2>;
  }
  const lines = text.split("\n");
  if (text.startsWith("|")) {
    const [head, ...rows] = lines.map(cells);
    return (
      <div className="pg-table" tabIndex="0" role="region" aria-label="Table">
        <table>
          <thead>
            <tr>
              {head.map((c) => (
                <th scope="col" key={c}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((c, i) => (
                  <td key={i}>{inline(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (/^(- |1\. )/.test(text)) {
    const List = text.startsWith("- ") ? "ul" : "ol";
    return (
      <List>
        {lines.map((line) => (
          <li key={line}>{inline(line.replace(/^(- |\d+\. )/, ""))}</li>
        ))}
      </List>
    );
  }
  return <p>{inline(text)}</p>;
}

function InsightArticle() {
  const { slug } = useParams();
  const article = getInsight(slug);
  if (!article) return <NotFound />;

  const blocks = insightBodies[slug].trim().split(/\n{2,}/);
  const sections = blocks
    .filter((b) => b.startsWith("## "))
    .map((b) => b.slice(3));
  const questions = questionsIn(blocks);
  const service =
    servicePages.find((s) => s.guides.includes(slug)) ||
    getService(SERVICE_FOR[article.category]);
  const related = [
    ...insights.filter((a) => a.category === article.category),
    ...insights,
  ].filter((a, i, all) => a.slug !== slug && all.indexOf(a) === i);

  return (
    <main>
      <article className="pg-read">
        <Link className="cs-line" to="/insights">
          ← All insights
        </Link>
        <h1>{article.title}</h1>
        <p className="pg-lead">{article.description}</p>
        <small>
          {article.updated ? "Updated " : ""}
          <time dateTime={article.updated || article.date}>
            {formatDate(article.updated || article.date)}
          </time>{" "}
          · {article.readingMinutes} min read · Configuro Studio
        </small>
        <img
          data-picture
          src={article.cover}
          alt={article.coverAlt}
          width="1200"
          height="750"
          fetchPriority="high"
        />
        <nav aria-label="In this article">
          <h2>In this article</h2>
          <ul>
            {sections.map((title) => (
              <li key={title}>
                <a href={"#" + anchor(title)}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {blocks.map((text, i) => (
            <Block text={text} key={i} />
          ))}
        </div>
        {service && (
          <aside className="as-service-note">
            <h2>{service.name}</h2>
            <p>{service.lead}</p>
            <Link className="cs-line" to={`/services/${service.slug}`}>
              See how it works
            </Link>
          </aside>
        )}
        {questions.length > 0 && <FaqData items={questions} />}
      </article>
      <section className="pg-block pg-more">
        <h2>Keep reading</h2>
        <div className="pg-articles">
          {related.slice(0, 3).map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>
      <Closing
        title="Want this for your product?"
        copy="Tell us what you sell and how you work today. We’ll suggest the smallest version worth building."
        topic={service?.topic}
      />
    </main>
  );
}

export default InsightArticle;
