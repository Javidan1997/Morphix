import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AdminAuthProvider } from "./admin/AdminAuthContext";
import { ContentAdminProvider } from "./admin/ContentAdminContext";
import "@fontsource-variable/geist";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/figtree";
import "./styles.css";
import "./pages/studio.css";
import "./pages/pages.css";
import "./pages/motion.css";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <ContentAdminProvider>
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </ContentAdminProvider>
    </BrowserRouter>
  </React.StrictMode>
);
// Public pages arrive prerendered. The admin, 404 page and dev server do not.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
