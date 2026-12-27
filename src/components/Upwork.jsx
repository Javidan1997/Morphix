import { useId, useState } from "react";
import {
  upworkFacts,
  upworkOffers,
  upworkProfile,
  upworkReviews,
} from "../data/upwork";
import { Arrow } from "./PageParts";

const outside = { target: "_blank", rel: "noopener noreferrer" };

/** The one link to the Upwork profile, worded the same on every page. */
export function Upwork({ children = "Hire on Upwork" }) {
  return (
    <a className="cs-line" href={upworkProfile} {...outside}>
      {children}
      <Arrow />
    </a>
  );
}

/** Links to one fixed-price listing by its id. */
export function UpworkOffer({ id, children = "See it on Upwork" }) {
  const { url } = upworkOffers.find((offer) => offer.id === id);
  return (
    <a className="cs-line" href={url} {...outside}>
      {children}
      <Arrow />
    </a>
  );
}

/** An excerpt from a review. The full text is in data/upwork.js. */
export function Quote({ children, source }) {
  return (
    <figure className="as-quote">
      <blockquote>
        <p>“{children}”</p>
      </blockquote>
      <figcaption>{source}</figcaption>
    </figure>
  );
}

export function Stars() {
  return (
    <svg
      className="cs-stars"
      viewBox="0 0 100 20"
      role="img"
      aria-label="5 out of 5 stars"
      fill="currentColor"
    >
      {[0, 20, 40, 60, 80].map((x) => (
        <path
          key={x}
          transform={`translate(${x})`}
          d="M10 1.800l2.500 5.300 5.800.7-4.300 4 1.100 5.700L10 14.700l-5.100 2.800L6 11.800l-4.300-4 5.800-.7z"
        />
      ))}
    </svg>
  );
}

/** Client reviews, word for word from Upwork. */
export function UpworkReviews() {
  return (
    <section className="cs-reviews" id="reviews">
      <div className="cs-reviews-side">
        <h2>What clients say on Upwork</h2>
        <dl>
          {upworkFacts.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <a className="cs-line" href={upworkProfile} {...outside}>
          Read them on Upwork
          <Arrow />
        </a>
      </div>
      <div>
        {upworkReviews.map((review) => (
          <figure key={review.job}>
            <Stars />
            <blockquote>
              <p>
                <span>“{review.quote}”</span>
              </p>
            </blockquote>
            <figcaption>
              <strong>{review.job}</strong>
              <span>
                {review.date}
                {review.note && `. ${review.note}`}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Picks a package here, then opens that listing on Upwork to buy it. */
export function UpworkHire({ briefHref = "/contact/" }) {
  const [offerId, setOfferId] = useState(upworkOffers[0].id);
  const [pick, setPick] = useState(0);
  const name = useId();
  const offer = upworkOffers.find((o) => o.id === offerId);
  const [packageName, price, days] = offer.packages[pick];
  return (
    <section className="cs-hire" id="hire">
      <div className="cs-hire-side">
        <h2>Hire me directly on Upwork</h2>
        <p>
          I’m Javidan Abdullayev, founder and lead engineer. You work with me
          from the first message to launch, and the contract, payment and
          messages stay on Upwork.
        </p>
        <p>
          Need something larger?{" "}
          <a className="cs-line" href={upworkProfile} {...outside}>
            Invite me to your job
          </a>{" "}
          or{" "}
          <a className="cs-line" href={briefHref}>
            send a brief
          </a>
          .
        </p>
      </div>
      <div className="cs-hire-panel">
        <div className="pg-filters" role="group" aria-label="Type of work">
          {upworkOffers.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={o.id === offerId}
              onClick={() => {
                setOfferId(o.id);
                setPick(0);
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
        <fieldset key={offerId}>
          <legend>{offer.title}</legend>
          {offer.packages.map(([title, cost, time, includes], i) => (
            <label key={title}>
              <input
                type="radio"
                name={name}
                checked={pick === i}
                onChange={() => setPick(i)}
              />
              <span>
                <strong>{title}</strong>
                <small>{includes}</small>
              </span>
              <b>${cost.toLocaleString("en-US")}</b>
            </label>
          ))}
        </fieldset>
        <div className="cs-hire-total" aria-live="polite">
          <p>
            <strong key={offerId + pick}>
              ${price.toLocaleString("en-US")}
            </strong>
            <span>
              {offerId === "consultation" ? "Summary within" : "Delivered in"}{" "}
              {days} {days === 1 ? "day" : "days"}
            </span>
          </p>
          <a className="cs-primary" href={offer.url} {...outside}>
            Continue on Upwork
            <Arrow />
          </a>
          {offer.packages.length > 1 && (
            <small>Choose “{packageName}” on the next page.</small>
          )}
        </div>
      </div>
    </section>
  );
}
