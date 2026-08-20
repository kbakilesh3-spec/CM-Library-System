import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/ui/Toast';
import { MainLayout } from './components/layout/MainLayout';

// Staff & Admin Pages
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { CirculationDeskPage } from './pages/circulation/CirculationDeskPage';
import { TransactionsPage } from './pages/circulation/TransactionsPage';
import { BookCatalogPage } from './pages/books/BookCatalogPage';
import { MemberListPage } from './pages/members/MemberListPage';
import { ReservationsPage } from './pages/reservations/ReservationsPage';
import { FinesPage } from './pages/fines/FinesPage';
import { PurchaseOrdersPage } from './pages/acquisitions/PurchaseOrdersPage';
import { SuppliersPage } from './pages/acquisitions/SuppliersPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { ShelvesPage } from './pages/inventory/ShelvesPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { HolidaysPage } from './pages/settings/HolidaysPage';
import { AuditLogsPage } from './pages/settings/AuditLogsPage';
import { UsersPage } from './pages/settings/UsersPage';

// Member Portal Pages
import { MemberPortalDashboard } from './pages/member-portal/MemberPortalDashboard';
import { MyLoansPage } from './pages/member-portal/MyLoansPage';
import { MyReservationsPage } from './pages/member-portal/MyReservationsPage';
import { MyFinesPage } from './pages/member-portal/MyFinesPage';
import { BrowseCatalogPage } from './pages/member-portal/BrowseCatalogPage';
import { MyProfilePage } from './pages/member-portal/MyProfilePage';

import { NotFoundPage } from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Guard for authenticated staff/admin
const StaffRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, isStaff, isMember } = useAuth();
  if (isLoading) return <div className="p-8 text-center text-slate-400">Authenticating...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isMember) return <Navigate to="/member/dashboard" replace />;
  return <>{children}</>;
};

// Guard for super admins only
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, isAdmin, isMember } = useAuth();
  if (isLoading) return <div className="p-8 text-center text-slate-400">Authenticating...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isMember) return <Navigate to="/member/dashboard" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// Guard for members (students & faculty)
const MemberRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, isMember } = useAuth();
  if (isLoading) return <div className="p-8 text-center text-slate-400">Authenticating...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isMember) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// Dynamic Home Redirection
const HomeRedirect: React.FC = () => {
  const { isAuthenticated, isLoading, isMember } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return isMember ? <Navigate to="/member/dashboard" replace /> : <Navigate to="/dashboard" replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Auth */}
                <Route path="/login" element={<LoginPage />} />

                {/* Staff & Admin Routes Wrapped in MainLayout */}
                <Route
                  element={
                    <StaffRoute>
                      <MainLayout />
                    </StaffRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/circulation" element={<CirculationDeskPage />} />
                  <Route path="/transactions" element={<TransactionsPage />} />
                  <Route path="/books" element={<BookCatalogPage />} />
                  <Route path="/book-copies" element={<BookCatalogPage />} />
                  <Route path="/members" element={<MemberListPage />} />
                  <Route path="/reservations" element={<ReservationsPage />} />
                  <Route path="/fines" element={<FinesPage />} />
                  <Route path="/acquisitions" element={<PurchaseOrdersPage />} />
                  <Route path="/suppliers" element={<SuppliersPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/shelves" element={<ShelvesPage />} />
                  <Route path="/reports" element={<ReportsPage />} />

                  {/* Super Admin only routes */}
                  <Route
                    path="/settings"
                    element={
                      <AdminRoute>
                        <SettingsPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/holidays"
                    element={
                      <AdminRoute>
                        <HolidaysPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/audit-logs"
                    element={
                      <AdminRoute>
                        <AuditLogsPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/users"
                    element={
                      <AdminRoute>
                        <UsersPage />
                      </AdminRoute>
                    }
                  />
                </Route>

                {/* Member Portal Routes Wrapped in MainLayout */}
                <Route
                  element={
                    <MemberRoute>
                      <MainLayout />
                    </MemberRoute>
                  }
                >
                  <Route path="/member/dashboard" element={<MemberPortalDashboard />} />
                  <Route path="/member/catalog" element={<BrowseCatalogPage />} />
                  <Route path="/member/my-loans" element={<MyLoansPage />} />
                  <Route path="/member/my-reservations" element={<MyReservationsPage />} />
                  <Route path="/member/my-fines" element={<MyFinesPage />} />
                  <Route path="/member/my-card" element={<MyProfilePage />} />
                  <Route path="/member/profile" element={<MyProfilePage />} />
                </Route>

                {/* Root Redirection */}
                <Route path="/" element={<HomeRedirect />} />

                {/* 404 Not Found */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
