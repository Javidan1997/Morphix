// Checks every inner page: layout at each width, images, headings, redirects
// and both lead forms. Same setup as test-home.mjs. Requests are intercepted,
// so no customer record or email is created.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { insights } from "../../src/data/insights.js";
import { pageSeo } from "../../src/locales/seo.js";

const origin = "http://127.0.0.1:4185";
const routes = [
  "/services",
  "/work",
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
  args: process.env.CI_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
const errors = [];
const writes = [];
let failNext = false;

async function open(path) {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(path + " " + e.message));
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
  // The app must keep the page's own title, with and without the final slash.
  if (pageSeo.en[path]) assert.equal(await page.title(), pageSeo.en[path].title);
  await page.close();
}

const text = (page, selector) => page.$eval(selector, (n) => n.textContent);
const heading = (page, title) =>
  page.waitForFunction(
    (t) => document.querySelector("form h2")?.textContent.includes(t),
    {},
    title,
  );

try {
  const queue = [...routes];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) await checkRoute(queue.shift());
    }),
  );

  for (const old of ["/playground", "/templates"]) {
    const page = await open(old);
    assert.equal(new URL(page.url()).pathname, "/shopify-templates/");
    await page.close();
  }

  // Contact: contact details are required from any step, a failed save is
  // reported, and the retry reuses the same id.
  const contact = await open("/contact");
  const submit = "form .cs-primary";
  await contact.click(".pg-wizard li:nth-child(4) button");
  await contact.click(submit);
  await contact.waitForSelector("form [role=alert]");
  assert.match(await text(contact, "form h2"), /About you/);
  assert.equal(writes.length, 0);
  const inputs = await contact.$$("form input");
  await inputs[0].type("Sample Buyer");
  await inputs[1].type("buyer@example.com");
  await contact.click(submit);
  await heading(contact, "Your project");
  await contact.click("form fieldset button");
  await contact.click(submit);
  await heading(contact, "Scope");
  await contact.click("form fieldset:last-of-type button");
  await contact.click(submit);
  await contact.waitForSelector("form textarea");
  failNext = true;
  await contact.click(submit);
  await contact.waitForSelector("form [role=alert]");
  await contact.click(submit);
  await contact.waitForSelector(".cs-brief [role=status]");
  assert.equal(writes.length, 2);
  assert.equal(writes[0].id, writes[1].id);
  assert.equal(writes[1].source, "contact-wizard");
  assert.equal(writes[1].metadata.projectType, "web-app");
  assert.deepEqual(writes[1].metadata.platforms, ["zoho"]);

  const upwork = await open("/upwork");
  await upwork.type("form input", "Sample Buyer");
  await upwork.type("form input[type=email]", "buyer@example.com");
  await upwork.select("form select", "$5k–$15k");
  await upwork.type("form textarea", "A quote portal");
  await upwork.click(submit);
  await upwork.waitForSelector(".cs-brief [role=status]");
  assert.equal(writes[2].source, "upwork-landing-page");
  assert.match(writes[2].brief, /A quote portal/);

  assert.deepEqual(errors, []);
  console.log(
    `${routes.length} pages at 5 widths, images, headings, redirects, contact form and landing form passed.`,
  );
} finally {
  await browser.close();
}
