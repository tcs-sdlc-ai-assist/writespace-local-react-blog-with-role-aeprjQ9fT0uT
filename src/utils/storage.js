const USERS_KEY = 'writespace_users';
const POSTS_KEY = 'writespace_posts';
const SESSION_KEY = 'writespace_session';

/**
 * Get all users from localStorage.
 * @returns {Array<{id: string, displayName: string, username: string, password: string, role: string, createdAt: string}>}
 */
export function getUsers() {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to get users from localStorage:', e);
    return [];
  }
}

/**
 * Add a user to localStorage.
 * @param {{id: string, displayName: string, username: string, password: string, role: string, createdAt: string}} user
 * @returns {boolean}
 */
export function addUser(user) {
  try {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  } catch (e) {
    console.error('Failed to add user to localStorage:', e);
    return false;
  }
}

/**
 * Delete a user by id from localStorage.
 * @param {string} userId
 * @returns {boolean}
 */
export function deleteUser(userId) {
  try {
    const users = getUsers();
    const filtered = users.filter((u) => u.id !== userId);
    localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error('Failed to delete user from localStorage:', e);
    return false;
  }
}

/**
 * Get all posts from localStorage.
 * @returns {Array<{id: string, title: string, content: string, createdAt: string, authorId: string, authorName: string}>}
 */
export function getPosts() {
  try {
    const data = localStorage.getItem(POSTS_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to get posts from localStorage:', e);
    return [];
  }
}

/**
 * Add a post to localStorage.
 * @param {{id: string, title: string, content: string, createdAt: string, authorId: string, authorName: string}} post
 * @returns {boolean}
 */
export function addPost(post) {
  try {
    const posts = getPosts();
    posts.push(post);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    return true;
  } catch (e) {
    console.error('Failed to add post to localStorage:', e);
    return false;
  }
}

/**
 * Update an existing post by id in localStorage.
 * @param {{id: string, title: string, content: string, createdAt: string, authorId: string, authorName: string}} updatedPost
 * @returns {boolean}
 */
export function updatePost(updatedPost) {
  try {
    const posts = getPosts();
    const index = posts.findIndex((p) => p.id === updatedPost.id);
    if (index === -1) return false;
    posts[index] = { ...posts[index], ...updatedPost };
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    return true;
  } catch (e) {
    console.error('Failed to update post in localStorage:', e);
    return false;
  }
}

/**
 * Delete a post by id from localStorage.
 * @param {string} postId
 * @returns {boolean}
 */
export function deletePost(postId) {
  try {
    const posts = getPosts();
    const filtered = posts.filter((p) => p.id !== postId);
    localStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error('Failed to delete post from localStorage:', e);
    return false;
  }
}

/**
 * Get the current session from localStorage.
 * @returns {{userId: string, username: string, displayName: string, role: string} | null}
 */
export function getSession() {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to get session from localStorage:', e);
    return null;
  }
}

/**
 * Set the current session in localStorage.
 * @param {{userId: string, username: string, displayName: string, role: string}} session
 * @returns {boolean}
 */
export function setSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  } catch (e) {
    console.error('Failed to set session in localStorage:', e);
    return false;
  }
}

/**
 * Clear the current session from localStorage.
 * @returns {boolean}
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    return true;
  } catch (e) {
    console.error('Failed to clear session from localStorage:', e);
    return false;
  }
}