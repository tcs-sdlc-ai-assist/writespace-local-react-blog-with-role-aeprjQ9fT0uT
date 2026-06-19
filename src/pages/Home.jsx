import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts } from '../utils/storage.js';

/**
 * Home component - authenticated blog list page at '/blogs'.
 * Displays a responsive grid of all blog posts sorted newest first.
 * Admin sees edit on all posts; regular users see edit only on their own posts.
 * Shows empty state with CTA to write first post when no posts exist.
 * @returns {JSX.Element}
 */
function Home() {
  const posts = getPosts()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">All Posts</h1>
              <p className="mt-1 text-sm text-gray-600">
                Browse the latest posts from the community.
              </p>
            </div>
            <Link
              to="/write"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
            >
              Write Post
            </Link>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, index) => (
                <BlogCard key={post.id} post={post} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                ✍️
              </div>
              <h2 className="text-xl font-semibold text-gray-900">No posts yet</h2>
              <p className="mt-2 text-gray-600">
                Be the first to share something with the community!
              </p>
              <Link
                to="/write"
                className="mt-6 inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
              >
                Write Your First Post
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Home;