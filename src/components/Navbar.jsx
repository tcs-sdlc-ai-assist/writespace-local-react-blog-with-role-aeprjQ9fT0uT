import { Link, useNavigate } from 'react-router-dom';
import { getSession } from '../utils/storage.js';
import { isAdmin, logout } from '../utils/auth.js';
import { getAvatar } from './Avatar.jsx';

/**
 * Navbar component for authenticated pages.
 * Displays app name, navigation links (Blogs, Write), and user info (avatar, display name).
 * Admin sees additional links (Dashboard, Users).
 * Logout button clears session and redirects to '/'.
 * @returns {JSX.Element}
 */
function Navbar() {
  const navigate = useNavigate();
  const session = getSession();
  const authenticated = !!session;
  const admin = authenticated && isAdmin(session);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-indigo-600">WriteSpace</span>
            </Link>
            {authenticated && (
              <div className="hidden sm:flex items-center gap-4">
                <Link
                  to="/blogs"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Blogs
                </Link>
                <Link
                  to="/write"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Write
                </Link>
                {admin && (
                  <>
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/admin/users"
                      className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                    >
                      Users
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {authenticated && session ? (
              <>
                <div className="flex items-center gap-2">
                  {getAvatar(session.role)}
                  <span className="hidden sm:inline text-sm font-medium text-gray-800">
                    {session.displayName}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  Logout
                </button>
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

export default Navbar;