import { Closing, PageHead } from "../components/PageParts";

export default function NotFound() {
  return (
    <main>
      <PageHead
        title="Nothing here, sorry."
        lead="This page has moved or never existed."
      />
      <Closing
        title="Looking for our work?"
        copy="Browse the projects and live demos."
        to="/work"
        label="See our work"
      />
    </main>
  );
}
