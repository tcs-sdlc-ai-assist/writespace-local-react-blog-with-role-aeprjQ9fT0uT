import { Link } from 'react-router-dom';
import { getSession } from '../utils/storage.js';
import { isAdmin } from '../utils/auth.js';
import { getAvatar } from './Avatar.jsx';

/**
 * PublicNavbar component for public/unauthenticated pages.
 * Displays app name/logo. Shows 'Login' and 'Get Started' buttons for guests.
 * For authenticated users, shows avatar and dashboard CTA.
 * @returns {JSX.Element}
 */
function PublicNavbar() {
  const session = getSession();
  const authenticated = !!session;
  const dashboardPath = authenticated && isAdmin(session) ? '/admin' : '/dashboard';

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-indigo-600">WriteSpace</span>
          </Link>
          <div className="flex items-center gap-3">
            {authenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
                >
                  Dashboard
                </Link>
                <Link to={dashboardPath} className="flex items-center">
                  {getAvatar(session.role)}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default PublicNavbar;