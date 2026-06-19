import PropTypes from 'prop-types';
import { getAvatar } from './Avatar.jsx';

/**
 * Format an ISO date string to a human-readable format.
 * @param {string} isoString
 * @returns {string}
 */
function formatDate(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/**
 * UserRow component for admin user management.
 * Displays avatar, display name, username, role badge, created date, and delete button.
 * Delete button is disabled for the hard-coded admin and for the current session user (self).
 * @param {{ user: { id: string, displayName: string, username: string, role: string, createdAt: string }, currentUserId: string, onDelete: (userId: string) => void }} props
 * @returns {JSX.Element}
 */
function UserRow({ user, currentUserId, onDelete }) {
  const isHardCodedAdmin = user.username === 'admin';
  const isSelf = user.id === currentUserId;
  const isDeleteDisabled = isHardCodedAdmin || isSelf;

  const roleBadge =
    user.role === 'admin' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-800">
        Admin
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
        User
      </span>
    );

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {getAvatar(user.role)}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">
              {user.displayName}
            </span>
            <span className="text-xs text-gray-500">@{user.username}</span>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        {roleBadge}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-500">
          {formatDate(user.createdAt)}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => onDelete(user.id)}
          disabled={isDeleteDisabled}
          className={`inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            isDeleteDisabled
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-red-600 hover:bg-red-50 hover:text-red-700'
          }`}
          aria-label={`Delete ${user.displayName}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          Delete
        </button>
      </td>
    </tr>
  );
}

UserRow.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  currentUserId: PropTypes.string.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default UserRow;