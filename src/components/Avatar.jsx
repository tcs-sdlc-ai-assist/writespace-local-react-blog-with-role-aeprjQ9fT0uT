import PropTypes from 'prop-types';

/**
 * Returns a role-distinct avatar JSX element.
 * @param {string} role - The user role ('admin' or 'user')
 * @returns {JSX.Element} A circular div with a centered emoji
 */
export function getAvatar(role) {
  const isAdminRole = role === 'admin';
  const emoji = isAdminRole ? '👑' : '📖';
  const bgClass = isAdminRole ? 'bg-violet-500' : 'bg-indigo-500';

  return (
    <div
      className={`${bgClass} w-8 h-8 rounded-full flex items-center justify-center text-sm`}
      aria-label={isAdminRole ? 'Admin avatar' : 'User avatar'}
    >
      {emoji}
    </div>
  );
}

/**
 * Avatar component that renders a role-distinct circular avatar.
 * @param {{ role: string }} props
 * @returns {JSX.Element}
 */
function Avatar({ role }) {
  return getAvatar(role);
}

Avatar.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Avatar;