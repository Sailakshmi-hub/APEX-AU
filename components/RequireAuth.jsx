import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth, homeFor } from '../context/Auth';
export default function RequireAuth({ role = 'devotee', children }) {
  const loc = useLocation();
  const { user, ready } = useAuth();
  if (!ready) return <p className="container empty">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search, notice: 'Please sign up or log in first to continue.' }} replace />;
  if (role !== 'any' && user.role !== role) return <div className="container empty"><h2>Access denied</h2><p>This page is for {role} accounts.</p><Link className="btn btn-primary" to={homeFor(user)}>Go to my pages</Link></div>;
  return children;
}
