import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { Layout } from './components/Layout';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProductsPage } from './pages/ProductsPage';
import { ContentStudioPage } from './pages/ContentStudioPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { AudiencePage } from './pages/AudiencePage';
import { OffersPage } from './pages/OffersPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BusinessPlanPage } from './pages/BusinessPlanPage';

export default function App() {
  return (
    <AppErrorBoundary>
      <WorkspaceProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/content" element={<ContentStudioPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/audience" element={<AudiencePage />} />
              <Route path="/offers" element={<OffersPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/business-plan" element={<BusinessPlanPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </WorkspaceProvider>
    </AppErrorBoundary>
  );
}
