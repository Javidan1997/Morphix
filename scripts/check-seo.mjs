// Checks the built site the way a crawler sees it, without running JavaScript:
// complete text, unique titles, matching canonicals, and links that do not
// redirect or break. Usage: npm run build && npm run check:seo
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const ORIGIN = "https://configuro.studio";
const problems = [];
const isFile = (p) => existsSync(p) && statSync(p).isFile();

/** The file GitHub Pages serves for a path, or null if it redirects or fails. */
function served(path) {
  const target = join(dist, decodeURIComponent(path));
  if (path.endsWith("/")) return isFile(join(target, "index.html")) ? join(target, "index.html") : null;
  if (isFile(target)) return target;
  if (isFile(`${target}.html`)) return `${target}.html`;
  return null;
}
const pick = (html, re) => html.match(re)?.[1];

const paths = [...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)/g)].map((m) => m[1].slice(ORIGIN.length));
const seen = { title: new Map(), description: new Map() };
for (const path of paths) {
  const say = (text) => problems.push(`${path}: ${text}`);
  const file = served(path);
  if (!file) {
    say("listed in the sitemap but redirects or is missing");
    continue;
  }
  const html = readFileSync(file, "utf8");
  const found = {
    title: pick(html, /<title>([^<]*)/),
    description: pick(html, /<meta\s+name="description"\s+content="([^"]*)/),
  };
  for (const [kind, value] of Object.entries(found)) {
    if (!value) say(`no ${kind}`);
    else if (seen[kind].has(value)) say(`same ${kind} as ${seen[kind].get(value)}`);
    seen[kind].set(value, path);
  }
  if (pick(html, /<link rel="canonical" href="([^"]*)/) !== ORIGIN + path) say("canonical does not match its address");
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/.test(html)) say("noindex page in the sitemap");
  for (const [, data] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(data);
  const image = pick(html, /<meta\s+property="og:image"\s+content="([^"]*)/);
  if (image?.startsWith(ORIGIN) && !served(image.slice(ORIGIN.length))) say("share image is missing");

  // Interactive demos and concept stores have their own layouts.
  if (/^\/(templates|twincore|shopify-templates\/.)/.test(path)) continue;
  const body = html.slice(html.indexOf("<body"));
  if (found.title.length > 80) say("title is too long");
  if (body.split("<h1").length !== 2) say("needs exactly one h1");
  const words = body.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).length;
  if (words < 120) say(`only ${words} words of text`);
  for (const [, href] of body.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (!served(href)) say(`link to ${href} redirects or is broken`);
}
if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
console.log(`${paths.length} pages: text, titles, descriptions, canonicals, structured data, images and links passed.`);
