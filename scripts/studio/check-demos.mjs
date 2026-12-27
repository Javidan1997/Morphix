// Checks for the AI assistant demo, the product film and the example projects.
// Run by test-pages.mjs, which passes in its page helpers.
import assert from "node:assert/strict";
import { exampleCases } from "../../src/data/caseStudies.js";
import { projects } from "../../src/data/projects.js";

/** The assistant shows its source, or hands over when it has none. */
export async function checkAssistant(open, text) {
  const page = await open("/services/ai-integration");
  const ask = (n) => page.click(`.as-ask button:nth-of-type(${n})`);
  await ask(2);
  assert.match(await text(page, ".as-ask-answer"), /ten years/);
  assert.equal(await text(page, ".as-ask .as-ok"), "Warranty, page 2");
  assert.equal((await page.$$(".as-ask li[data-match]")).length, 1);
  await ask(3);
  await page.waitForSelector(".as-ask .as-held");
  assert.equal((await page.$$(".as-ask li[data-match]")).length, 0);
  await page.close();
}

/** With reduced motion the film waits, and still follows shots and formats. */
export async function checkFilm(open, text) {
  const page = await open("/services/3d-product-animation");
  await page.$eval(".as-film", (n) => n.scrollIntoView());
  await page.waitForSelector(".as-film-set[data-stage=ready] canvas");
  await page.waitForSelector("[aria-label='Play the film']");
  await page.click(".as-film-shots li:nth-child(5) button");
  await page.waitForSelector(".as-film-set[data-night]");
  assert.match(await text(page, ".as-film-foot p"), /0:15 . 0:21/);
  await page.click(".as-film .pg-filters button:nth-child(3)");
  const [w, h] = await page.$eval(".as-film .cs-stage", (n) => [
    n.clientWidth,
    n.clientHeight,
  ]);
  assert.ok(Math.abs(w / h - 9 / 16) < 0.02, `Not 9:16: ${w} by ${h}`);
  await page.click("[aria-label='Play the film']");
  await page.waitForFunction(() =>
    /0:1[6-9]/.test(document.querySelector(".as-film-foot p").textContent),
  );
  await page.close();
}

/** Example projects and concepts always say that they are not client work. */
export async function checkExamples(open, text) {
  const work = await open("/work");
  const labelled = await work.$$eval(".pg-project", (all) =>
    all
      .filter((n) =>
        n.querySelector("small span")?.textContent.startsWith("Concept"),
      )
      .map((n) => n.querySelector("h3").textContent),
  );
  assert.deepEqual(
    labelled.sort(),
    projects
      .filter((p) => p.concept)
      .map((p) => p.name)
      .sort(),
  );
  await work.close();
  for (const { slug } of exampleCases) {
    const page = await open("/work/" + slug);
    assert.match(await text(page, ".as-example"), /not a client project/);
    await page.close();
  }
}
