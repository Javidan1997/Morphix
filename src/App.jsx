import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { fallbackLanguage as language } from "./locales";
import { pageSeo, buildJsonLd } from "./locales/seo";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import AdminRoute from "./components/AdminRoute";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Work from "./pages/Work";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import TemplateGallery from "./pages/TemplateGallery";
import Insights from "./pages/Insights";
import InsightArticle from "./pages/InsightArticle";
import Portal from "./pages/Portal";
import PlatformLanding from "./pages/PlatformLanding";
import FreelanceHub from "./pages/FreelanceHub";
import NotFound from "./pages/NotFound";
import { useContentAdmin } from "./admin/ContentAdminContext";

// Production serves /pergola-configurator as its own prerendered HTML entry
// (pergola.html). This lazy route only covers client-side fallbacks.
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const PergolaPage = lazy(() => import("./pergola/entry-app.jsx"));
const LEGACY_PERGOLA_PATHS = new Set(["/pergola-configurators", "/pergola-configurators/", "/pergola-configurator/"]);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const location = useLocation();
  const { mergedLocales } = useContentAdmin();
  const content = mergedLocales[language];
  const isStudioHome = location.pathname === "/";
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isPergolaRoute = location.pathname === "/pergola-configurator" || LEGACY_PERGOLA_PATHS.has(location.pathname);

  useEffect(() => {
    if (isPergolaRoute) return;
    document.documentElement.lang = language;

    // Individual insight articles own their own SEO tags + Article JSON-LD.
    if (/^\/insights\/.+/.test(location.pathname)) return;

    const origin = "https://configuro.studio";
    const path = location.pathname;
    const url = `${origin}${path === "/" ? "/" : path}`;
    const seo = pageSeo.en[path];

    const title = isAdminRoute
      ? "Configuro Admin"
      : (seo?.title ?? content.meta.title);
    const description = isAdminRoute
      ? "Configuro admin panel for site operations, inquiries, and content readiness."
      : (seo?.description ?? content.meta.description);
    const noindex = isAdminRoute || seo?.noindex;

    document.title = title;

    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    const setMetaByName = (name, value) => {
      let el = document.head.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    setMeta('meta[name="description"]', "content", description);
    if (seo?.keywords) setMetaByName("keywords", seo.keywords);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[name="robots"]', "content", noindex ? "noindex, nofollow" : "index, follow");

    // Per-page structured data (JSON-LD).
    let ld = document.getElementById("page-jsonld");
    if (!isAdminRoute && seo) {
      if (!ld) {
        ld = document.createElement("script");
        ld.type = "application/ld+json";
        ld.id = "page-jsonld";
        document.head.appendChild(ld);
      }
      ld.textContent = JSON.stringify(buildJsonLd(path, seo));
    } else if (ld) {
      ld.remove();
    }
  }, [content.meta.description, content.meta.title, isAdminRoute, isPergolaRoute, location.pathname]);

  if (isStudioHome) {
    return (
      <>
        <ScrollToTop />
        <Home content={content} />
      </>
    );
  }

  if (LEGACY_PERGOLA_PATHS.has(location.pathname)) {
    // The old plural page moved permanently; keep its query (design, campaign tags).
    window.location.replace(`/pergola-configurator${location.search}${location.hash}`);
    return null;
  }
  if (isPergolaRoute) return <Suspense fallback={null}><PergolaPage /></Suspense>;

  return (
    <>
      <ScrollToTop />
      <div className={isAdminRoute ? "admin-shell" : "cs"} id="top">
        {!isAdminRoute && (
          <div className="pg-bar">
            <SiteHeader />
          </div>
        )}
        <Suspense fallback={null}>
        <Routes>
          <Route path="/services" element={<Services content={content} />} />
          <Route path="/work" element={<Work content={content} />} />
          <Route path="/pricing" element={<Pricing content={content} />} />
          {/* Retired pages: keep old links working. */}
          <Route path="/playground" element={<Navigate replace to="/shopify-templates" />} />
          <Route path="/templates" element={<Navigate replace to="/shopify-templates" />} />
          <Route path="/shopify-templates" element={<TemplateGallery />} />
          <Route path="/about" element={<About content={content} />} />
          <Route path="/contact" element={<Contact content={content} />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/insights/:slug" element={<InsightArticle />} />
          <Route path="/portal" element={<Portal />} />
          <Route path="/freelance" element={<FreelanceHub />} />
          <Route path="/upwork" element={<PlatformLanding platform="upwork" />} />
          <Route path="/freelancer" element={<PlatformLanding platform="freelancer" />} />
          <Route path="/fiverr" element={<PlatformLanding platform="fiverr" />} />
          <Route path="/toptal" element={<PlatformLanding platform="toptal" />} />
          <Route path="/shopify" element={<PlatformLanding platform="shopify" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/interactions" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/overview"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/forms" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/forms"
            element={(
              <AdminRoute>
                <AdminDashboard view="forms" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/statistics"
            element={(
              <AdminRoute>
                <AdminDashboard view="statistics" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/interactions"
            element={(
              <AdminRoute>
                <AdminDashboard view="interactions" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/content"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/forms" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/templates"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/forms" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/media"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/forms" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/inquiries"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/interactions" />
              </AdminRoute>
            )}
          />
          <Route
            path="/admin/access"
            element={(
              <AdminRoute>
                <Navigate replace to="/admin/statistics" />
              </AdminRoute>
            )}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        {!isAdminRoute && <SiteFooter />}
      </div>
    </>
  );
}

export default App;
