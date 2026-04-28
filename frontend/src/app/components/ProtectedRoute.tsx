import { ReactElement } from "react";
import { Navigate, useLocation } from "react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

type AllowedRole = "student" | "company" | "mentor" | "admin";

interface ProtectedRouteProps {
  children: ReactElement;
  allowedRoles?: AllowedRole[];
}

function getHomePathForUser(user: {
  role?: string;
  is_superuser?: boolean;
} | null): string {
  if (!user) return "/login";
  if (user.is_superuser) return "/admin";
  if (user.role === "company") return "/company";
  return "/student";
}

function resolveUserRole(user: { role?: string; is_superuser?: boolean } | null): AllowedRole | null {
  if (!user) return null;
  if (user.is_superuser) return "admin";
  if (user.role === "company") return "company";
  if (user.role === "mentor") return "mentor";
  return "student";
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  const currentRole = resolveUserRole(user);
  if (allowedRoles && currentRole && !allowedRoles.includes(currentRole)) {
    return <Navigate to={getHomePathForUser(user)} replace />;
  }

  return children;
}
