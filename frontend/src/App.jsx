import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe } from "@/store/slices/authSlice";
import { PageLoader } from "@/components/ui";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";

const HomePage = lazy(() => import("@/pages/HomePage"));
const ServicesPage = lazy(() => import("@/pages/ServicesPage"));
const ServiceDetailPage = lazy(() => import("@/pages/ServiceDetailPage"));
const ProvidersPage = lazy(() => import("@/pages/ProvidersPage"));
const InfoPage = lazy(() => import("@/pages/InfoPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));
const NotificationsPage = lazy(() => import("@/pages/NotificationsPage"));

const UserDashboard = lazy(() => import("@/pages/user/UserDashboard"));
const BusinessPassportPage = lazy(() => import("@/pages/user/BusinessPassportPage"));
const RequestDetailPage = lazy(() => import("@/pages/user/RequestDetailPage"));
const ComplaintsPage = lazy(() => import("@/pages/user/ComplaintsPage"));
const ProfilePage = lazy(() => import("@/pages/user/ProfilePage"));
const UserRequestsPage = lazy(() => import("@/pages/user/UserRequestsPage"));
const SubscriptionsPage = lazy(() => import("@/pages/user/SubscriptionsPage"));
const ComplianceCalendarPage = lazy(
  () => import("@/pages/user/ComplianceCalendarPage"),
);
const DelayedPaymentsPage = lazy(
  () => import("@/pages/user/DelayedPaymentsPage"),
);

const ProviderDashboard = lazy(
  () => import("@/pages/provider/ProviderDashboard"),
);
const ProviderRequestsPage = lazy(
  () => import("@/pages/provider/ProviderRequestsPage"),
);
const ProviderRequestDetail = lazy(
  () => import("@/pages/provider/ProviderRequestDetail"),
);
const ProviderProfilePage = lazy(
  () => import("@/pages/provider/ProviderProfilePage"),
);
const ProviderServicesPage = lazy(
  () => import("@/pages/provider/ProviderServicesPage"),
);
const ProviderEarningsPage = lazy(
  () => import("@/pages/provider/ProviderEarningsPage"),
);

const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminProvidersPage = lazy(
  () => import("@/pages/admin/AdminProvidersPage"),
);
const AdminComplaintsPage = lazy(
  () => import("@/pages/admin/AdminComplaintsPage"),
);
const AdminServicesPage = lazy(() => import("@/pages/admin/AdminServicesPage"));
const AdminUsersPage = lazy(() => import("@/pages/admin/AdminUsersPage"));
const AdminCategoriesPage = lazy(
  () => import("@/pages/admin/AdminCategoriesPage"),
);
const AdminPaymentsPage = lazy(() => import("@/pages/admin/AdminPaymentsPage"));
const AdminRequestsPage = lazy(() => import("@/pages/admin/AdminRequestsPage"));

export default function App() {
  const dispatch = useDispatch();
  const { token, initialized } = useSelector((s) => s.auth);

  useEffect(() => {
    if (token && !initialized) dispatch(fetchMe());
  }, [token, initialized, dispatch]);

  if (token && !initialized) return <PageLoader />;

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="/providers" element={<ProvidersPage />} />
          <Route path="/providers/:id" element={<ProvidersPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/about" element={<InfoPage />} />
          <Route path="/privacy" element={<InfoPage />} />
          <Route path="/terms" element={<InfoPage />} />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <ComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute>
                <RequestDetailPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["user"]}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/requests"
            element={
              <ProtectedRoute roles={["user"]}>
                <UserRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/passport"
            element={
              <ProtectedRoute roles={["user"]}>
                <BusinessPassportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/subscriptions"
            element={
              <ProtectedRoute roles={["user"]}>
                <SubscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/calendar"
            element={
              <ProtectedRoute roles={["user"]}>
                <ComplianceCalendarPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/delayed-payments"
            element={
              <ProtectedRoute roles={["user"]}>
                <DelayedPaymentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/dashboard"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/requests"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/requests/:id"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderRequestDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/profile"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/services"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/earnings"
            element={
              <ProtectedRoute roles={["provider"]}>
                <ProviderEarningsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/providers"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminProvidersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminPaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminRequestsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
