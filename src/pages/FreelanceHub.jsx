import { Link } from "../components/SiteLink";
import { Arrow, Closing, PageHead } from "../components/PageParts";
import { platformOrder, platformPages } from "../data/platformPages";

const slugs = platformOrder.filter((slug) => slug !== "shopify");

function FreelanceHub() {
  return (
    <main>
      <PageHead
        title="Hire us where you already work."
        lead="Choose where the conversation started. Each page explains the delivery model, scope format and review rhythm that fit that marketplace."
      />
      <section className="pg-block pg-links">
        {slugs.map((slug) => (
          <Link to={`/${slug}`} key={slug}>
            <h2>{platformPages[slug].platform}</h2>
            <p>{platformPages[slug].headline}</p>
            <Arrow />
          </Link>
        ))}
      </section>
      <Closing
        title="Looking for a Shopify specialist?"
        copy="Store strategy, theme engineering, custom apps, migration and performance in one dedicated commerce build."
        to="/shopify"
        label="Explore Shopify services"
      />
    </main>
  );
}

export default FreelanceHub;
