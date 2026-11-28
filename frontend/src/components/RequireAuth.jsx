import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

export default function RequireAuth({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin/siswa" : "/guru"} replace />;
  }

  return children;
}
