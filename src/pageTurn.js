// Turns the page with the browser's View Transitions. The new page opens like
// louvers over the old one, and the picture that was clicked travels to its
// place at the top of the next page. Styles are in pages/motion.css.
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Guides are a separate file. Fetching it on hover keeps the turn smooth. */
export const loadArticle = () => import("./pages/InsightArticle");

let arrived = null;
/** Called once the next page is in the document and scrolled into place. */
export const pageArrived = () => arrived?.();

export const canTurn = () => Boolean(document.startViewTransition) && !calm();

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** A page in its own file shows up a moment after the address changes. */
function content() {
  if (document.querySelector("main h1")) return null;
  return new Promise((done) => {
    const watcher = new MutationObserver(() => {
      if (!document.querySelector("main h1")) return;
      watcher.disconnect();
      done();
    });
    watcher.observe(document.body, { childList: true, subtree: true });
  });
}

function pictureOf(link) {
  const card = link.closest("article:not(.pg-read)") || link;
  const picture = card.querySelector(".as-card-photo, img");
  if (!picture) return null;
  const { top, bottom } = picture.getBoundingClientRect();
  return bottom > 0 && top < innerHeight ? picture : null;
}

export function turnPage(go, link) {
  const from = pictureOf(link);
  let to = null;
  if (from) from.style.viewTransitionName = "picture";
  const turn = document.startViewTransition(async () => {
    const commit = new Promise((done) => {
      arrived = done;
    });
    go();
    await Promise.race([commit.then(content), wait(1500)]);
    arrived = null;
    if (!from) return;
    from.style.viewTransitionName = "";
    to = document.querySelector("[data-picture]");
    if (to) to.style.viewTransitionName = "picture";
  });
  const clear = () => {
    if (to) to.style.viewTransitionName = "";
  };
  turn.finished.then(clear, clear);
  // Rejects when a second click skips the animation. The page still changes.
  turn.ready.catch(() => {});
}
