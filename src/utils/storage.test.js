import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getUsers,
  addUser,
  deleteUser,
  getPosts,
  addPost,
  updatePost,
  deletePost,
  getSession,
  setSession,
  clearSession,
} from './storage.js';

beforeEach(() => {
  localStorage.clear();
});

describe('getUsers', () => {
  it('returns an empty array when no users exist in localStorage', () => {
    const users = getUsers();
    expect(users).toEqual([]);
  });

  it('returns parsed users array from localStorage', () => {
    const mockUsers = [
      {
        id: 'u1',
        displayName: 'Alice',
        username: 'alice',
        password: 'pass123',
        role: 'user',
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(mockUsers));
    const users = getUsers();
    expect(users).toEqual(mockUsers);
    expect(users).toHaveLength(1);
  });

  it('returns an empty array when localStorage contains invalid JSON', () => {
    localStorage.setItem('writespace_users', 'not-valid-json');
    const users = getUsers();
    expect(users).toEqual([]);
  });

  it('returns an empty array when localStorage contains a non-array value', () => {
    localStorage.setItem('writespace_users', JSON.stringify({ foo: 'bar' }));
    const users = getUsers();
    expect(users).toEqual([]);
  });
});

describe('addUser', () => {
  it('adds a user to an empty users list and returns true', () => {
    const user = {
      id: 'u1',
      displayName: 'Bob',
      username: 'bob',
      password: 'secret',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    const result = addUser(user);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_users'));
    expect(stored).toHaveLength(1);
    expect(stored[0]).toEqual(user);
  });

  it('appends a user to an existing users list', () => {
    const existingUser = {
      id: 'u1',
      displayName: 'Alice',
      username: 'alice',
      password: 'pass',
      role: 'user',
      createdAt: '2024-01-01T00:00:00.000Z',
    };
    localStorage.setItem('writespace_users', JSON.stringify([existingUser]));

    const newUser = {
      id: 'u2',
      displayName: 'Bob',
      username: 'bob',
      password: 'secret',
      role: 'admin',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    const result = addUser(newUser);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_users'));
    expect(stored).toHaveLength(2);
    expect(stored[1]).toEqual(newUser);
  });

  it('returns false when localStorage.setItem throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    const user = {
      id: 'u1',
      displayName: 'Bob',
      username: 'bob',
      password: 'secret',
      role: 'user',
      createdAt: '2024-06-01T00:00:00.000Z',
    };
    const result = addUser(user);
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('deleteUser', () => {
  it('removes a user by id and returns true', () => {
    const users = [
      { id: 'u1', displayName: 'Alice', username: 'alice', password: 'p', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      { id: 'u2', displayName: 'Bob', username: 'bob', password: 'p', role: 'user', createdAt: '2024-01-02T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(users));

    const result = deleteUser('u1');
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_users'));
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe('u2');
  });

  it('returns true even when user id does not exist (no-op filter)', () => {
    const users = [
      { id: 'u1', displayName: 'Alice', username: 'alice', password: 'p', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(users));

    const result = deleteUser('nonexistent');
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_users'));
    expect(stored).toHaveLength(1);
  });

  it('returns false when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage error');
    });
    const result = deleteUser('u1');
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('getPosts', () => {
  it('returns an empty array when no posts exist', () => {
    const posts = getPosts();
    expect(posts).toEqual([]);
  });

  it('returns parsed posts array from localStorage', () => {
    const mockPosts = [
      {
        id: 'p1',
        title: 'Hello World',
        content: 'First post content',
        createdAt: '2024-03-01T00:00:00.000Z',
        authorId: 'u1',
        authorName: 'Alice',
      },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(mockPosts));
    const posts = getPosts();
    expect(posts).toEqual(mockPosts);
  });

  it('returns an empty array for invalid JSON in posts', () => {
    localStorage.setItem('writespace_posts', '{broken');
    const posts = getPosts();
    expect(posts).toEqual([]);
  });

  it('returns an empty array when posts value is not an array', () => {
    localStorage.setItem('writespace_posts', JSON.stringify('string-value'));
    const posts = getPosts();
    expect(posts).toEqual([]);
  });
});

describe('addPost', () => {
  it('adds a post to localStorage and returns true', () => {
    const post = {
      id: 'p1',
      title: 'Test Post',
      content: 'Some content',
      createdAt: '2024-05-01T00:00:00.000Z',
      authorId: 'u1',
      authorName: 'Alice',
    };
    const result = addPost(post);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_posts'));
    expect(stored).toHaveLength(1);
    expect(stored[0]).toEqual(post);
  });

  it('appends a post to existing posts', () => {
    const existingPost = {
      id: 'p1',
      title: 'First',
      content: 'Content 1',
      createdAt: '2024-01-01T00:00:00.000Z',
      authorId: 'u1',
      authorName: 'Alice',
    };
    localStorage.setItem('writespace_posts', JSON.stringify([existingPost]));

    const newPost = {
      id: 'p2',
      title: 'Second',
      content: 'Content 2',
      createdAt: '2024-02-01T00:00:00.000Z',
      authorId: 'u2',
      authorName: 'Bob',
    };
    const result = addPost(newPost);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_posts'));
    expect(stored).toHaveLength(2);
    expect(stored[1].id).toBe('p2');
  });

  it('returns false when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    const post = {
      id: 'p1',
      title: 'Test',
      content: 'Content',
      createdAt: '2024-01-01T00:00:00.000Z',
      authorId: 'u1',
      authorName: 'Alice',
    };
    const result = addPost(post);
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('updatePost', () => {
  it('updates an existing post and returns true', () => {
    const posts = [
      {
        id: 'p1',
        title: 'Original Title',
        content: 'Original Content',
        createdAt: '2024-01-01T00:00:00.000Z',
        authorId: 'u1',
        authorName: 'Alice',
      },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(posts));

    const updatedPost = {
      id: 'p1',
      title: 'Updated Title',
      content: 'Updated Content',
      createdAt: '2024-01-01T00:00:00.000Z',
      authorId: 'u1',
      authorName: 'Alice',
    };
    const result = updatePost(updatedPost);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_posts'));
    expect(stored[0].title).toBe('Updated Title');
    expect(stored[0].content).toBe('Updated Content');
  });

  it('returns false when the post id does not exist', () => {
    const posts = [
      {
        id: 'p1',
        title: 'Title',
        content: 'Content',
        createdAt: '2024-01-01T00:00:00.000Z',
        authorId: 'u1',
        authorName: 'Alice',
      },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(posts));

    const result = updatePost({
      id: 'nonexistent',
      title: 'New',
      content: 'New',
      createdAt: '2024-01-01T00:00:00.000Z',
      authorId: 'u1',
      authorName: 'Alice',
    });
    expect(result).toBe(false);
  });

  it('merges updated fields with existing post data', () => {
    const posts = [
      {
        id: 'p1',
        title: 'Original',
        content: 'Original Content',
        createdAt: '2024-01-01T00:00:00.000Z',
        authorId: 'u1',
        authorName: 'Alice',
      },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(posts));

    const result = updatePost({ id: 'p1', title: 'New Title', content: 'New Content' });
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_posts'));
    expect(stored[0].title).toBe('New Title');
    expect(stored[0].content).toBe('New Content');
    expect(stored[0].authorId).toBe('u1');
    expect(stored[0].authorName).toBe('Alice');
  });

  it('returns false when localStorage throws', () => {
    localStorage.setItem('writespace_posts', JSON.stringify([
      { id: 'p1', title: 'T', content: 'C', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'A' },
    ]));
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage error');
    });
    const result = updatePost({ id: 'p1', title: 'New' });
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('deletePost', () => {
  it('removes a post by id and returns true', () => {
    const posts = [
      { id: 'p1', title: 'A', content: 'C', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' },
      { id: 'p2', title: 'B', content: 'D', createdAt: '2024-01-02T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(posts));

    const result = deletePost('p1');
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_posts'));
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe('p2');
  });

  it('returns true even when post id does not exist', () => {
    localStorage.setItem('writespace_posts', JSON.stringify([]));
    const result = deletePost('nonexistent');
    expect(result).toBe(true);
  });

  it('returns false when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage error');
    });
    const result = deletePost('p1');
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('getSession', () => {
  it('returns null when no session exists', () => {
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns parsed session object from localStorage', () => {
    const mockSession = {
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    };
    localStorage.setItem('writespace_session', JSON.stringify(mockSession));
    const session = getSession();
    expect(session).toEqual(mockSession);
  });

  it('returns null when session contains invalid JSON', () => {
    localStorage.setItem('writespace_session', 'invalid{json');
    const session = getSession();
    expect(session).toBeNull();
  });
});

describe('setSession', () => {
  it('stores session in localStorage and returns true', () => {
    const session = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    const result = setSession(session);
    expect(result).toBe(true);

    const stored = JSON.parse(localStorage.getItem('writespace_session'));
    expect(stored).toEqual(session);
  });

  it('overwrites an existing session', () => {
    const session1 = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
    const session2 = { userId: 'u2', username: 'bob', displayName: 'Bob', role: 'admin' };

    setSession(session1);
    setSession(session2);

    const stored = JSON.parse(localStorage.getItem('writespace_session'));
    expect(stored).toEqual(session2);
  });

  it('returns false when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    const result = setSession({ userId: 'u1', username: 'a', displayName: 'A', role: 'user' });
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('clearSession', () => {
  it('removes session from localStorage and returns true', () => {
    const session = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
    localStorage.setItem('writespace_session', JSON.stringify(session));

    const result = clearSession();
    expect(result).toBe(true);
    expect(localStorage.getItem('writespace_session')).toBeNull();
  });

  it('returns true even when no session exists', () => {
    const result = clearSession();
    expect(result).toBe(true);
  });

  it('returns false when localStorage.removeItem throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Storage error');
    });
    const result = clearSession();
    expect(result).toBe(false);
    spy.mockRestore();
  });
});

describe('localStorage key usage', () => {
  it('uses writespace_users key for user operations', () => {
    const user = { id: 'u1', displayName: 'A', username: 'a', password: 'p', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    addUser(user);
    expect(localStorage.getItem('writespace_users')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem('writespace_users'))).toHaveLength(1);
  });

  it('uses writespace_posts key for post operations', () => {
    const post = { id: 'p1', title: 'T', content: 'C', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'A' };
    addPost(post);
    expect(localStorage.getItem('writespace_posts')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem('writespace_posts'))).toHaveLength(1);
  });

  it('uses writespace_session key for session operations', () => {
    const session = { userId: 'u1', username: 'a', displayName: 'A', role: 'user' };
    setSession(session);
    expect(localStorage.getItem('writespace_session')).not.toBeNull();

    clearSession();
    expect(localStorage.getItem('writespace_session')).toBeNull();
  });
});