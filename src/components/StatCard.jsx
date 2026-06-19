import PropTypes from 'prop-types';

/**
 * StatCard component for admin dashboard.
 * Displays a label, count value, and icon/emoji with a custom background color.
 * @param {{ label: string, count: number, icon: string, bgColor: string }} props
 * @returns {JSX.Element}
 */
function StatCard({ label, count, icon, bgColor = 'bg-indigo-500' }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-5 flex items-center gap-4">
        <div
          className={`${bgColor} w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0`}
        >
          {icon}
        </div>
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-gray-900">{count}</span>
          <span className="text-sm text-gray-500">{label}</span>
        </div>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  icon: PropTypes.string.isRequired,
  bgColor: PropTypes.string,
};

export default StatCard;