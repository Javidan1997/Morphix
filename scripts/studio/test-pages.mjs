// Checks every inner page: layout at each width, images, headings, redirects,
// the service tabs, the demos and both lead forms. Same setup as test-home.mjs.
// Requests are intercepted, so no customer record or email is created.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { caseStudies } from "../../src/data/caseStudies.js";
import { insights } from "../../src/data/insights.js";
import { servicePages } from "../../src/data/servicePages.js";
import { upworkReviews } from "../../src/data/upwork.js";
import { pageSeo } from "../../src/locales/seo.js";
import { checkAssistant, checkExamples, checkFilm } from "./check-demos.mjs";

const origin = "http://127.0.0.1:4185";
const routes = [
  "/services",
  ...servicePages.map((s) => `/services/${s.slug}`),
  "/work",
  ...caseStudies.map((c) => `/work/${c.slug}`),
  "/pricing",
  "/about",
  "/contact",
  "/insights",
  ...insights.map((a) => `/insights/${a.slug}`),
  "/shopify-templates",
  "/portal",
  "/freelance",
  "/upwork",
  "/freelancer",
  "/fiverr",
  "/toptal",
  "/shopify",
  "/missing-page",
];
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: [
    "--enable-unsafe-swiftshader", // lets the 3D scene run without a GPU
    ...(process.env.CI_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
  ],
});
const errors = [];
const writes = [];
const crm = [];
const reviews = upworkReviews.map((r) => r.quote).join("\n");
let failNext = false;

async function open(path) {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(path + " " + e.message));
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.origin === origin || u.protocol === "data:") return r.continue();
    if (u.origin !== "https://lead-test.invalid") return r.abort();
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers":
        "apikey,authorization,content-type,prefer",
      "Access-Control-Allow-Methods": "POST,OPTIONS",
    };
    if (r.method() === "OPTIONS") return r.respond({ status: 204, headers });
    let status = 200;
    if (u.pathname === "/rest/v1/configuro_inquiries") {
      writes.push(JSON.parse(r.postData()));
      status = failNext ? 503 : 201;
      failNext = false;
    }
    if (u.pathname === "/functions/v1/erpnext-sync")
      crm.push(JSON.parse(r.postData()));
    return r.respond({ status, headers, body: status === 201 ? "" : "{}" });
  });
  await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".cs h1");
  return page;
}

async function checkRoute(path) {
  const page = await open(path);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewport({ width, height: 900 });
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll(".cs *")]
        .filter((n) => {
          const r = n.getBoundingClientRect();
          return (
            !n.closest(".visually-hidden, .pg-table") && // tables scroll sideways
            (r.right > innerWidth + 2 || r.left < -2)
          );
        })
        .map((n) => n.tagName + "." + n.className),
    );
    assert.deepEqual(bad, [], `${path} ${width} overflow: ${bad}`);
  }
  const broken = await page.evaluate(async () => {
    const images = [...document.images];
    for (const img of images) img.loading = "eager";
    await Promise.allSettled(images.map((img) => img.decode()));
    return images.filter((i) => !i.naturalWidth).map((i) => i.src);
  });
  assert.deepEqual(broken, [], path + " broken images");
  assert.equal(await page.$$eval("h1", (all) => all.length), 1, path + " h1");
  // Shortened quotes must still be the client's own words.
  const quotes = await page.$$eval(".as-quote blockquote", (all) =>
    all.map((x) => x.textContent.slice(1, -1)),
  );
  for (const quote of quotes)
    assert.ok(reviews.includes(quote), path + " not in a review: " + quote);
  // The app must keep the page's own title, with and without the final slash.
  if (pageSeo.en[path])
    assert.equal(await page.title(), pageSeo.en[path].title);
  await page.close();
}

const text = (page, selector) => page.$eval(selector, (n) => n.textContent);

