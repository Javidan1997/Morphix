import { useEffect } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArticleCard, Closing, formatDate } from "../components/PageParts";
import { getInsight, insights } from "../data/insights";

const ORIGIN = "https://configuro.studio";

function Block({ block }) {
  if (block.type === "h2") return <h2>{block.text}</h2>;
  if (block.type === "ul") {
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return <p>{block.text}</p>;
}

function InsightArticle() {
  const { slug } = useParams();
  const article = getInsight(slug);
  const url = article ? `${ORIGIN}/insights/${article.slug}` : "";

  // This route is dynamic, so it owns its own SEO tags + Article structured data.
  useEffect(() => {
    if (!article) return undefined;
    const prevTitle = document.title;
    document.title = `${article.title} | Configuro`;

    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', "content", article.description);
    setMeta('meta[property="og:title"]', "content", `${article.title} | Configuro`);
    setMeta('meta[property="og:description"]', "content", article.description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:image"]', "content", `${ORIGIN}${article.cover}`);
    setMeta('link[rel="canonical"]', "href", url);

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.id = "article-jsonld";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: article.title,
      description: article.description,
      datePublished: article.date,
      dateModified: article.date,
      image: `${ORIGIN}${article.cover}`,
      author: { "@type": "Organization", name: "Configuro", url: `${ORIGIN}/` },
      publisher: {
        "@type": "Organization",
        name: "Configuro",
        logo: { "@type": "ImageObject", url: `${ORIGIN}/morphix-logo.svg` },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      url,
    });
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      const existing = document.getElementById("article-jsonld");
      if (existing) existing.remove();
    };
  }, [article, url]);

  if (!article) return <Navigate replace to="/insights" />;

  const related = [
    ...insights.filter((a) => a.category === article.category),
    ...insights,
  ].filter((a, i, all) => a.slug !== article.slug && all.indexOf(a) === i);

  return (
    <main>
      <article className="pg-read">
        <Link className="cs-line" to="/insights">
          ← All insights
        </Link>
        <h1>{article.title}</h1>
        <p className="pg-lead">{article.description}</p>
        <small>
          {formatDate(article.date)} · {article.readingMinutes} min read
        </small>
        <img src={article.cover} alt={article.coverAlt} />
        <div>
          {article.body.map((block, i) => (
            <Block block={block} key={i} />
          ))}
        </div>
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
        copy="We build the software, set up the automation, and make it look good. Tell us what you’re working on."
      />
    </main>
  );
}

export default InsightArticle;
