import { Navigate } from "react-router-dom";

export function ProtectedAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  const token =
    sessionStorage.getItem("token");

  if (!token) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}