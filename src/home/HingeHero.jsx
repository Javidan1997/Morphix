import { useEffect, useRef, useState } from "react";
import { Upwork } from "../components/Upwork";
import { SiteHeader } from "../components/SiteChrome";

export default function HingeHero({ t }) {
  const photo = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop;
    const leave = new AbortController();
    import("./hinge")
      .then(({ startHinge }) =>
        startHinge(canvas.current, photo.current, leave.signal),
      )
      .then((end) => {
        if (leave.signal.aborted) return end?.();
        stop = end;
        setLive(Boolean(end));
      })
      .catch((error) => console.warn("The hero stays a still image", error));
    return () => {
      leave.abort();
      stop?.();
    };
  }, []);
  return (
    <section className="as-hero" data-live={live || undefined}>
      <div className="as-hinge">
        <img
          ref={photo}
          src="/studio/astra/hinge-1942.avif"
          alt=""
          width="1942"
          height="809"
          fetchPriority="high"
        />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <SiteHeader />
      <div className="as-hero-copy">
        <h1>{t.title}</h1>
        <p>{t.description}</p>
        <div className="cs-buttons">
          <a className="cs-primary" href="#work">
            {t.explore}
          </a>
          <Upwork />
        </div>
      </div>
    </section>
  );
}
