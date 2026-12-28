// Checks the motion that the other tests switch off: page transitions, louvers,
// scroll-linked entrances and the mouse effects. Same setup as test-home.mjs.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";

const origin = "http://127.0.0.1:4185";
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: [
    "--enable-unsafe-swiftshader",
    // Reports a mouse on machines that have none.
    "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
    ...(process.env.CI_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
  ],
});
const errors = [];

async function open(path, width = 1280, height = 800) {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(path + " " + e.message));
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.origin === origin || u.protocol === "data:") return r.continue();
    return r.abort();
  });
  await page.setViewport({ width, height });
  await page.goto(origin + path, { waitUntil: "load" });
  await page.waitForSelector(".cs h1");
  return page;
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Slats never close over text, links or pictures of the section above, except
 * the full-size picture, and nothing is left half faded at the end. */
async function checkSeams(path, width) {
  const page = await open(path, width);
  const covered = await page.evaluate(() => {
    // Where everything ends up, not where it starts to move in.
    const still = document.createElement("style");
    still.textContent = "main * { animation: none !important }";
    document.head.append(still);
    const found = [];
    for (const strip of document.querySelectorAll(".cs-louvers")) {
      const box = strip.getBoundingClientRect();
      const before = strip.parentElement.previousElementSibling;
      if (!before) continue;
      const nodes = before.querySelectorAll(
        before.matches(".as-scene, .as-hero")
          ? "h2, p, a, small"
          : "h2, h3, p, a, li, small, img, button, figure, canvas",
      );
      for (const n of nodes) {
        const r = n.getBoundingClientRect();
        if (r.width && r.bottom > box.top + 2 && r.top < box.bottom)
          found.push(n.tagName + " " + n.textContent.slice(0, 30));
      }
    }
    still.remove();
    return found;
  });
  assert.deepEqual(covered, [], `${path} at ${width}: covered by louvers`);
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await pause(300);
  const faded = await page.evaluate(() =>
    [...document.querySelectorAll(".cs main :is(h2, h3, p, a, li, article)")]
      .filter((n) => {
        const r = n.getBoundingClientRect();
        if (!r.width || r.bottom < 0 || r.top > innerHeight) return false;
        return Number(getComputedStyle(n).opacity) < 0.99;
      })
      .map((n) => n.tagName + "." + n.className + n.textContent.slice(0, 30)),
  );
  assert.deepEqual(faded, [], `${path} at ${width}: still faded at the end`);
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  assert.ok(wide <= 0, `${path} at ${width}: scrolls sideways`);
  await page.close();
}

async function checkTurns() {
  const page = await open("/");
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    window.turns = [];
    document.startViewTransition = (update) => {
      const turn = start(update);
      turn.ready.then(
        () =>
          window.turns.push(
            document.getAnimations().map((a) => a.effect?.pseudoElement),
          ),
        () => {}, // skipped by the next click
      );
      return turn;
    };
    document
      .querySelector(".as-cards article:last-child")
      .scrollIntoView({ block: "center", behavior: "instant" });
  });
  await pause(300);
  // The case picture travels to the next page.
  await page.click(".as-cards article:last-child h3 a");
  await page.waitForFunction(() => location.pathname === "/work/meze-pos/");
  await page.waitForFunction(() => window.turns.length === 1);
  const parts = await page.evaluate(() => window.turns[0]);
  assert.ok(parts.includes("::view-transition-new(root)"));
  assert.ok(parts.includes("::view-transition-group(picture)"));
  await pause(1100);
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(
    await page.$eval("[data-picture]", (n) => n.style.viewTransitionName),
    "",
  );
  assert.match(await page.title(), /Meze/);
  // Two quick clicks end on the last page.
  await page.evaluate(() => {
    const links = document.querySelectorAll("header nav a");
    links[0].click();
    links[2].click();
  });
  await page.waitForFunction(() => location.pathname === "/about/");
  await pause(1200);
  assert.equal(await page.$$eval("main h1", (all) => all.length), 1);
  // Guides load from their own file.
  await page.goto(origin + "/insights/", { waitUntil: "load" });
  await page.waitForSelector(".pg-article-lead");
  await page.click(".pg-article-lead");
  await page.waitForSelector(".pg-read h1");
  await page.goBack();
  await page.waitForSelector(".pg-article-lead");
  // Opening in a new tab is left to the browser.
  const kept = await page.evaluate(() => {
    let prevented;
    addEventListener("click", (e) => {
      prevented = e.defaultPrevented;
      e.preventDefault();
    });
    document.querySelector(".pg-article-lead").dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
      }),
    );
    return prevented;
  });
  assert.equal(kept, false);
  await page.close();
}

async function checkMouse() {
  const page = await open("/");
  const over = async (selector) => {
    await page.$eval(selector, (n) =>
      n.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await pause(300);
    const box = await (await page.$(selector)).boundingBox();
    await page.mouse.move(box.x + box.width / 3, box.y + box.height / 3);
    await page.mouse.move(box.x + box.width / 3 + 4, box.y + box.height / 3);
    await pause(250);
    return page.$eval(".cs-cursor", (n) =>
      n.hasAttribute("data-on") ? n.textContent : "",
    );
  };
  assert.equal(await over(".as-cards article:last-child img"), "Read the case");
  assert.equal(await over(".as-switch button"), "");
  assert.equal(await over(".as-demos a img"), "Open demo");
  assert.equal(await over(".as-hero .cs-primary"), "");
  assert.notEqual(
    await page.$eval(".as-hero .cs-primary", (n) => n.style.translate),
    "",
  );
  // Letters grow bolder without moving anything.
  const size = () =>
    page.$eval(".pg-closing h2", (n) => {
      const r = n.getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height)];
    });
  const before = await size();
  await over(".pg-closing h2");
  await page.mouse.move(400, 402);
  await over(".pg-closing h2");
  const weights = await page.$$eval(".cs-letters i", (all) =>
    all.map((n) => Number(n.style.fontWeight || 480)),
  );
  assert.ok(Math.max(...weights) > 600, "letters react");
  const after = await size();
  assert.ok(Math.abs(after[0] - before[0]) <= 2, `width ${before} to ${after}`);
  assert.equal(after[1], before[1]);
  await page.close();
}

try {
  await Promise.all([checkTurns(), checkMouse()]);
  const paths = ["/", "/services", "/services/ai-integration", "/work"];
  paths.push("/work/pergolast", "/pricing", "/about", "/insights");
  paths.push("/insights/ai-integration-cost", "/shopify-templates");
  paths.push("/freelance", "/missing-page");
  const jobs = paths.flatMap((p) => [390, 1440].map((w) => [p, w]));
  await Promise.all(
    [0, 1, 2].map(async () => {
      for (let job; (job = jobs.shift());) await checkSeams(...job);
    }),
  );
  assert.deepEqual(errors, []);
  console.log("Motion checks passed");
} finally {
  await browser.close();
}
