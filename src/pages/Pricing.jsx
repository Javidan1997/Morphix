import { Accordion, Closing, PageHead, Tiers } from "../components/PageParts";

function Pricing({ content }) {
  const { pricingPage } = content;
  return (
    <main>
      <PageHead title={pricingPage.headline} lead={pricingPage.copy} />
      <section className="pg-block">
        <h2 className="visually-hidden">Ways to work together</h2>
        <Tiers pricing={pricingPage} />
      </section>
      <section className="cs-services">
        <div>
          <h2>Common questions</h2>
        </div>
        <div>
          <Accordion items={pricingPage.faq.map((f) => [f.q, f.a])} />
        </div>
      </section>
      <Closing
        title="Ready to get started?"
        copy="Tell us about your project and we’ll scope it together."
      />
    </main>
  );
}

export default Pricing;
