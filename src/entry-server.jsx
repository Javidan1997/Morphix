// Build-time renderer used by scripts/prerender.mjs.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { AdminAuthProvider } from "./admin/AdminAuthContext";
import { ContentAdminProvider } from "./admin/ContentAdminContext";
import InsightArticle from "./pages/InsightArticle";

export { render as renderPergola, copy as pergolaCopy } from "./pergola/entry-server.jsx";

export { photoFile } from "./components/PageParts";

export function renderPage(location) {
  return renderToString(
    <StaticRouter location={location}>
      <ContentAdminProvider>
        <AdminAuthProvider>
          <App article={InsightArticle} />
        </AdminAuthProvider>
      </ContentAdminProvider>
    </StaticRouter>,
  );
}
