import { useState } from "react";
import { useRun } from "./useRun";

const DOCS = [
  [
    "Care guide, page 4",
    "Rinse the screens with clean water and a soft brush. Do not use solvents.",
  ],
  [
    "Warranty, page 2",
    "The powder-coated frame finish is covered for ten years.",
  ],
  [
    "Installation manual, page 12",
    "Check every anchor bolt again after the first week.",
  ],
];
const QUESTIONS = [
  {
    ask: "How do I clean the screens?",
    doc: 0,
    answer:
      "Rinse them with clean water and a soft brush. Please don’t use solvents.",
  },
  {
    ask: "Is the frame color covered?",
    doc: 1,
    answer: "Yes. The powder-coated frame finish is covered for ten years.",
  },
  {
    ask: "Can I get 15% off?",
    answer:
      "None of the documents cover discounts, so the assistant doesn’t guess. A person gets the question.",
  },
];

/** An assistant that answers from three made-up documents, or asks a person. */
export default function AskDemo() {
  const [pick, setPick] = useState(0);
  const [box, run, setRun] = useRun();
  const { doc, answer } = QUESTIONS[pick];
  const found = doc !== undefined;
  return (
    <div className="as-feed as-ask" ref={box} data-run={run}>
      <div className="as-feed-rows">
        <h3>A customer asks</h3>
        {QUESTIONS.map(({ ask }, i) => (
          <button
            type="button"
            key={ask}
            aria-pressed={pick === i}
            onClick={() => {
              setRun("play");
              setPick(i);
            }}
          >
            {ask}
          </button>
        ))}
      </div>
      <div key={"docs" + pick}>
        <h3>AI reads your documents</h3>
        <ul>
          {DOCS.map(([source, text], i) => (
            <li key={source} data-match={i === doc || undefined}>
              <small>{source}</small>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div key={"answer" + pick} aria-live="polite">
        <h3>{found ? "Answer with its source" : "Passed to a person"}</h3>
        <p className="as-ask-answer">
          {answer.split(" ").map((word, i) => (
            <span key={i} style={{ "--i": i }}>
              {word}{" "}
            </span>
          ))}
        </p>
        {found ? (
          <p className="as-ok">{DOCS[doc][0]}</p>
        ) : (
          <p className="as-held">Waiting for your team</p>
        )}
      </div>
      <p className="as-room-note">Simulation with sample documents.</p>
    </div>
  );
}
