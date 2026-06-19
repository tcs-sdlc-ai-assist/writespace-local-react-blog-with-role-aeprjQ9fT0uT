import { describe, it, expect, beforeEach, vi } from 'vitest';
import { login, register, logout, isAdmin, isOwner } from './auth.js';
import { getSession, getUsers, clearSession } from './storage.js';

beforeEach(() => {
  localStorage.clear();
});

describe('login', () => {
  it('returns error when username is empty', () => {
    const result = login('', 'password');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username and password are required.');
  });

  it('returns error when password is empty', () => {
    const result = login('admin', '');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username and password are required.');
  });

  it('returns error when both username and password are empty', () => {
    const result = login('', '');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username and password are required.');
  });

  it('logs in hard-coded admin with correct credentials', () => {
    const result = login('admin', 'admin123');
    expect(result.success).toBe(true);
    expect(result.session).toEqual({
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    });
  });

  it('sets session in localStorage after successful admin login', () => {
    login('admin', 'admin123');
    const session = getSession();
    expect(session).not.toBeNull();
    expect(session.userId).toBe('admin');
    expect(session.role).toBe('admin');
  });

  it('rejects hard-coded admin with wrong password', () => {
    const result = login('admin', 'wrongpassword');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid username or password.');
  });

  it('logs in a localStorage user with correct credentials', () => {
    const user = {
      id: 'u1',
      displayName: 'Alice',
      username: 'alice',
      password: 'alice123',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    const result = login('alice', 'alice123');
    expect(result.success).toBe(true);
    expect(result.session).toEqual({
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    });
  });

  it('sets session in localStorage after successful user login', () => {
    const user = {
      id: 'u1',
      displayName: 'Alice',
      username: 'alice',
      password: 'alice123',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    login('alice', 'alice123');
    const session = getSession();
    expect(session).not.toBeNull();
    expect(session.userId).toBe('u1');
    expect(session.username).toBe('alice');
  });

  it('rejects a localStorage user with wrong password', () => {
    const user = {
      id: 'u1',
      displayName: 'Alice',
      username: 'alice',
      password: 'alice123',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    const result = login('alice', 'wrongpass');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid username or password.');
  });

  it('rejects a nonexistent username', () => {
    const result = login('nonexistent', 'password');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid username or password.');
  });

  it('logs in a localStorage admin user with correct credentials', () => {
    const user = {
      id: 'u2',
      displayName: 'SuperAdmin',
      username: 'superadmin',
      password: 'super123',
      role: 'admin',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    const result = login('superadmin', 'super123');
    expect(result.success).toBe(true);
    expect(result.session.role).toBe('admin');
    expect(result.session.userId).toBe('u2');
  });

  it('prefers hard-coded admin over localStorage user with same username', () => {
    const user = {
      id: 'u-fake-admin',
      displayName: 'Fake Admin',
      username: 'admin',
      password: 'admin123',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    const result = login('admin', 'admin123');
    expect(result.success).toBe(true);
    expect(result.session.userId).toBe('admin');
    expect(result.session.role).toBe('admin');
    expect(result.session.displayName).toBe('Admin');
  });
});

describe('register', () => {
  it('returns error when displayName is empty', () => {
    const result = register('', 'alice', 'pass123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('returns error when username is empty', () => {
    const result = register('Alice', '', 'pass123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('returns error when password is empty', () => {
    const result = register('Alice', 'alice', '');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('returns error when username is "admin" (reserved)', () => {
    const result = register('Admin User', 'admin', 'pass123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username already exists.');
  });

  it('returns error when username already exists in localStorage', () => {
    const user = {
      id: 'u1',
      displayName: 'Alice',
      username: 'alice',
      password: 'pass',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([user]));

    const result = register('Another Alice', 'alice', 'newpass');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username already exists.');
  });

  it('successfully registers a new user', () => {
    const result = register('Bob', 'bob', 'bob123');
    expect(result.success).toBe(true);
    expect(result.session).toBeDefined();
    expect(result.session.username).toBe('bob');
    expect(result.session.displayName).toBe('Bob');
    expect(result.session.role).toBe('user');
    expect(result.session.userId).toBeDefined();
  });

  it('saves the new user to localStorage', () => {
    register('Bob', 'bob', 'bob123');
    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0].username).toBe('bob');
    expect(users[0].displayName).toBe('Bob');
    expect(users[0].password).toBe('bob123');
    expect(users[0].role).toBe('user');
    expect(users[0].createdAt).toBeDefined();
    expect(users[0].id).toBeDefined();
  });

  it('sets session in localStorage after successful registration', () => {
    register('Bob', 'bob', 'bob123');
    const session = getSession();
    expect(session).not.toBeNull();
    expect(session.username).toBe('bob');
    expect(session.displayName).toBe('Bob');
    expect(session.role).toBe('user');
  });

  it('registers multiple unique users', () => {
    const result1 = register('Alice', 'alice', 'pass1');
    expect(result1.success).toBe(true);

    const result2 = register('Bob', 'bob', 'pass2');
    expect(result2.success).toBe(true);

    const users = getUsers();
    expect(users).toHaveLength(2);
  });

  it('returns false when localStorage.setItem throws during addUser', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    const result = register('Charlie', 'charlie', 'pass123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Failed to save user. Please try again.');
    spy.mockRestore();
  });
});

describe('logout', () => {
  it('clears the session from localStorage', () => {
    login('admin', 'admin123');
    expect(getSession()).not.toBeNull();

    logout();
    expect(getSession()).toBeNull();
  });

  it('does not throw when no session exists', () => {
    expect(() => logout()).not.toThrow();
  });
});

describe('isAdmin', () => {
  it('returns true for a session with admin role', () => {
    const session = {
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    };
    expect(isAdmin(session)).toBe(true);
  });

  it('returns false for a session with user role', () => {
    const session = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    expect(isAdmin(session)).toBe(false);
  });

  it('returns false for null session', () => {
    expect(isAdmin(null)).toBe(false);
  });

  it('returns false for undefined session', () => {
    expect(isAdmin(undefined)).toBe(false);
  });

  it('returns false for a session with an unknown role', () => {
    const session = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'moderator',
    };
    expect(isAdmin(session)).toBe(false);
  });
});

describe('isOwner', () => {
  it('returns true when session userId matches authorId', () => {
    const session = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    expect(isOwner(session, 'u1')).toBe(true);
  });

  it('returns false when session userId does not match authorId', () => {
    const session = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    expect(isOwner(session, 'u2')).toBe(false);
  });

  it('returns false for null session', () => {
    expect(isOwner(null, 'u1')).toBe(false);
  });

  it('returns false for undefined session', () => {
    expect(isOwner(undefined, 'u1')).toBe(false);
  });

  it('returns true for admin session matching admin authorId', () => {
    const session = {
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    };
    expect(isOwner(session, 'admin')).toBe(true);
  });

  it('returns false for admin session with non-matching authorId', () => {
    const session = {
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    };
    expect(isOwner(session, 'u1')).toBe(false);
  });
});