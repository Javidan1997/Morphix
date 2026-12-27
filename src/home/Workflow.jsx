import { useEffect, useRef, useState } from "react";

const tint = { Black: "#1b1c1e", White: "#ffffff" };

/** Roof plan drawn to scale from the requested size. */
function Plan({ size: [w, d], finish }) {
  const scale = 34;
  const x = 14;
  const y = 14;
  const W = w * scale;
  const D = d * scale;
  const blades = Math.floor(w / 0.25) - 1;
  return (
    <svg
      className="cs-plan"
      viewBox={`0 0 ${5 * scale + 48} ${4 * scale + 44}`}
      aria-hidden="true"
    >
      <rect
        x={x}
        y={y}
        width={W}
        height={D}
        fill={tint[finish]}
        pathLength="1"
      />
      <path
        pathLength="1"
        stroke={finish === "Black" ? "#ffffff70" : "#17140f60"}
        d={Array.from(
          { length: blades },
          (_, i) => `M${x + (i + 1) * (W / (blades + 1))} ${y + 5}v${D - 10}`,
        ).join("")}
      />
      <path
        pathLength="1"
        d={`M${x} ${y + D + 12}h${W}m0-4v8M${x} ${y + D + 8}v8M${x + W + 12} ${y}v${D}m-4 0h8M${x + W + 8} ${y}h8`}
      />
      <text x={x + W / 2} y={y + D + 26} textAnchor="middle">
        {w} m
      </text>
      <text x={x + W + 18} y={y + D / 2 + 4}>
        {d} m
      </text>
    </svg>
  );
}

export default function Workflow({ copy }) {
  const [example, setExample] = useState(0);
  // Complete without JavaScript; then waits for the section to scroll into view.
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
  const { message, finish, size } = copy.examples[example];
  const values = [...size.map((x) => x + " m"), finish];
  return (
    <div className="cs-flow">
      <div ref={box}>
        <div
          className="cs-sample"
          key={example}
          data-run={run}
          aria-label={copy.sample}
          role="group"
        >
          <div className="cs-letter">
            <strong>{copy.email}</strong>
            <p>
              {message.map((part, i) =>
                Array.isArray(part) ? (
                  <mark key={i} style={{ "--i": part[1] }}>
                    {part[0]}
                  </mark>
                ) : (
                  part
                ),
              )}
            </p>
          </div>
          <div className="cs-data">
            <strong>{copy.extraction}</strong>
            <dl>
              {copy.labels.map((k, i) => (
                <div key={k} style={{ "--i": i }}>
                  <dt>{k}</dt>
                  <dd>{values[i]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="cs-ticket">
            <strong>{copy.draft}</strong>
            <Plan size={size} finish={finish} />
            <div>
              {copy.product}, {size.join(" × ")} m, {finish.toLowerCase()}
            </div>
            <b>{copy.review}</b>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="cs-line"
        onClick={() => {
          setRun("play");
          setExample((example + 1) % copy.examples.length);
        }}
      >
        {copy.change}
      </button>
    </div>
  );
}
