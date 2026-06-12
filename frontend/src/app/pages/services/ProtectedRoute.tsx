// ProtectedRoute.tsx
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = sessionStorage.getItem("token");

  if (!token) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}