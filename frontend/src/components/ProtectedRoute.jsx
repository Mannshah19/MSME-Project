import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { PageLoader } from "@/components/ui";

export default function ProtectedRoute({ children, roles }) {
  const { user, initialized, token } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized && token) return <PageLoader />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const destination =
      user.role === "admin"
        ? "/admin"
        : user.role === "provider"
          ? "/provider/dashboard"
          : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  return children;
}
