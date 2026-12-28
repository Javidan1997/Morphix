import { useRef, useState } from "react";

const REACH = 190;

/** The place each letter takes, measured before the heading is split. */
function measure(node) {
  const range = document.createRange();
  return [...node.data].map((letter, i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    return [letter, range.getBoundingClientRect().width];
  });
}

/** A heading whose letters grow bolder near the mouse. Each letter keeps its
 * own width, so nothing around it moves. */
export function LiveTitle({ children }) {
  const [words, setWords] = useState(null);
  const letters = useRef([]);
  const split = (e) => {
    if (words || e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const size = parseFloat(getComputedStyle(e.currentTarget).fontSize);
    const all = [[]];
    for (const [letter, width] of measure(e.currentTarget.firstChild)) {
      if (letter === " ") all.push([]);
      else all.at(-1).push([letter, width / size]);
    }
    setWords(all);
  };
  const weigh = (x, y) => {
    for (const node of letters.current) {
      if (!node) continue;
      const box = node.getBoundingClientRect();
      const far = Math.hypot(
        x - box.left - box.width / 2,
        y - box.top - box.height / 2,
      );
      const near = Math.max(0, 1 - far / REACH);
      node.style.fontWeight = Math.round(480 + near * near * 320);
    }
  };
  let n = 0;
  return (
    <h2
      onPointerEnter={split}
      onPointerMove={(e) => words && weigh(e.clientX, e.clientY)}
      onPointerLeave={() => weigh(-1e4, -1e4)}
    >
      {words ? (
        <>
          <span className="visually-hidden">{children}</span>
          <span className="cs-letters" aria-hidden="true">
            {words.map((word, w) => (
              <span key={w}>
                {w > 0 && " "}
                <span>
                  {word.map(([letter, width]) => {
                    const i = n++;
                    return (
                      <i
                        key={i}
                        style={{ width: `${width}em` }}
                        ref={(node) => {
                          letters.current[i] = node;
                        }}
                      >
                        {letter}
                      </i>
                    );
                  })}
                </span>
              </span>
            ))}
          </span>
        </>
      ) : (
        children
      )}
    </h2>
  );
}
