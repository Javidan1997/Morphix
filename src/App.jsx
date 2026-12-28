import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { fallbackLanguage as language } from "./locales";
import { ROBOTS, seoFor } from "./locales/seo";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import AdminRoute from "./components/AdminRoute";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ServicePage from "./pages/ServicePage";
import Work from "./pages/Work";
import CaseStudy from "./pages/CaseStudy";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import TemplateGallery from "./pages/TemplateGallery";
import Insights from "./pages/Insights";
import Portal from "./pages/Portal";
import PlatformLanding from "./pages/PlatformLanding";
import FreelanceHub from "./pages/FreelanceHub";
import NotFound from "./pages/NotFound";
import { useContentAdmin } from "./admin/ContentAdminContext";
import { loadArticle, pageArrived } from "./pageTurn";
import { startPointer } from "./pointer";

// Production serves /pergola-configurator as its own prerendered HTML entry
// (pergola.html). This lazy route only covers client-side fallbacks.
const LazyArticle = lazy(loadArticle);
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const PergolaPage = lazy(() => import("./pergola/entry-app.jsx"));
const LEGACY_PERGOLA_PATHS = new Set(["/pergola-configurators", "/pergola-configurators/", "/pergola-configurator/"]);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  // Before the browser paints, so a page transition starts in the right place.
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    pageArrived();
    // Only a new page moves the scroll. In-page links are left to the browser.
  }, [pathname]);
  return null;
}

/** Keeps the head right when visitors move between pages without a reload. */
function applySeo(seo) {
  document.title = seo.title;
  const set = (selector, attr, value) =>
    document.querySelector(selector)?.setAttribute(attr, value);
  set('meta[name="description"]', "content", seo.description);
  set('meta[name="robots"]', "content", seo.noindex ? "noindex" : ROBOTS);
  for (const [key, value] of [
    ["title", seo.title],
    ["description", seo.description],
    ["url", seo.url],
    ["image", seo.image],
  ]) {
    if (!value) continue;
    set(`meta[property="og:${key}"]`, "content", value);
    set(`meta[name="twitter:${key}"]`, "content", value);
  }
  set('meta[property="og:type"]', "content", seo.article ? "article" : "website");

  let canonical = document.querySelector('link[rel="canonical"]');
  if (seo.url && !canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  if (seo.url) canonical.href = seo.url;
  else canonical?.remove();

  let ld = document.getElementById("page-jsonld");
  if (seo.jsonLd && !ld) {
    ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.id = "page-jsonld";
    document.head.appendChild(ld);
  }
  if (seo.jsonLd) ld.textContent = JSON.stringify(seo.jsonLd);
  else ld?.remove();
}

function App({ article: Article = LazyArticle }) {
  const location = useLocation();
  const { mergedLocales } = useContentAdmin();
  const content = mergedLocales[language];
  const isStudioHome = location.pathname === "/";
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isPergolaRoute = location.pathname === "/pergola-configurator" || LEGACY_PERGOLA_PATHS.has(location.pathname);

  useEffect(() => {
    if (isPergolaRoute) return;
    document.documentElement.lang = language;
    applySeo(
      isAdminRoute
        ? { title: "Configuro Admin", description: "", noindex: true }
        : seoFor(location.pathname),
    );
  }, [isAdminRoute, isPergolaRoute, location.pathname]);

  useEffect(() => (isAdminRoute || isPergolaRoute ? undefined : startPointer()), [isAdminRoute, isPergolaRoute]);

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
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/work" element={<Work content={content} />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="/pricing" element={<Pricing content={content} />} />
          {/* Retired pages: keep old links working. */}
          <Route path="/playground" element={<Navigate replace to="/shopify-templates/" />} />
          <Route path="/templates" element={<Navigate replace to="/shopify-templates/" />} />
          <Route path="/shopify-templates" element={<TemplateGallery />} />
          <Route path="/about" element={<About content={content} />} />
          <Route path="/contact" element={<Contact content={content} />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/insights/:slug" element={<Article />} />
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
