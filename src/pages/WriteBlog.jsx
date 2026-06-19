import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { getSession, getPosts, addPost, updatePost } from '../utils/storage.js';
import { isAdmin, isOwner } from '../utils/auth.js';

/**
 * WriteBlog component - blog post creation and editing form page.
 * Used at '/write' (create mode) and '/edit/:id' (edit mode).
 * Title and content fields with validation and inline error messages.
 * Character counter below content field.
 * On save: creates or updates post in localStorage via storage.js, redirects to /blog/:id.
 * Cancel button returns without saving.
 * Edit mode loads existing post; ownership enforced (only author or admin can edit).
 * @returns {JSX.Element}
 */
function WriteBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const session = getSession();
  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const MAX_CONTENT_LENGTH = 5000;
  const MAX_TITLE_LENGTH = 150;

  useEffect(() => {
    if (!session) {
      navigate('/login', { replace: true });
      return;
    }

    if (isEditMode) {
      const posts = getPosts();
      const post = posts.find((p) => p.id === id);

      if (!post) {
        setLoadError('Post not found.');
        return;
      }

      if (!isAdmin(session) && !isOwner(session, post.authorId)) {
        navigate('/blogs', { replace: true });
        return;
      }

      setTitle(post.title);
      setContent(post.content);
    }
  }, [id, isEditMode, navigate, session]);

  /**
   * Validate form fields and return whether the form is valid.
   * @returns {boolean}
   */
  function validate() {
    const newErrors = { title: '', content: '' };
    let valid = true;

    if (!title.trim()) {
      newErrors.title = 'Title is required.';
      valid = false;
    } else if (title.trim().length > MAX_TITLE_LENGTH) {
      newErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or less.`;
      valid = false;
    }

    if (!content.trim()) {
      newErrors.content = 'Content is required.';
      valid = false;
    } else if (content.length > MAX_CONTENT_LENGTH) {
      newErrors.content = `Content must be ${MAX_CONTENT_LENGTH} characters or less.`;
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  }

  /**
   * Handle form submission for creating or updating a post.
   * @param {React.FormEvent} e
   */
  function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      if (isEditMode) {
        const posts = getPosts();
        const existingPost = posts.find((p) => p.id === id);

        if (!existingPost) {
          setLoadError('Post not found.');
          setLoading(false);
          return;
        }

        const updatedPost = {
          ...existingPost,
          title: title.trim(),
          content: content.trim(),
        };

        const success = updatePost(updatedPost);
        if (success) {
          navigate(`/blog/${id}`, { replace: true });
        } else {
          setErrors((prev) => ({ ...prev, content: 'Failed to update post. Please try again.' }));
        }
      } else {
        const postId = crypto.randomUUID();
        const newPost = {
          id: postId,
          title: title.trim(),
          content: content.trim(),
          createdAt: new Date().toISOString(),
          authorId: session.userId,
          authorName: session.displayName,
        };

        const success = addPost(newPost);
        if (success) {
          navigate(`/blog/${postId}`, { replace: true });
        } else {
          setErrors((prev) => ({ ...prev, content: 'Failed to save post. Please try again.' }));
        }
      }
    } catch {
      setErrors((prev) => ({ ...prev, content: 'An unexpected error occurred. Please try again.' }));
    } finally {
      setLoading(false);
    }
  }

  /**
   * Handle cancel button click - navigate back without saving.
   */
  function handleCancel() {
    if (isEditMode) {
      navigate(`/blog/${id}`);
    } else {
      navigate('/blogs');
    }
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              ⚠️
            </div>
            <h2 className="text-xl font-semibold text-gray-900">{loadError}</h2>
            <button
              onClick={() => navigate('/blogs')}
              className="mt-6 inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
            >
              Back to Blogs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? 'Edit Post' : 'Write a New Post'}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              {isEditMode
                ? 'Update your post below.'
                : 'Share your thoughts with the community.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="Enter your post title"
                className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm ${
                  errors.title ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="content"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Content
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errors.content) setErrors((prev) => ({ ...prev, content: '' }));
                }}
                placeholder="Write your post content here..."
                rows={12}
                className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm resize-y ${
                  errors.content ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              <div className="mt-1 flex items-center justify-between">
                {errors.content ? (
                  <p className="text-sm text-red-600">{errors.content}</p>
                ) : (
                  <span />
                )}
                <span
                  className={`text-xs ${
                    content.length > MAX_CONTENT_LENGTH
                      ? 'text-red-600'
                      : 'text-gray-500'
                  }`}
                >
                  {content.length} / {MAX_CONTENT_LENGTH}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center px-5 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                  loading
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                }`}
              >
                {loading
                  ? isEditMode
                    ? 'Updating…'
                    : 'Publishing…'
                  : isEditMode
                    ? 'Update Post'
                    : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default WriteBlog;