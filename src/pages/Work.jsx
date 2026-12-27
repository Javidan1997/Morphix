import { useMemo, useState } from "react";
import Lightbox from "../components/Lightbox";
import {
  Closing,
  Filters,
  PageHead,
  TypeCover,
  WorkLinks,
} from "../components/PageParts";
import { clientCases, exampleCases } from "../data/caseStudies";
import { projects, projectCategories } from "../data/projects";

// Alternates product and software work so neither fills the top of the page.
function interleave(items) {
  const design = items.filter((p) => p.kind !== "digital");
  const digital = items
    .filter((p) => p.kind === "digital")
    .sort((a, b) => Boolean(a.concept) - Boolean(b.concept));
  return Array.from({ length: Math.max(design.length, digital.length) })
    .flatMap((_, i) => [design[i], digital[i]])
    .filter(Boolean);
}

function Project({ project, onOpen }) {
  const digital = project.kind === "digital";
  return (
    <article className="pg-project">
      {digital ? (
        <TypeCover project={project} />
      ) : (
        <button
          type="button"
          className="pg-cover"
          onClick={() => onOpen(project.images, 0)}
          aria-label={`Open ${project.name} gallery`}
        >
          <img
            src={project.images[0].src}
            alt={project.images[0].alt}
            loading="lazy"
          />
          <span aria-hidden="true">{project.images.length} images</span>
        </button>
      )}
      <small>
        <span>
          {project.concept ? `Concept · ${project.type}` : project.type}
        </span>
        <span>{project.year}</span>
      </small>
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      {digital && (
        <p>
          <strong>{project.concept ? "Goal" : "Result"}</strong>{" "}
          {project.outcome}
        </p>
      )}
      {!digital && <small>{project.scope.join(" · ")}</small>}
      {project.images?.length > 1 && (
        <div className="pg-thumbs">
          {project.images.slice(1).map((image, i) => (
            <button
              type="button"
              key={image.src}
              onClick={() => onOpen(project.images, i + 1)}
              aria-label={`Open image: ${image.alt}`}
            >
              <img src={image.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

function Work({ content }) {
  const { workPage } = content;
  const [category, setCategory] = useState("all");
  const [lightbox, setLightbox] = useState({ images: [], index: null });
  const visible = useMemo(
    () =>
      category === "all"
        ? interleave(projects)
        : projects.filter((p) => p.category === category),
    [category],
  );
  return (
    <main>
      <PageHead title={workPage.headline} lead={workPage.copy} />
      <section className="as-next as-studies">
        <h2>Case studies</h2>
        <WorkLinks items={clientCases} />
      </section>
      <section className="as-next as-examples">
        <h2>Example projects</h2>
        <p>
          Scenarios we wrote to show how a project like yours could run. They
          are not client work.
        </p>
        <WorkLinks items={exampleCases} />
      </section>
      <section className="pg-block">
        <div className="cs-heading">
          <div>
            <h2>All projects</h2>
            <p>
              Entries marked Concept are our own ideas for a product, not client
              work.
            </p>
          </div>
        </div>
        <Filters
          label="Filter work by category"
          options={projectCategories}
          value={category}
          onChange={setCategory}
        />
        <div className="pg-projects">
          {visible.map((p) => (
            <Project
              key={p.slug}
              project={p}
              onOpen={(images, index) => setLightbox({ images, index })}
            />
          ))}
        </div>
      </section>
      <Closing title="Have a project like this in mind?" />
      <Lightbox
        images={lightbox.images}
        index={lightbox.index}
        onClose={() => setLightbox((prev) => ({ ...prev, index: null }))}
        onIndexChange={(index) => setLightbox((prev) => ({ ...prev, index }))}
      />
    </main>
  );
}

export default Work;
