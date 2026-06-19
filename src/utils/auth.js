import { getUsers, addUser, getSession, setSession, clearSession } from './storage.js';

/**
 * Attempt to log in with the given credentials.
 * Checks hard-coded admin first, then localStorage users.
 * @param {string} username
 * @param {string} password
 * @returns {{ success: boolean, session?: { userId: string, username: string, displayName: string, role: string }, error?: string }}
 */
export function login(username, password) {
  if (!username || !password) {
    return { success: false, error: 'Username and password are required.' };
  }

  // Check hard-coded admin credentials
  if (username === 'admin' && password === 'admin123') {
    const session = {
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    };
    setSession(session);
    return { success: true, session };
  }

  // Check localStorage users
  const users = getUsers();
  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return { success: false, error: 'Invalid username or password.' };
  }

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
  setSession(session);
  return { success: true, session };
}

/**
 * Register a new user.
 * Validates uniqueness, creates user with 'user' role, saves to localStorage, and sets session.
 * @param {string} displayName
 * @param {string} username
 * @param {string} password
 * @returns {{ success: boolean, session?: { userId: string, username: string, displayName: string, role: string }, error?: string }}
 */
export function register(displayName, username, password) {
  if (!displayName || !username || !password) {
    return { success: false, error: 'All fields are required.' };
  }

  // Check if username is reserved
  if (username === 'admin') {
    return { success: false, error: 'Username already exists.' };
  }

  // Check uniqueness
  const users = getUsers();
  if (users.some((u) => u.username === username)) {
    return { success: false, error: 'Username already exists.' };
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const user = {
    id,
    displayName,
    username,
    password,
    role: 'user',
    createdAt,
  };

  const added = addUser(user);
  if (!added) {
    return { success: false, error: 'Failed to save user. Please try again.' };
  }

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
  setSession(session);
  return { success: true, session };
}

/**
 * Log out the current user by clearing the session.
 * @returns {void}
 */
export function logout() {
  clearSession();
}

/**
 * Check if the given session belongs to an admin.
 * @param {{ userId: string, username: string, displayName: string, role: string } | null} session
 * @returns {boolean}
 */
export function isAdmin(session) {
  if (!session) return false;
  return session.role === 'admin';
}

/**
 * Check if the given session user is the owner of a resource.
 * @param {{ userId: string, username: string, displayName: string, role: string } | null} session
 * @param {string} authorId
 * @returns {boolean}
 */
export function isOwner(session, authorId) {
  if (!session) return false;
  return session.userId === authorId;
}