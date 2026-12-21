// Run against a local preview built with the dummy variables in the example.
// External requests are intercepted. No customer record or email is created.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:4185";
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: process.env.CI_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5500);
  const writes = [],
    crm = [],
    errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setRequestInterception(true);
  page.on("request", async (r) => {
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
    if (u.pathname === "/rest/v1/configuro_inquiries") {
      writes.push(JSON.parse(r.postData()));
      return r.respond({
        status: writes.length === 1 ? 503 : 201,
        headers,
        body: "",
      });
    }
    if (u.pathname === "/functions/v1/erpnext-sync") {
      crm.push(JSON.parse(r.postData()));
      return r.respond({ status: 200, headers, body: "{}" });
    }
    return r.abort();
  });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.goto(
    origin + "/?utm_source=instagram&utm_campaign=pergola&secret=ignore",
  );
  await page.waitForSelector(".cs");
  for (const w of [320, 390, 768, 1024, 1280, 1536]) {
    await page.setViewport({ width: w, height: 900 });
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll(".cs *")]
        .filter((n) => {
          const r = n.getBoundingClientRect();
          return r.right > innerWidth + 2 || r.left < -2;
        })
        .map((n) => n.tagName + "." + n.className),
    );
    assert.deepEqual(bad, [], w + " overflow: " + bad);
  }
  await page.setViewport({ width: 390, height: 844 });
  await page.click(".cs-menu");
  await page.waitForSelector("nav[data-open=true]");
  assert.equal(await page.$$eval("nav a", (all) => all.length), 7);
  await page.keyboard.press("Escape");
  await page.waitForSelector("nav[data-open=false]");
  await page.click(".cs-row:nth-child(3) button");
  await page.waitForSelector(".cs-row:nth-child(3) p", { visible: true });
  await page.waitForSelector(".cs-row:nth-child(1) p", { hidden: true });
  await page.click('[aria-label="Finish"] button:nth-child(2)');
  await page.waitForSelector('.cs-try > img[src*="atmosphere-white"]');
  await page.click(".cs-spot-1 button");
  await page.waitForSelector("#spot-1", { visible: true });
  await page.waitForSelector("#spot-0", { hidden: true });
  await page.click(".cs-flow button");
  await page.click(".cs-flow a");
  assert.equal(await page.$eval("[name=service]", (el) => el.value), "0");
  assert.match(
    await page.$eval(".cs-ticket", (x) => x.textContent),
    /5 × 4 m · White/,
  );
  await page.click(".cs-control button:last-child");
  assert.equal(
    await page.$eval(".cs-control a", (a) => a.pathname),
    "/pergola-configurator",
  );
  await page.click(".cs-control button:first-of-type");
  assert.equal(
    await page.$eval(".cs-control a", (a) => a.pathname),
    "/shopify-templates/maison-08",
  );
  await page.click('.cs-buttons a[href="#brief"]');
  await page.click(".cs form button");
  assert.equal(writes.length, 0);
  await page.type("[name=fullName]", "Sample Buyer");
  await page.type(".cs [name=email]", "buyer@example.com");
  await page.select("[name=service]", "2");
  await page.type("[name=brief]", "A quote for a custom store");
  await page.click(".cs form button");
  await page.waitForSelector(".cs [role=alert]");
  assert.equal(
    await page.$eval("[name=brief]", (x) => x.value),
    "A quote for a custom store",
  );
  assert.equal(crm.length, 0);
  await page.click(".cs form button");
  await page.waitForSelector(".cs [role=status]");
  await page.waitForNetworkIdle();
  assert.equal(crm.length, 1);
  assert.equal(writes[0].id, writes[1].id);
  assert.equal(writes[1].source, "home-form");
  assert.equal(writes[1].metadata.projectType, "Shopify & ecommerce");
  assert.deepEqual(writes[1].metadata.attribution, {
    utm_source: "instagram",
    utm_campaign: "pergola",
  });
  assert.ok(
    !(await page.evaluate(() =>
      JSON.stringify(localStorage).includes("buyer@example.com"),
    )),
  );
  assert.deepEqual(errors, []);
  console.log(
    "6 viewport checks, menu, hotspots, option preview, quote example, carousel, services, invalid input, failure, retry, attribution, storage and CRM passed.",
  );
} finally {
  await browser.close();
}
