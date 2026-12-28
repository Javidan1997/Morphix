import { useEffect, useRef, useState } from "react";
import { Arrow } from "../components/PageParts";
import { Upwork } from "../components/Upwork";
import { Link } from "../components/SiteLink";
import { illustrativeEstimate } from "../pergola/configModel";

const START = {
  width: 4.5,
  roof: 35,
  finish: "ral7016",
  glass: false,
  night: false,
};
const FINISHES = [
  ["ral7016", "Anthracite", "#383e42"],
  ["ral9016", "White", "#f1f1ec"],
  ["ral9006", "Aluminium", "#a5a5a5"],
  ["ral1015", "Ivory", "#e6d2b5"],
];
// What the scene does by itself until someone touches it.
const DEMO = [
  { roof: 80 },
  { width: 6.3 },
  { finish: "ral9016", roof: 20 },
  { glass: true },
  { night: true, roof: 55 },
  { width: 4.5 },
  { finish: "ral7016", glass: false },
  { night: false, roof: 35 },
];
const finishName = (id) => FINISHES.find(([key]) => key === id)[1];
const price = ({ width }) => {
  const { total } = illustrativeEstimate({
    width,
    depth: 3.6,
    height: 2.6,
    led: "warm",
    sides: { front: "none", right: "none", rear: "sliding", left: "sliding" },
  });
  return "$" + total.toLocaleString("en-US");
};
const show = {
  width: (v) => v.toFixed(1) + " m",
  roof: (v) => Math.round(v) + "°",
};

