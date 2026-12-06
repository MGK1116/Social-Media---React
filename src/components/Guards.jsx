import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "./Spinner.jsx";

export function ProtectedRoute() {
  const { token, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner full />;
  return token ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

export function GuestRoute() {
  const { token, loading } = useAuth();
  if (loading) return <Spinner full />;
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
