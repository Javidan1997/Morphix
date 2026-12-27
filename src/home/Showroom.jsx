import { useEffect, useRef, useState } from "react";
import { Link } from "../components/SiteLink";
import { PlayIcon } from "./Configurator";

// One sample order followed through a cutaway shop. Choices made at the first
// stop carry through to the quote and the stock count.
const PANELS = [
  ["Terrazzo", 48, "#d9d4cc"],
  ["Slate", 54, "#4b4c4f"],
  ["Oak", 62, "#b98a5c"],
];
const STOCK = 120;
const money = (n) => "$" + n.toLocaleString("en-US");
const HOLD = 6500;

export default function Showroom({ copy }) {
  const [stop, setStop] = useState(0);
  const [panel, setPanel] = useState(2);
  const [count, setCount] = useState(14);
  const [auto, setAuto] = useState(false);
  const box = useRef(null);
  const [name, each] = PANELS[panel];
  const total = each * count;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setAuto(true);
        watcher.disconnect();
      },
      { threshold: 0.4 },
    );
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => setStop((stop + 1) % 3), HOLD);
    return () => clearTimeout(timer);
  }, [auto, stop]);
  const go = (i) => {
    setAuto(false);
    setStop(i);
  };

  const cards = [
    <>
      <fieldset>
        <legend>Panel</legend>
        <div className="as-samples">
          {PANELS.map(([label, , hex], i) => (
            <label key={label} style={{ "--swatch": hex }}>
              <input
                type="radio"
                name="panel"
                checked={panel === i}
                onChange={() => {
                  setAuto(false);
                  setPanel(i);
                }}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="as-count">
        <span>Quantity</span>
        <button
          type="button"
          aria-label="One fewer"
          disabled={count < 2}
          onClick={() => {
            setAuto(false);
            setCount(count - 1);
          }}
        >
          −
        </button>
        <output>{count}</output>
        <button
          type="button"
          aria-label="One more"
          disabled={count > 98}
          onClick={() => {
            setAuto(false);
            setCount(count + 1);
          }}
        >
          +
        </button>
      </div>
      <p className="as-sum">
        <span>So far</span> <strong>{money(total)}</strong>
      </p>
    </>,
    <>
      <p className="as-mail">
        “Could I get <mark>{count}</mark> <mark>{name.toLowerCase()}</mark>{" "}
        panels?”
      </p>
      <dl>
        <div>
          <dt>Panel</dt>
          <dd>{name}</dd>
        </div>
        <div>
          <dt>Quantity</dt>
          <dd>{count}</dd>
        </div>
        <div>
          <dt>Each</dt>
          <dd>{money(each)}</dd>
        </div>
      </dl>
      <p className="as-sum">
        <span>Draft quote</span> <strong>{money(total)}</strong>
      </p>
      <p className="as-ok">Ready for your team to review</p>
    </>,
    <>
      <p>
        {name} in stock after the order: <strong>{STOCK - count}</strong>
      </p>
      <dl className="as-sync">
        {["Shopify", "Marketplace", "Warehouse list"].map((place, i) => (
          <div key={place} style={{ "--i": i }}>
            <dt>{place}</dt>
            <dd>
              <s>{STOCK}</s> {STOCK - count}
            </dd>
          </div>
        ))}
      </dl>
      <p className="as-ok">All channels updated</p>
    </>,
  ];

  return (
    <section className="as-room" id="showroom">
      <div className="as-room-head">
        <h2>{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <div className="as-room-view" ref={box} data-stop={stop}>
        <img
          src="/studio/astra/cutaway-1508.avif"
          srcSet="/studio/astra/cutaway-1000.avif 1000w, /studio/astra/cutaway-1508.avif 1508w"
          sizes="150vw"
          alt="Cutaway model of a shop with a service counter, a wall of material samples and a stockroom"
          width="1508"
          height="667"
          loading="lazy"
        />
        <div
          className="as-room-card"
          key={stop}
          aria-live={auto ? "off" : "polite"}
        >
          {cards[stop]}
        </div>
      </div>
      <div className="as-stops" role="group" aria-label={copy.stops}>
        {copy.steps.map(([title, body, link, to], i) => (
          <div key={title} data-on={stop === i || undefined}>
            <button
              type="button"
              aria-pressed={stop === i}
              onClick={() => go(i)}
            >
              <h3>{title}</h3>
            </button>
            <p>{body}</p>
            <Link className="cs-line" to={to}>
              {link}
            </Link>
            {auto && stop === i && (
              <i aria-hidden="true" style={{ "--hold": HOLD + "ms" }} />
            )}
          </div>
        ))}
      </div>
      <p className="as-room-note">
        {copy.sample}
        <button
          type="button"
          className="cs-line"
          onClick={() => setAuto(!auto)}
        >
          <PlayIcon playing={auto} />
          {auto ? copy.pause : copy.play}
        </button>
      </p>
    </section>
  );
}
