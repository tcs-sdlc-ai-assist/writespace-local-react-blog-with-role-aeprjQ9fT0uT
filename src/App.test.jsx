import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { getSession } from './utils/storage.js';
import { isAdmin } from './utils/auth.js';

vi.mock('./utils/storage.js', () => ({
  getSession: vi.fn(),
  getPosts: vi.fn(() => []),
  getUsers: vi.fn(() => []),
  addPost: vi.fn(() => true),
  updatePost: vi.fn(() => true),
  deletePost: vi.fn(() => true),
  addUser: vi.fn(() => true),
  deleteUser: vi.fn(() => true),
  setSession: vi.fn(() => true),
  clearSession: vi.fn(() => true),
}));

vi.mock('./utils/auth.js', () => ({
  isAdmin: vi.fn(),
  isOwner: vi.fn(() => false),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
}));

function renderWithRouter(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<div>Landing Page</div>} />
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/register" element={<div>Register Page</div>} />
        <Route
          path="/blogs"
          element={
            <ProtectedRoute>
              <div>Home Page</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/write"
          element={
            <ProtectedRoute>
              <div>Write Blog Page</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit/:id"
          element={
            <ProtectedRoute>
              <div>Edit Blog Page</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/blog/:id"
          element={
            <ProtectedRoute>
              <div>Read Blog Page</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <div>Admin Dashboard</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <div>User Management Page</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockReturnValue(null);
  isAdmin.mockReturnValue(false);
});

describe('Public routes', () => {
  it('renders the landing page at "/"', () => {
    renderWithRouter(['/']);
    expect(screen.getByText('Landing Page')).toBeInTheDocument();
  });

  it('renders the login page at "/login"', () => {
    renderWithRouter(['/login']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders the register page at "/register"', () => {
    renderWithRouter(['/register']);
    expect(screen.getByText('Register Page')).toBeInTheDocument();
  });

  it('renders public routes without authentication', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/']);
    expect(screen.getByText('Landing Page')).toBeInTheDocument();
  });
});

describe('Protected routes redirect unauthenticated users to login', () => {
  it('redirects /blogs to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/blogs']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Home Page')).not.toBeInTheDocument();
  });

  it('redirects /write to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/write']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Write Blog Page')).not.toBeInTheDocument();
  });

  it('redirects /edit/:id to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/edit/some-id']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Edit Blog Page')).not.toBeInTheDocument();
  });

  it('redirects /blog/:id to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/blog/some-id']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Read Blog Page')).not.toBeInTheDocument();
  });

  it('redirects /admin to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/admin']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument();
  });

  it('redirects /admin/users to /login when not authenticated', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/admin/users']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('User Management Page')).not.toBeInTheDocument();
  });
});

describe('Protected routes render for authenticated users', () => {
  const userSession = {
    userId: 'u1',
    username: 'alice',
    displayName: 'Alice',
    role: 'user',
  };

  it('renders /blogs for authenticated user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/blogs']);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  it('renders /write for authenticated user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/write']);
    expect(screen.getByText('Write Blog Page')).toBeInTheDocument();
  });

  it('renders /edit/:id for authenticated user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/edit/post-1']);
    expect(screen.getByText('Edit Blog Page')).toBeInTheDocument();
  });

  it('renders /blog/:id for authenticated user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/blog/post-1']);
    expect(screen.getByText('Read Blog Page')).toBeInTheDocument();
  });
});

describe('Admin routes redirect non-admin users to /blogs', () => {
  const userSession = {
    userId: 'u1',
    username: 'alice',
    displayName: 'Alice',
    role: 'user',
  };

  it('redirects /admin to /blogs for non-admin user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/admin']);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument();
  });

  it('redirects /admin/users to /blogs for non-admin user', () => {
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/admin/users']);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
    expect(screen.queryByText('User Management Page')).not.toBeInTheDocument();
  });
});

describe('Admin routes render for admin users', () => {
  const adminSession = {
    userId: 'admin',
    username: 'admin',
    displayName: 'Admin',
    role: 'admin',
  };

  it('renders /admin for admin user', () => {
    getSession.mockReturnValue(adminSession);
    isAdmin.mockReturnValue(true);
    renderWithRouter(['/admin']);
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('renders /admin/users for admin user', () => {
    getSession.mockReturnValue(adminSession);
    isAdmin.mockReturnValue(true);
    renderWithRouter(['/admin/users']);
    expect(screen.getByText('User Management Page')).toBeInTheDocument();
  });

  it('renders /blogs for admin user', () => {
    getSession.mockReturnValue(adminSession);
    isAdmin.mockReturnValue(true);
    renderWithRouter(['/blogs']);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  it('renders /write for admin user', () => {
    getSession.mockReturnValue(adminSession);
    isAdmin.mockReturnValue(true);
    renderWithRouter(['/write']);
    expect(screen.getByText('Write Blog Page')).toBeInTheDocument();
  });
});

describe('ProtectedRoute calls getSession and isAdmin correctly', () => {
  it('calls getSession when accessing a protected route', () => {
    getSession.mockReturnValue(null);
    renderWithRouter(['/blogs']);
    expect(getSession).toHaveBeenCalled();
  });

  it('calls isAdmin when accessing an admin-only route with a session', () => {
    const userSession = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/admin']);
    expect(isAdmin).toHaveBeenCalledWith(userSession);
  });

  it('does not call isAdmin for non-adminOnly protected routes', () => {
    const userSession = {
      userId: 'u1',
      username: 'alice',
      displayName: 'Alice',
      role: 'user',
    };
    getSession.mockReturnValue(userSession);
    isAdmin.mockReturnValue(false);
    renderWithRouter(['/blogs']);
    expect(isAdmin).not.toHaveBeenCalled();
  });
});