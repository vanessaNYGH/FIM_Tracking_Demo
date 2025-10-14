import { useAuth } from "../state/AuthContext.jsx";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>Loading...</div>;
  }

  return user ? <Outlet /> : <Navigate to="/" />;
}