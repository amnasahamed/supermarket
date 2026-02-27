import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store';
import type { User } from '@/store';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: User['role'][];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectPath = user.role === 'superadmin' 
      ? '/superadmin/dashboard' 
      : '/supermarket/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}

interface PublicRouteProps {
  children: React.ReactNode;
  redirectIfAuthenticated?: boolean;
  allowedForRole?: User['role'];
}

export function PublicRoute({ 
  children, 
  redirectIfAuthenticated = false,
  allowedForRole 
}: PublicRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  if (redirectIfAuthenticated && isAuthenticated && user) {
    const redirectPath = user.role === 'superadmin' 
      ? '/superadmin/dashboard' 
      : '/supermarket/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  if (allowedForRole && user?.role !== allowedForRole) {
    const redirectPath = user?.role === 'superadmin' 
      ? '/superadmin/dashboard' 
      : '/supermarket/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}
