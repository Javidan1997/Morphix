// GitHub Pages serves each page from a folder, so /services redirects to
// /services/. Every link, canonical and sitemap entry uses the final address,
// which saves visitors and crawlers the redirect.
const FILES = /^\/(pergola-configurator$|shopify-templates\/|admin)/;

export function pageHref(to) {
  if (typeof to !== "string" || !to.startsWith("/")) return to;
  const [, path, rest] = to.match(/^([^?#]*)(.*)$/);
  if (path.endsWith("/") || /\.\w+$/.test(path) || FILES.test(path)) return to;
  return `${path}/${rest}`;
}
