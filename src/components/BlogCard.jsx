import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { getAvatar } from './Avatar.jsx';
import { getSession } from '../utils/storage.js';
import { isAdmin, isOwner } from '../utils/auth.js';

const ACCENT_COLORS = [
  'border-violet-500',
  'border-indigo-500',
  'border-blue-500',
  'border-emerald-500',
  'border-amber-500',
  'border-rose-500',
];

/**
 * Truncate content to a given max length and append ellipsis if needed.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
function truncate(text, maxLength = 120) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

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
 * BlogCard component that renders a blog post summary card.
 * @param {{ post: { id: string, title: string, content: string, createdAt: string, authorId: string, authorName: string }, index: number }} props
 * @returns {JSX.Element}
 */
function BlogCard({ post, index }) {
  const session = getSession();
  const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];
  const canEdit = session && (isAdmin(session) || isOwner(session, post.authorId));
  const authorRole = post.authorId === 'admin' ? 'admin' : 'user';

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-l-4 ${accentColor} flex flex-col justify-between h-full overflow-hidden hover:shadow-lg transition-shadow`}
    >
      <div className="p-5 flex-1">
        <Link to={`/blog/${post.id}`} className="block">
          <h3 className="text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-2">
            {post.title}
          </h3>
        </Link>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          {truncate(post.content)}
        </p>
      </div>
      <div className="px-5 pb-4 pt-2 flex items-center justify-between border-t border-gray-100">
        <div className="flex items-center gap-2">
          {getAvatar(authorRole)}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-800">
              {post.authorName}
            </span>
            <span className="text-xs text-gray-500">
              {formatDate(post.createdAt)}
            </span>
          </div>
        </div>
        {canEdit && (
          <Link
            to={`/edit/${post.id}`}
            className="text-gray-400 hover:text-indigo-600 transition-colors"
            aria-label={`Edit ${post.title}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  );
}

BlogCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
  }).isRequired,
  index: PropTypes.number.isRequired,
};

export default BlogCard;