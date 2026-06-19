import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import { getSession } from '../utils/storage.js';
import { isAdmin } from '../utils/auth.js';

/**
 * ProtectedRoute component for client-side route protection with role-based access control.
 * Checks for a valid session in localStorage.
 * Redirects unauthenticated users to '/login'.
 * If 'adminOnly' is true, redirects non-admin users to '/blogs'.
 * Renders children if the user is authorized.
 * @param {{ children: React.ReactNode, adminOnly?: boolean }} props
 * @returns {JSX.Element}
 */
function ProtectedRoute({ children, adminOnly = false }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin(session)) {
    return <Navigate to="/blogs" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  adminOnly: PropTypes.bool,
};

export default ProtectedRoute;