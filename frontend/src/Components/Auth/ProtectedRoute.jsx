import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';

export default function ProtectedRoute({ children, requireAdmin = false, allowedRoles = [] }) {
  const { checkingAuth, isLoggedIn, user } = useAuth();
  const location = useLocation();

  if (checkingAuth) return null;

  if (!isLoggedIn) {
    // Save where user wanted to go so we can redirect after login
    return <Navigate to="/account" state={{ from: location }} replace />;
  }

  if (requireAdmin && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
