import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";

import Layout from "./components/layout/Layout";

// The public marketing pages are imported directly so they can be
// prerendered to static HTML and load without a second request.
import HomePage from "./pages/HomePage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsPage from "./pages/TermsPage";
import DigitalTwinGuide from "./pages/DigitalTwinGuide";
import HowItWorksPage from "./pages/HowItWorksPage";
import CardiologistsPage from "./pages/CardiologistsPage";
import NotFoundPage from "./pages/NotFoundPage";

import PrivateAdminRoute from "./pages/PrivateAdminRoute";
import { initAnalytics } from "./lib/analytics";
import { recordVisit } from "./lib/visits";

// The team pages are not linked from the site, and are loaded only when
// someone opens their address. This keeps the homepage bundle small.
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage"));
const AdminWaitlist = lazy(() => import("./pages/AdminWaitlist"));
// Reached only from the link in the waitlist email.
const UnsubscribePage = lazy(() => import("./pages/UnsubscribePage"));

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  // Count the page view (cookie-less, on our own backend).
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname]);

  return (
    <Suspense fallback={null}>
    <Routes>
      {/* Public + User Routes inside main layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="cardiac-digital-twin" element={<DigitalTwinGuide />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="for-cardiologists" element={<CardiologistsPage />} />
        <Route path="unsubscribe" element={<UnsubscribePage />} />
        {/* Old addresses: the story and the team now live on the homepage. */}
        <Route path="teams" element={<Navigate to="/#about" replace />} />
        <Route path="about" element={<Navigate to="/#about" replace />} />
        {/* Any address that does not exist. */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/admin/waitlist"
        element={
          <PrivateAdminRoute>
            <AdminWaitlist />
          </PrivateAdminRoute>
        }
      />

      <Route path="/admin" element={<Navigate to="/admin/waitlist" replace />} />
    </Routes>
    </Suspense>
  );
}

export default App;
