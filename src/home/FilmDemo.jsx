import { useEffect, useRef, useState } from "react";
import { Photo } from "../components/PageParts";
import { PlayIcon } from "./Configurator";

// Each shot: how long it lasts, what the product does, and where the camera is.
const SHOTS = [
  {
    name: "The full product",
    seconds: 4,
    set: { roof: 0, finish: "ral7016", glass: false, night: false },
    view: { angle: 0.95, lift: 0.16, zoom: 0.86, y: 1.04, drift: -0.08 },
  },
  {
    name: "The louvers turn",
    seconds: 4,
    set: { roof: 80 },
    view: { angle: 0.5, lift: 0.55, zoom: 0.62, y: 2.1, drift: 0.05 },
  },
  {
    name: "The glass closes",
    seconds: 4,
    set: { glass: true, roof: 35 },
    view: { angle: -0.72, lift: 0.14, zoom: 0.78, y: 1.2, drift: 0.05 },
  },
  {
    name: "A second finish",
    seconds: 3.5,
    set: { finish: "ral9016" },
    view: { angle: 0.62, lift: 0.3, zoom: 0.86, y: 1.1, drift: -0.05 },
  },
  {
    name: "Evening falls",
    seconds: 5.5,
    set: { night: true, roof: 55 },
    view: { angle: 0.3, lift: 0.2, zoom: 1.02, y: 1.04, drift: 0.06 },
  },
];
const LENGTH = SHOTS.reduce((sum, shot) => sum + shot.seconds, 0);
const startOf = (index) =>
  SHOTS.slice(0, index).reduce((sum, shot) => sum + shot.seconds, 0);
// Everything the product looks like once a shot has played.
const stateAt = (index) =>
  Object.assign({ width: 4.5 }, ...SHOTS.slice(0, index + 1).map((s) => s.set));
const FORMATS = [
  ["Website", "16 / 9"],
  ["Feed", "1 / 1"],
  ["Story", "9 / 16"],
];
const clock = (s) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

/** A short product film, played live from the configurator's own 3D model. */
export default function FilmDemo() {
  const [ready, setReady] = useState("loading");
  const [playing, setPlaying] = useState(false);
  const [shot, setShot] = useState(0);
  const [format, setFormat] = useState(0);
  const host = useRef(null);
  const stage = useRef(null);
  const time = useRef(0);
  const bars = useRef([]);
  const readout = useRef(null);

  const paint = () => {
    SHOTS.forEach(({ seconds }, i) => {
      const part = (time.current - startOf(i)) / seconds;
      bars.current[i]?.style.setProperty("--p", Math.min(1, Math.max(0, part)));
    });
    if (readout.current) readout.current.textContent = clock(time.current);
  };
  const cutTo = (index, still = false) => {
    time.current = startOf(index);
    setShot(index);
    // Start from the shots before and move on from there. A paused film shows
    // the finished shot instead.
    stage.current?.set(stateAt(still ? index : Math.max(0, index - 1)), {
      instant: true,
    });
    if (!still) stage.current?.set(SHOTS[index].set);
    stage.current?.shoot(SHOTS[index].view);
    paint();
  };

  useEffect(() => {
    let live = true;
    if (innerWidth < 620) setFormat(1);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { PergolaStage } = await import("./stage");
          if (!live) return;
          stage.current = new PergolaStage(host.current, {
            state: stateAt(0),
            still,
            view: SHOTS[0].view,
            labels: {},
            onError: () => setReady("failed"),
          });
          setReady("ready");
          setPlaying(!still);
        } catch (error) {
          console.warn("The film demo could not start", error);
          if (live) setReady("failed");
        }
      },
      { rootMargin: "200px" },
    );
    near.observe(host.current);
    return () => {
      live = false;
      near.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    stage.current?.roll(playing);
    if (!playing) return;
    let frame;
    let last = performance.now();
    let current = shot;
    const tick = (now) => {
      const step = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (stage.current?.visible) {
        time.current += step;
        const ends = startOf(current) + SHOTS[current].seconds;
        if (time.current >= ends) {
          current = (current + 1) % SHOTS.length;
          cutTo(current);
        } else paint();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Picking a shot restarts the clock from there.
  }, [playing, shot]);

  return (
    <div className="as-film">
      <div
        className="as-film-set"
        data-stage={ready}
        data-night={shot === SHOTS.length - 1 || undefined}
      >
        <div
          className="cs-stage"
          ref={host}
          role="img"
          aria-label="Short animated film of a louvered pergola"
          style={{ "--format": FORMATS[format][1] }}
        >
          <Photo name="terrace" />
          {ready === "ready" && (
            <>
              <p className="as-film-title" key={shot}>
                {SHOTS[shot].name}
              </p>
              <button
                type="button"
                className="cs-play"
                aria-label={playing ? "Pause the film" : "Play the film"}
                onClick={() => setPlaying(!playing)}
              >
                <PlayIcon playing={playing} />
              </button>
            </>
          )}
        </div>
      </div>
      <ol className="as-film-shots">
        {SHOTS.map(({ name, seconds }, i) => (
          <li key={name} style={{ flexGrow: seconds }}>
            <button
              type="button"
              aria-current={shot === i ? "step" : undefined}
              disabled={ready !== "ready"}
              ref={(node) => {
                bars.current[i] = node;
              }}
              onClick={() => cutTo(i, !playing)}
            >
              <span>Shot {i + 1}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>
      <div className="as-film-foot">
        <p>
          <span ref={readout}>{clock(0)}</span> / {clock(LENGTH)}
        </p>
        <div className="pg-filters" role="group" aria-label="Film format">
          {FORMATS.map(([label, ratio], i) => (
            <button
              type="button"
              key={label}
              aria-pressed={format === i}
              onClick={() => setFormat(i)}
            >
              {label} {ratio.replaceAll(" ", "").replace("/", ":")}
            </button>
          ))}
        </div>
      </div>
      <p className="as-room-note">
        Played live in your browser from the same 3D model as our pergola
        configurator.
      </p>
    </div>
  );
}