export default function Configurator({ t, head = true }) {
  const [state, setState] = useState(START);
  const [ready, setReady] = useState("loading");
  const [auto, setAuto] = useState(false);
  const host = useRef(null);
  const stage = useRef(null);
  const step = useRef(0);
  const refs = useRef({});
  const keep = (name) => (node) => {
    refs.current[name] = node;
  };

  // Sliders and readouts follow the animation frame by frame, outside React.
  const paint = (key, value) => {
    const input = refs.current[key + "Input"];
    if (input) {
      input.value = value;
      const { min, max } = input;
      input.style.setProperty(
        "--fill",
        ((value - min) / (max - min)) * 100 + "%",
      );
    }
    for (const name of [key + "Out", key + "Label"])
      if (refs.current[name]) refs.current[name].textContent = show[key](value);
  };

  useEffect(() => {
    let live = true;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = async () => {
      try {
        const { PergolaStage } = await import("./stage");
        if (!live) return;
        stage.current = new PergolaStage(host.current, {
          state: START,
          still,
          labels: {
            width: refs.current.widthLabel,
            depth: refs.current.depthLabel,
          },
          onValue: paint,
          onError: () => setReady("failed"),
        });
        setReady("ready");
        setAuto(!still);
      } catch (error) {
        console.warn("The 3D scene could not start", error);
        if (live) setReady("failed");
      }
    };
    paint("width", START.width);
    paint("roof", START.roof);
    // three.js is large, so it waits until the panel is close.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        load();
      },
      { rootMargin: "300px" },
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
    stage.current?.setSway(auto);
    if (!auto) return;
    const next = () => {
      // Hold the demo while the panel is out of view or the tab is hidden.
      if (!stage.current?.visible || document.hidden) return;
      const patch = DEMO[step.current++ % DEMO.length];
      stage.current.set(patch);
      setState((s) => ({ ...s, ...patch }));
    };
    let loop;
    const wait = setTimeout(
      () => {
        next();
        loop = setInterval(next, 3400);
      },
      step.current ? 500 : 3300,
    );
    return () => {
      clearTimeout(wait);
      clearInterval(loop);
    };
  }, [auto]);

  const change = (patch) => {
    setAuto(false);
    setState((s) => ({ ...s, ...patch }));
    stage.current?.set(patch);
  };
  const slide = (key) => (e) => {
    const value = Number(e.target.value);
    setAuto(false);
    setState((s) => ({ ...s, [key]: value }));
    if (key === "roof") {
      stage.current?.set({});
      stage.current?.setRoof(value, { quick: true });
      stage.current?.wake();
    } else stage.current?.set({ [key]: value }, { instant: true });
    paint(key, value);
  };

  const slider = (key, label, min, max, stepBy) => (
    <label className="cs-knob">
      <span>
        {label} <output ref={keep(key + "Out")}>{show[key](START[key])}</output>
      </span>
      <input
        ref={keep(key + "Input")}
        type="range"
        min={min}
        max={max}
        step={stepBy}
        defaultValue={START[key]}
        onChange={slide(key)}
      />
    </label>
  );

  const summary = `${state.width.toFixed(1)} × 3.6 m, ${finishName(state.finish).toLowerCase()}, louvres at ${state.roof}°, ${state.glass ? "glass closed" : "glass open"}`;
  const notes = `I tried the pergola demo on your site: ${summary}. I want something similar for `;

  return (
    <section className="as-config" id="configurator">
      {head && (
        <div className="as-config-copy">
          <h2>{t.config.title}</h2>
          <p>{t.config.copy}</p>
          <div className="cs-buttons">
            <Link className="cs-primary" to="/contact?topic=configurators">
              {t.config.action}
            </Link>
            <Upwork />
          </div>
        </div>
      )}
      <div
        className="as-config-panel"
        data-night={state.night || undefined}
        data-stage={ready}
      >
        <div
          className="cs-stage"
          ref={host}
          role="img"
          aria-label={t.stage.alt}
          data-cursor={ready === "ready" ? "Drag to turn" : undefined}
          onPointerDown={() => setAuto(false)}
        >
          <img
            src="/studio/astra/terrace-712.avif"
            alt=""
            loading="lazy"
            width="712"
            height="413"
          />
          <span className="cs-dim" aria-hidden="true" ref={keep("widthLabel")}>
            {show.width(START.width)}
          </span>
          <span className="cs-dim" aria-hidden="true" ref={keep("depthLabel")}>
            3.6 m
          </span>
          {ready === "ready" && (
            <button
              type="button"
              className="cs-play"
              aria-label={auto ? t.stage.pause : t.stage.play}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setAuto(!auto)}
            >
              <PlayIcon playing={auto} />
            </button>
          )}
        </div>
        {ready !== "failed" && (
          <div
            className="cs-console"
            role="group"
            aria-label={t.stage.controls}
          >
            {slider("width", t.stage.width, 3, 6.5, 0.1)}
            {slider("roof", t.stage.roof, 0, 90, 5)}
            <div
              className="cs-knob cs-swatches"
              role="radiogroup"
              aria-label={t.stage.finish}
            >
              <span>
                {t.stage.finish} <output>{finishName(state.finish)}</output>
              </span>
              {FINISHES.map(([id, name, hex]) => (
                <label key={id} style={{ "--swatch": hex }}>
                  <input
                    type="radio"
                    name="stage-finish"
                    checked={state.finish === id}
                    onChange={() => change({ finish: id })}
                  />
                  <span className="visually-hidden">{name}</span>
                </label>
              ))}
            </div>
            <div className="cs-knob cs-switches">
              <button
                type="button"
                aria-pressed={state.glass}
                onClick={() => change({ glass: !state.glass })}
              >
                {t.stage.glass}
              </button>
              <button
                type="button"
                aria-pressed={state.night}
                onClick={() => change({ night: !state.night })}
              >
                {t.stage.night}
              </button>
            </div>
          </div>
        )}
      </div>
      <ol className="as-flow">
        <li>
          <h3>Choose options</h3>
          <p>Every change follows your product rules.</p>
        </li>
        <li>
          <h3>Review the configuration</h3>
          <p>{summary}.</p>
          <p className="as-price">
            Example price <strong>{price(state)}</strong>
          </p>
        </li>
        <li>
          <h3>Send the brief</h3>
          <p>Your team gets the exact build, not a vague email.</p>
          <p className="cs-buttons">
            <Link
              className="cs-line"
              to={`/contact?topic=configurators&notes=${encodeURIComponent(notes)}`}
            >
              Send this one
            </Link>
            <a className="cs-line" href="/pergola-configurator">
              {t.stage.open}
              <Arrow />
            </a>
          </p>
        </li>
      </ol>
    </section>
  );
}

export function PlayIcon({ playing }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d={playing ? "M2 1h3.5v12H2zM8.5 1H12v12H8.5z" : "M2.5 1 12.5 7l-10 6z"}
      />
    </svg>
  );
}
