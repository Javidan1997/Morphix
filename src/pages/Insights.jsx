import { useState } from "react";
import { ArticleCard, Closing, Filters, PageHead } from "../components/PageParts";
import { insights, insightCategories } from "../data/insights";

function Insights() {
  const [category, setCategory] = useState("all");
  const visible =
    category === "all"
      ? insights
      : insights.filter((a) => a.category === category);
  return (
    <main>
      <PageHead
        title="Field notes from the studio."
        lead="Practical writing on 3D configurators, CRM automation, and building web and mobile products people actually buy."
      />
      <section className="pg-block">
        <h2 className="visually-hidden">Articles</h2>
        <Filters
          label="Filter articles by topic"
          options={insightCategories}
          value={category}
          onChange={setCategory}
        />
        <div className="pg-articles">
          {visible.map((a, i) => (
            <ArticleCard key={a.slug} article={a} large={i === 0} />
          ))}
        </div>
      </section>
      <Closing
        title="Have a project in mind?"
        copy="Tell us what you’re building: an app, a configurator or an automated sales system."
      />
    </main>
  );
}

export default Insights;