async function checkRedirects() {
  for (const old of ["/playground", "/templates"]) {
    const page = await open(old);
    assert.equal(new URL(page.url()).pathname, "/shopify-templates/");
    await page.close();
  }
}

/** Links open their own tab, and the arrow keys move between tabs. */
async function checkServices() {
  const page = await open("/services#quotes");
  await page.waitForSelector("#panel-quotes:not([hidden]) .cs-sample");
  await page.click(".cs-flow button");
  assert.match(await text(page, ".cs-ticket"), /5 × 4 m, white/);
  await page.focus("#tab-quotes");
  await page.keyboard.press("ArrowDown");
  await page.waitForSelector("#panel-data:not([hidden]) .as-feed");
  const open_ = await page.$$("[role=tabpanel]:not([hidden])");
  assert.equal(open_.length, 1);
  await page.click(".as-feed .as-count button:last-child");
  assert.match(await text(page, ".as-feed-markets dl > div"), /130 pcs/);
  await page.click(".as-check input");
  await page.waitForSelector(".as-held");
  await page.close();
}

async function checkOrdering() {
  const page = await open("/work/meze-pos");
  await page.click(".as-pos-menu button:nth-child(4)");
  assert.equal(await text(page, ".as-ticket .as-sum strong"), "$29.50");
  await page.click(".as-ticket .cs-primary");
  await page.waitForSelector(".as-ticket .as-ok");
  await page.close();
}

const submit = "form .cs-primary";

/**
 * Topic and notes come from the link. Incomplete briefs are stopped, a failed
 * save is reported, and the retry reuses the same id.
 */
async function checkContact() {
  const page = await open(
    "/contact?topic=shopify&notes=Our+store&utm_source=instagram&secret=ignore",
  );
  const value = (name) => page.$eval(`[name=${name}]`, (n) => n.value);
  assert.equal(await value("service"), "2");
  assert.equal(await value("brief"), "Our store");
  await page.click(submit);
  assert.equal(writes.length, 0);
  await page.type("[name=fullName]", "Sample Buyer");
  await page.type("[name=email]", "buyer@example.com");
  await page.type("[name=brief]", " needs to move");
  failNext = true;
  await page.click(submit);
  await page.waitForSelector("form [role=alert]");
  assert.match(await value("brief"), /needs to move/);
  assert.equal(crm.length, 0);
  await page.click(submit);
  await page.waitForSelector(".as-contact [role=status]");
  await page.waitForNetworkIdle();
  assert.equal(crm.length, 1);
  assert.equal(writes.length, 2);
  assert.equal(writes[0].id, writes[1].id);
  // This source triggers the email alert in the database.
  assert.equal(writes[1].source, "home-form");
  assert.equal(writes[1].metadata.projectType, "Shopify & ecommerce");
  assert.deepEqual(writes[1].metadata.attribution, { utm_source: "instagram" });
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  assert.ok(!stored.includes("buyer@example.com"));
  await page.close();
}

async function checkLanding() {
  const page = await open("/upwork");
  await page.type("form input", "Sample Buyer");
  await page.type("form input[type=email]", "buyer@example.com");
  await page.select("form select", "$5k–$15k");
  await page.type("form textarea", "A quote portal");
  await page.click(submit);
  await page.waitForSelector(".cs-brief [role=status]");
  assert.equal(writes[2].source, "upwork-landing-page");
  assert.match(writes[2].brief, /A quote portal/);
  await page.close();
}

try {
  const queue = [...routes];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) await checkRoute(queue.shift());
    }),
  );
  await checkRedirects();
  await checkServices();
  await checkOrdering();
  await checkAssistant(open, text);
  await checkFilm(open, text);
  await checkExamples(open, text);
  await checkContact();
  await checkLanding();
  assert.deepEqual(errors, []);
  console.log(
    `${routes.length} pages at 5 widths, images, headings, quotes, redirects, service tabs, demos, contact form and landing form passed.`,
  );
} finally {
  await browser.close();
}
