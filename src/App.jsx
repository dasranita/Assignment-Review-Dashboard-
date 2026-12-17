import { DataProvider, useData } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/layout/Layout';
import { DashboardSkeleton, ErrorState } from './components/common/States';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppContent() {
  const { status, error, reload, resetDemo } = useData();
  const { currentUser } = useAuth();

  if (status === 'loading') {
    return (
      <Layout>
        <DashboardSkeleton />
      </Layout>
    );
  }

  if (status === 'error') {
    return (
      <Layout>
        <ErrorState message={error} onRetry={reload} onReset={resetDemo} />
      </Layout>
    );
  }

  if (!currentUser) return <LoginPage />;

  return <Layout>{currentUser.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}</Layout>;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DataProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </DataProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
