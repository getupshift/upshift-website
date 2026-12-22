import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { Permission } from "../../shared/permissions.ts";
import { AuthProvider, useAuth } from "./hooks/useAuth.tsx";
import { ToastProvider } from "./hooks/useToast.tsx";
import { AdminLayout } from "./layouts/AdminLayout.tsx";
import { LoadingBlock } from "./components/UI.tsx";
import {
  ForgotPasswordPage,
  InitialSetupPage,
  LoginPage,
  ResetPasswordPage,
  SetupRequiredScreen,
} from "./pages/auth/AuthPages.tsx";

// Lazy-loaded pages to minimize RAM and bundle size on 8GB machines
const OverviewPage = lazy(() => import("./pages/overview/OverviewPage.tsx").then((m) => ({ default: m.OverviewPage })));
const LeadsPage = lazy(() => import("./pages/leads/LeadsPage.tsx").then((m) => ({ default: m.LeadsPage })));
const LeadDetailPage = lazy(() => import("./pages/leads/LeadDetailPage.tsx").then((m) => ({ default: m.LeadDetailPage })));
const ProjectsPage = lazy(() => import("./pages/projects/ProjectsPage.tsx").then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import("./pages/projects/ProjectDetailPage.tsx").then((m) => ({ default: m.ProjectDetailPage })));
const ServicesPage = lazy(() => import("./pages/services/ServicesPage.tsx").then((m) => ({ default: m.ServicesPage })));
const ProductsPage = lazy(() => import("./pages/products/ProductsPage.tsx").then((m) => ({ default: m.ProductsPage })));
const PortfolioPage = lazy(() => import("./pages/portfolio/PortfolioPage.tsx").then((m) => ({ default: m.PortfolioPage })));
const TestimonialsPage = lazy(() => import("./pages/testimonials/TestimonialsPage.tsx").then((m) => ({ default: m.TestimonialsPage })));
const CmsPage = lazy(() => import("./pages/cms/CmsPage.tsx").then((m) => ({ default: m.CmsPage })));
const MediaPage = lazy(() => import("./pages/media/MediaPage.tsx").then((m) => ({ default: m.MediaPage })));
const VideoStudioPage = lazy(() => import("./pages/video-studio/VideoStudioPage.tsx").then((m) => ({ default: m.VideoStudioPage })));
const VideoProjectDetailPage = lazy(() => import("./pages/video-studio/VideoProjectDetailPage.tsx").then((m) => ({ default: m.VideoProjectDetailPage })));
const SettingsPage = lazy(() => import("./pages/settings/SettingsPage.tsx").then((m) => ({ default: m.SettingsPage })));

function Protected({ permission, children }: { permission?: Permission; children: ReactNode }) {
  const { user, can } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (permission && !can(permission)) {
    return (
      <div className="banner banner-danger">
        Your role ({user.roleName}) does not have permission to view this section.
      </div>
    );
  }
  return <>{children}</>;
}

function RouterGate() {
  const { loading, status, backendError, user } = useAuth();

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <LoadingBlock rows={4} />
        </div>
      </div>
    );
  }

  if (backendError || !status?.configured || !status?.databaseConnected) {
    return <SetupRequiredScreen />;
  }

  if (status.needsInitialSetup) {
    return (
      <Routes>
        <Route path="*" element={<InitialSetupPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="*"
        element={
          user ? (
            <AdminLayout>
              <Suspense fallback={<div className="card"><LoadingBlock rows={5} /></div>}>
                <Routes>
                  <Route path="/" element={<Protected><OverviewPage /></Protected>} />
                  <Route path="/leads" element={<Protected permission="leads.read"><LeadsPage /></Protected>} />
                  <Route path="/leads/:id" element={<Protected permission="leads.read"><LeadDetailPage /></Protected>} />
                  <Route path="/projects" element={<Protected permission="projects.read"><ProjectsPage /></Protected>} />
                  <Route path="/projects/:id" element={<Protected permission="projects.read"><ProjectDetailPage /></Protected>} />
                  <Route path="/services" element={<Protected permission="services.read"><ServicesPage /></Protected>} />
                  <Route path="/products" element={<Protected permission="products.read"><ProductsPage /></Protected>} />
                  <Route path="/portfolio" element={<Protected permission="portfolio.read"><PortfolioPage /></Protected>} />
                  <Route path="/testimonials" element={<Protected permission="testimonials.read"><TestimonialsPage /></Protected>} />
                  <Route path="/cms" element={<Protected permission="cms.read"><CmsPage /></Protected>} />
                  <Route path="/media" element={<Protected permission="media.read"><MediaPage /></Protected>} />
                  <Route path="/video-studio" element={<Protected permission="video.read"><VideoStudioPage /></Protected>} />
                  <Route path="/video-studio/:id" element={<Protected permission="video.read"><VideoProjectDetailPage /></Protected>} />
                  <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </AdminLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter basename="/admin">
      <ToastProvider>
        <AuthProvider>
          <RouterGate />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
