// Run against a local preview built with the dummy variables in the example.
// External requests are blocked.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { upworkOffers, upworkReviews } from "../../src/data/upwork.js";
const origin = "http://127.0.0.1:4185";
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: [
    "--enable-unsafe-swiftshader", // lets the 3D scene run without a GPU
    ...(process.env.CI_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
  ],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  const text = (selector) => page.$eval(selector, (n) => n.textContent);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.origin === origin || u.protocol === "data:") return r.continue();
    return r.abort();
  });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.goto(origin + "/");
  await page.waitForSelector(".cs");
  for (const w of [320, 390, 768, 1024, 1280, 1536]) {
    await page.setViewport({ width: w, height: 900 });
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll(".cs *")]
        .filter((n) => {
          // Zoomed on purpose, inside a frame that hides the rest.
          if (n.matches(".as-room-view > img")) return false;
          const r = n.getBoundingClientRect();
          return r.right > innerWidth + 2 || r.left < -2;
        })
        .map((n) => n.tagName + "." + n.className),
    );
    assert.deepEqual(bad, [], w + " overflow: " + bad);
  }
  await page.setViewport({ width: 390, height: 844 });
  await page.click(".cs-menu");
  await page.waitForSelector("header nav[data-open=true]");
  assert.equal(await page.$$eval("header nav a", (all) => all.length), 7);
  await page.keyboard.press("Escape");
  await page.waitForSelector("header nav[data-open=false]");

  // Configurator: the scene starts, and the controls change the page state.
  await page.$eval("#configurator", (x) => x.scrollIntoView());
  await page.waitForSelector('.as-config-panel[data-stage="ready"] canvas');
  await page.click(".cs-swatches label:nth-of-type(2) input");
  assert.equal(await text(".cs-swatches output"), "White");
  const before = await text(".as-price strong");
  await page.focus(".cs-console input[type=range]");
  await page.keyboard.press("End");
  assert.equal(await text(".cs-knob output"), "6.5 m");
  assert.equal(await text(".cs-dim"), "6.5 m");
  assert.notEqual(await text(".as-price strong"), before);
  await page.click(".cs-switches button:nth-child(2)");
  await page.waitForSelector(".as-config-panel[data-night]");
  const send = new URL(await page.$eval(".as-flow a", (a) => a.href));
  assert.equal(send.pathname, "/contact/");
  assert.match(send.searchParams.get("notes"), /6\.5 × 3\.6 m, white/);

  // Work cards: the time switch, and links to the three case studies.
  await page.click(".as-switch button:nth-child(2)");
  await page.waitForSelector(".as-day[data-evening]");
  assert.deepEqual(
    await page.$$eval(".as-cards h3 a", (all) => all.map((a) => a.pathname)),
    ["/work/pergolast/", "/work/product-feed/", "/work/meze-pos/"],
  );

  // Showroom: the order made at the first stop reaches the other two.
  await page.click(".as-samples label:nth-child(2) input");
  await page.click(".as-count button:last-child");
  assert.equal(await text(".as-room-card .as-sum strong"), "$810");
  await page.click(".as-stops > div:nth-child(2) button");
  await page.waitForSelector('[data-stop="1"] .as-mail');
  assert.match(await text(".as-mail"), /15 slate panels/);
  assert.equal(await text(".as-room-card .as-sum strong"), "$810");
  await page.click(".as-stops > div:nth-child(3) button");
  await page.waitForSelector('[data-stop="2"] .as-sync');
  assert.match(await text(".as-sync dd"), /120 105/);

  // Upwork: every review is shown, and each offer opens its own listing.
  assert.deepEqual(
    await page.$$eval(".cs-reviews blockquote", (all) =>
      all.map((x) => x.textContent),
    ),
    upworkReviews.map((r) => `“${r.quote}”`),
  );
  for (const [i, offer] of upworkOffers.entries()) {
    await page.click(`.cs-hire .pg-filters button:nth-child(${i + 1})`);
    const last = offer.packages.length;
    await page.click(`.cs-hire label:nth-of-type(${last}) input`);
    assert.equal(
      await page.$eval(".cs-hire .cs-primary", (a) => a.href),
      offer.url,
    );
    assert.equal(
      await text(".cs-hire-total strong"),
      "$" + offer.packages[last - 1][1].toLocaleString("en-US"),
    );
  }

  // Shortened quotes elsewhere on the page must still be the client's words.
  const full = upworkReviews.map((r) => r.quote).join("\n");
  for (const quote of await page.$$eval(".as-quote blockquote", (all) =>
    all.map((x) => x.textContent.slice(1, -1)),
  ))
    assert.ok(full.includes(quote), "Not in a review: " + quote);
  assert.deepEqual(errors, []);
  console.log(
    "6 viewport checks, menu, live configurator, work cards, showroom, Upwork reviews and offers passed.",
  );
} finally {
  await browser.close();
}
