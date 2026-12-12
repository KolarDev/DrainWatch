import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuthStore } from '../store/authStore';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ResidentRegistrationPage } from '../pages/ResidentRegistrationPage';
import { AgencyRegistrationPage } from '../pages/AgencyRegistrationPage';
import { ReportPage } from '../pages/ReportPage';
import { WorkspacePage } from '../pages/WorkspacePage';
import { ImpactPage } from '../pages/ImpactPage';
import { ReportDetailPage, OpportunityDetailPage } from '../pages/DetailPages';
import '../styles/index.css';
import { useEffect } from 'react';
import { authApi } from '../services/authApi';
import { AppErrorBoundary } from '../components/ui/AppErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15000 },
  },
});
function Protected({ children, roles }: { children: ReactNode; roles?: string[] }) {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  if (!hydrated) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/workspace" replace />;
  return children;
}
function NotFound() {
  return (
    <section className="content-wrap page-section">
      <span className="eyebrow">404</span>
      <h1>We couldn’t find that page.</h1>
      <a className="button button-primary" href="/">
        Return home
      </a>
    </section>
  );
}

export function App() {
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const setHydrated = useAuthStore((state) => state.setHydrated);
  useEffect(() => { authApi.session().then((result) => { if (result.user) setSession('', result.user); else clearSession(); }).catch(() => clearSession()).finally(() => setHydrated(true)); }, [clearSession, setHydrated, setSession]);
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppErrorBoundary><AppLayout /></AppErrorBoundary>}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<ResidentRegistrationPage />} />
            <Route path="register-agency" element={<AgencyRegistrationPage />} />
            <Route
              path="report"
              element={
                <Protected roles={['Resident']}>
                  <ReportPage />
                </Protected>
              }
            />
            <Route
              path="workspace"
              element={
                <Protected>
                  <WorkspacePage />
                </Protected>
              }
            />
            <Route path="impact" element={<ImpactPage />} />
            <Route path="reports/:id" element={<ReportDetailPage />} />
            <Route path="opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
