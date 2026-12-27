import { useState } from "react";

const MENU = [
  ["Halloumi", 7.5],
  ["Hummus", 5.5],
  ["Falafel", 6],
  ["Lamb kofta", 11],
  ["Fattoush", 6.5],
  ["Mint tea", 3],
];
const money = (n) => "$" + n.toFixed(2);

/** A tiny ordering screen with a made-up menu. */
export default function PosDemo() {
  const [order, setOrder] = useState({ 0: 1, 1: 2 });
  const [sent, setSent] = useState(false);
  const lines = Object.entries(order).filter(([, n]) => n > 0);
  const total = lines.reduce((sum, [i, n]) => sum + MENU[i][1] * n, 0);
  const add = (i, by) => {
    setSent(false);
    setOrder((o) => ({ ...o, [i]: Math.max(0, (o[i] || 0) + by) }));
  };
  return (
    <div className="as-pos">
      <div className="as-pos-menu" role="group" aria-label="Sample menu">
        {MENU.map(([name, price], i) => (
          <button type="button" key={name} onClick={() => add(i, 1)}>
            <strong>{name}</strong>
            <span>{money(price)}</span>
          </button>
        ))}
      </div>
      <div className="as-ticket" aria-live="polite">
        <h3>Table 4</h3>
        <ul>
          {lines.map(([i, n]) => (
            <li key={i}>
              <span>
                {n} × {MENU[i][0]}
              </span>
              <span>{money(MENU[i][1] * n)}</span>
              <button
                type="button"
                aria-label={`Remove one ${MENU[i][0]}`}
                onClick={() => add(i, -1)}
              >
                −
              </button>
            </li>
          ))}
          {!lines.length && <li>Tap a dish to add it.</li>}
        </ul>
        <p className="as-sum">
          <span>Total</span> <strong>{money(total)}</strong>
        </p>
        {sent ? (
          <p className="as-ok">Sent to the kitchen</p>
        ) : (
          <button
            type="button"
            className="cs-primary"
            disabled={!lines.length}
            onClick={() => setSent(true)}
          >
            Send to kitchen
          </button>
        )}
      </div>
      <p className="as-room-note">Simulation with a sample menu.</p>
    </div>
  );
}
