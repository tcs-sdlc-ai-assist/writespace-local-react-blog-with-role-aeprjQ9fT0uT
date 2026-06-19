# Changelog

All notable changes to the WriteSpace project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2024-12-01

### Added

- **Public Landing Page** — Hero section with gradient background, feature highlights (Easy Writing, Private & Local, Role-Based Access), latest posts preview, and footer with navigation links.
- **User Authentication**
  - Login page with username/password form, inline error messages, and role-based redirect (admin → `/admin`, user → `/blogs`).
  - Registration page with display name, username, password, and confirm password fields. Auto-login and redirect on successful registration.
  - Hard-coded admin account (`admin` / `admin123`) available out of the box.
  - Session persistence via `localStorage` under the `writespace_session` key.
- **Role-Based Access Control**
  - `ProtectedRoute` component guards authenticated routes; unauthenticated users are redirected to `/login`.
  - Admin-only routes (`/admin`, `/admin/users`) redirect non-admin authenticated users to `/blogs`.
  - `isAdmin` and `isOwner` utility functions for authorization checks throughout the app.
- **Blog CRUD**
  - **Create** — Write a new blog post with title and content fields, character counter, and inline validation. Posts are saved to `localStorage` and the user is redirected to the new post's reading view.
  - **Read** — Full blog post view displaying title, content, author avatar, author name, and creation date. Post owners and admins see edit and delete controls.
  - **Update** — Edit an existing post with pre-filled form. Only the post author or an admin can access the edit page.
  - **Delete** — Confirmation dialog before removing a post from `localStorage`. Redirects to the blog listing after deletion.
  - Blog listing page (`/blogs`) with responsive card grid sorted by newest first.
- **Admin Dashboard** (`/admin`)
  - Gradient banner with personalized welcome message.
  - Stat cards displaying total posts, total users, admin count, and user count.
  - Quick action buttons for writing a post and managing users.
  - Recent posts table showing the 5 most recent posts with edit and delete controls.
- **User Management** (`/admin/users`)
  - Create new users with display name, username, password, role selection (user or admin), and validation.
  - Users table displaying avatar, display name, username, role badge, join date, and delete button.
  - Delete protection for the hard-coded admin account and the currently logged-in user.
- **localStorage Persistence**
  - All data stored client-side under `writespace_users`, `writespace_posts`, and `writespace_session` keys.
  - Utility functions in `storage.js` for CRUD operations on users, posts, and sessions with error handling.
- **Responsive UI**
  - Built with Tailwind CSS 3 utility classes for a clean, modern design.
  - Responsive layouts using `sm:`, `md:`, and `lg:` breakpoints across all pages.
  - Authenticated navigation bar (`Navbar`) with role-aware links and user avatar.
  - Public navigation bar (`PublicNavbar`) with login and registration links.
  - `BlogCard` component with accent color borders, content truncation, author avatar, and edit icon for authorized users.
  - `StatCard` component for admin dashboard metrics.
  - `UserRow` component for the user management table.
  - `Avatar` component with role-distinct emoji and background color.
- **Deployment**
  - Vercel configuration (`vercel.json`) with SPA rewrite rules for client-side routing.
  - Vite 5 build tooling with React plugin.
- **Testing**
  - Vitest test suite with jsdom environment and `@testing-library/react`.
  - Unit tests for `storage.js` covering all CRUD operations, error handling, and localStorage key usage.
  - Unit tests for `auth.js` covering login, register, logout, `isAdmin`, and `isOwner`.
  - Route and `ProtectedRoute` integration tests in `App.test.jsx` verifying public routes, protected route redirects, admin route guards, and role-based rendering.
  - localStorage mock in test setup (`setup.js`) with automatic cleanup between tests.