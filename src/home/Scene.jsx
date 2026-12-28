import { Photo } from "../components/PageParts";
import { Link } from "../components/SiteLink";

const around = ["villa", "exploded", "screen", "evening"];

/** Pictures drift apart while the middle one opens to fill the screen. Without
 * scroll-linked motion they stay a plain grid. */
export default function Scene({ copy }) {
  return (
    <section className="as-scene">
      <div className="as-scene-view">
        <div className="as-scene-main">
          <Photo name="rooftop" />
        </div>
        {around.map((name) => (
          <Photo
            key={name}
            name={name}
            className="as-scene-side"
            sizes="(min-width: 860px) 30vw, 45vw"
          />
        ))}
        <div className="as-scene-copy">
          <h2>{copy.title}</h2>
          <p>{copy.copy}</p>
          <Link className="cs-line" to="/services/3d-product-animation">
            {copy.action} <span aria-hidden="true">→</span>
          </Link>
          <small>{copy.note}</small>
        </div>
      </div>
    </section>
  );
}
