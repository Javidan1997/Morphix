import { useEffect, useRef, useState } from "react";

/**
 * Plays a demo's CSS animation once it scrolls into view. The markup is
 * complete without JavaScript, and with reduced motion it simply stays "done".
 */
export function useRun() {
  const [run, setRun] = useState("done");
  const box = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting)
          return setRun((r) => (r === "done" ? "wait" : r));
        setRun("play");
        watcher.disconnect();
      },
      { threshold: 0.35 },
    );
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  return [box, run, setRun];
}
