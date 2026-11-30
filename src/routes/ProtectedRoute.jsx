import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, authLoading } = useAuth();
  if (authLoading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Checking your session…</div>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
