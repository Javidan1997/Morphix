import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "./Configurator";

// A small simulation of the supplier feed integration, with invented products.
// Each market adds its own margin, and a price below cost is held back.
const ROWS = [
  ["P-4287", "Storage crate, 40 L", 19.5, 120],
  ["P-4288", "Folding shelf", 24.9, 36],
  ["P-4289", "Label set, 200 pcs", 11.9, 300],
];
const MARGINS = [1.18, 1.2, 1.22, 1.16, 1.25];
const euro = (n) => "€" + n.toFixed(2);

export default function FeedDemo() {
  const [pick, setPick] = useState(0);
  const [stock, setStock] = useState(ROWS.map((r) => r[3]));
  const [broken, setBroken] = useState(false);
  const [run, setRun] = useState(0);
  const [auto, setAuto] = useState(false);
  const box = useRef(null);
  const [sku, name, cost] = ROWS[pick];
  const change = (delta) => {
    setAuto(false);
    setStock((all) =>
      all.map((n, i) => (i === pick ? Math.max(0, n + delta) : n)),
    );
    setRun((r) => r + 1);
  };
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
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
    const timer = setInterval(() => {
      if (document.hidden) return;
      setPick((p) => (p + 1) % ROWS.length);
      setStock((all) => all.map((n) => (n > 12 ? n - 4 : n + 60)));
      setRun((r) => r + 1);
    }, 3600);
    return () => clearInterval(timer);
  }, [auto]);
  return (
    <div className="as-feed" ref={box}>
      <div>
        <h3>Supplier feed</h3>
        <div className="as-feed-rows" role="group" aria-label="Sample products">
          {ROWS.map(([id, label], i) => (
            <button
              type="button"
              key={id}
              aria-pressed={pick === i}
              onClick={() => {
                setAuto(false);
                setPick(i);
                setRun((r) => r + 1);
              }}
            >
              <span>
                {label}
                <small>{id}</small>
              </span>
              <b>{stock[i]}</b>
            </button>
          ))}
        </div>
        <div className="as-count">
          <span>Stock</span>
          <button
            type="button"
            aria-label="Ten fewer"
            onClick={() => change(-10)}
          >
            −
          </button>
          <output>{stock[pick]}</output>
          <button
            type="button"
            aria-label="Ten more"
            onClick={() => change(10)}
          >
            +
          </button>
        </div>
        <label className="as-check">
          <input
            type="checkbox"
            checked={broken}
            onChange={(e) => {
              setAuto(false);
              setBroken(e.target.checked);
              setRun((r) => r + 1);
            }}
          />
          Send a price below cost
        </label>
      </div>
      <div className="as-feed-shop" key={"s" + run}>
        <h3>Shopify</h3>
        <p>{name}</p>
        <dl>
          <div>
            <dt>SKU</dt>
            <dd>{sku}</dd>
          </div>
          <div>
            <dt>Stock</dt>
            <dd>{stock[pick]}</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>{euro(cost)}</dd>
          </div>
        </dl>
        <p className={broken ? "as-held" : "as-ok"}>
          {broken ? "Held for review. Nothing sent." : "Checks passed"}
        </p>
      </div>
      <div
        className="as-feed-markets"
        key={"m" + run}
        data-held={broken || undefined}
      >
        <h3>METRO/Makro</h3>
        <dl>
          {MARGINS.map((margin, i) => (
            <div key={margin} style={{ "--i": i }}>
              <dt>Market {i + 1}</dt>
              <dd>
                <span>{stock[pick]} pcs</span> {euro(cost * margin)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="as-room-note">
        Simulation with sample products and prices.
        <button
          type="button"
          className="cs-line"
          onClick={() => setAuto(!auto)}
        >
          <PlayIcon playing={auto} />
          {auto ? "Pause" : "Play"}
        </button>
      </p>
    </div>
  );
}
