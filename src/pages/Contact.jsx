import { useRef, useState } from "react";
import { Arrow, PageHead } from "../components/PageParts";
import { studioCopy } from "./studioCopy";
import { inbox, sendLead } from "./studioLead";

const AUTOCOMPLETE = {
  fullName: "name",
  email: "email",
  company: "organization",
  website: "url",
};

const defaultIntake = {
  fullName: "",
  email: "",
  company: "",
  website: "",
  productName: "",
  brief: "",
  projectType: "",
  productStage: "",
  goals: [],
  deliverables: [],
  platforms: [],
  timeline: "",
  budget: "",
};

function Contact({ content }) {
  const { contactPage } = content;
  const { wizard, fields, groups, stepLayout } = contactPage;
  const [step, setStep] = useState(0);
  const [intake, setIntake] = useState(defaultIntake);
  // idle, missing, busy, retry or sent
  const [state, setState] = useState("idle");
  const pending = useRef(null);
  const submitted = state === "sent";

  const totalSteps = wizard.steps.length;
  const currentStep = wizard.steps[step];
  const currentLayout = stepLayout[step];

  const updateField = (field, value) => {
    setState("idle");
    setIntake((prev) => ({ ...prev, [field]: value }));
  };

  const toggleValue = (field, value) => {
    setState("idle");
    setIntake((prev) => {
      const current = prev[field];
      if (Array.isArray(current)) {
        return {
          ...prev,
          [field]: current.includes(value)
            ? current.filter((v) => v !== value)
            : [...current, value],
        };
      }
      return { ...prev, [field]: current === value ? "" : value };
    });
  };

  const goNext = async () => {
    if (state === "busy") return;
    // Steps can be opened in any order, so check the contact details again.
    if (
      !intake.fullName.trim() ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(intake.email.trim())
    ) {
      setState("missing");
      setStep(0);
      return;
    }
    if (step < totalSteps - 1) {
      setState("idle");
      setStep(step + 1);
      return;
    }
    setState("busy");
    try {
      const key = JSON.stringify(intake);
      if (pending.current?.key !== key)
        pending.current = { key, id: crypto.randomUUID() };
      await sendLead({
        ...intake,
        id: pending.current.id,
        source: "contact-wizard",
        language: "en",
      });
      pending.current = null;
      setState("sent");
    } catch (error) {
      console.warn("Contact submission unconfirmed", error.name);
      setState("retry");
    }
  };

  const goBack = () => {
    setState("idle");
    setStep((s) => Math.max(0, s - 1));
  };

  return (
    <main>
      <PageHead title={contactPage.headline} lead={contactPage.copy}>
        <ul className="pg-facts">
          {contactPage.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </PageHead>
      <section className="cs-brief pg-wizard">
        <div>
          <ol>
            {wizard.steps.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === step && !submitted ? "step" : undefined}
                  onClick={() => {
                    setState("idle");
                    setStep(i);
                  }}
                >
                  <span>0{i + 1}</span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
          <a className="cs-mail" href={"mailto:" + inbox}>
            {inbox}
          </a>
        </div>
        {submitted ? (
          <div role="status">
            <h2>{wizard.successTitle}</h2>
            <p>{wizard.successCopy}</p>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              goNext();
            }}
          >
            <div className="pg-wide">
              <small>
                {wizard.stepLabel} {step + 1} / {totalSteps}
              </small>
              <h2>{currentStep.title}</h2>
              <p>{currentStep.copy}</p>
            </div>
            {state === "missing" && (
              <div role="alert">
                Enter your name and a valid email so we can reply.
              </div>
            )}
            {currentLayout.fieldKeys?.map((key) => {
              const f = fields[key];
              if (!f) return null;
              const shared = {
                value: intake[key],
                placeholder: f.placeholder,
                onChange: (e) => updateField(key, e.target.value),
              };
              return (
                <label key={key} className={currentLayout.fieldKeys.length === 1 ? "pg-wide" : "pg-half"}>
                  {f.label}
                  {key === "brief" ? (
                    <textarea rows="4" maxLength={4000} {...shared} />
                  ) : (
                    <input
                      type={key === "email" ? "email" : "text"}
                      autoComplete={AUTOCOMPLETE[key]}
                      aria-required={key === "fullName" || key === "email" || undefined}
                      {...shared}
                    />
                  )}
                </label>
              );
            })}
            {currentLayout.groupKeys?.map((groupKey) => {
              const group = groups[groupKey];
              if (!group) return null;
              const value = intake[groupKey];
              return (
                <fieldset className="pg-wide" key={groupKey}>
                  <legend>{group.label}</legend>
                  <p>{group.description}</p>
                  <div className="pg-filters">
                    {group.options.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={
                          Array.isArray(value)
                            ? value.includes(option.value)
                            : value === option.value
                        }
                        onClick={() => toggleValue(groupKey, option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              );
            })}
            {state === "retry" && <div role="alert">{studioCopy.en.retry}</div>}
            <div className="pg-wide cs-buttons">
              <button className="cs-primary" type="submit" disabled={state === "busy"}>
                {state === "busy"
                  ? studioCopy.en.busy
                  : step === totalSteps - 1
                    ? wizard.submit
                    : wizard.next}
                <Arrow />
              </button>
              {step > 0 && (
                <button className="cs-line" type="button" onClick={goBack}>
                  {wizard.previous}
                </button>
              )}
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

export default Contact;
