# WriteSpace

A clean, distraction-free blogging platform built with React, Vite, and Tailwind CSS. All data is stored locally in the browser using localStorage — no backend required.

## Tech Stack

- **React 18** — UI library
- **Vite 5** — Build tool and dev server
- **Tailwind CSS 3** — Utility-first CSS framework
- **React Router v6** — Client-side routing
- **localStorage** — Client-side data persistence
- **Vitest** — Unit testing framework
- **Testing Library** — React component testing utilities

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)

### Installation

```bash
git clone <repository-url>
cd writespace
npm install
```

### Development

Start the local development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build

Create a production build:

```bash
npm run build
```

The output will be in the `dist/` directory.

### Preview

Preview the production build locally:

```bash
npm run preview
```

### Testing

Run all tests:

```bash
npm run test
```

Run tests in watch mode:

```bash
npm run test:watch
```

## Folder Structure

```
writespace/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── postcss.config.js           # PostCSS configuration (Tailwind)
├── tailwind.config.js          # Tailwind CSS configuration
├── vite.config.js              # Vite configuration
├── vitest.config.js            # Vitest configuration
├── vercel.json                 # Vercel deployment config (SPA rewrites)
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component with route definitions
│   ├── App.test.jsx            # Route and ProtectedRoute tests
│   ├── index.css               # Tailwind CSS directives
│   ├── setup.js                # Test setup (localStorage mock)
│   ├── components/
│   │   ├── Avatar.jsx          # Role-based avatar component
│   │   ├── BlogCard.jsx        # Blog post summary card
│   │   ├── Navbar.jsx          # Authenticated navigation bar
│   │   ├── ProtectedRoute.jsx  # Route guard with role-based access
│   │   ├── PublicNavbar.jsx     # Public/unauthenticated navigation bar
│   │   ├── StatCard.jsx        # Admin dashboard stat card
│   │   └── UserRow.jsx         # Admin user management table row
│   ├── pages/
│   │   ├── AdminDashboard.jsx  # Admin overview dashboard
│   │   ├── Home.jsx            # Blog listing page
│   │   ├── LandingPage.jsx     # Public landing page
│   │   ├── LoginPage.jsx       # Login form page
│   │   ├── ReadBlog.jsx        # Full blog post view
│   │   ├── RegisterPage.jsx    # Registration form page
│   │   ├── UserManagement.jsx  # Admin user CRUD page
│   │   └── WriteBlog.jsx       # Blog post create/edit form
│   └── utils/
│       ├── auth.js             # Authentication logic (login, register, logout, role checks)
│       ├── auth.test.js        # Auth utility tests
│       ├── storage.js          # localStorage CRUD operations
│       └── storage.test.js     # Storage utility tests
```

## Usage Guide

### Default Admin Account

The app ships with a hard-coded admin account:

- **Username:** `admin`
- **Password:** `admin123`

### User Flows

#### Landing Page (`/`)

The public landing page showcases the platform with a hero section, feature highlights, and a preview of the latest blog posts. Visitors can navigate to the login or registration pages.

#### Registration (`/register`)

New users can create an account by providing a display name, username, and password. After successful registration, the user is automatically logged in and redirected to the blog listing page.

#### Login (`/login`)

Existing users sign in with their username and password. Admin users are redirected to the admin dashboard (`/admin`), while regular users are redirected to the blog listing page (`/blogs`).

#### Blog Listing (`/blogs`)

Authenticated users see all blog posts sorted by newest first in a responsive card grid. Each card shows the title, a content preview, author avatar, author name, and creation date. Post owners and admins see an edit icon on applicable cards.

#### Write a Post (`/write`)

Authenticated users can create a new blog post with a title and content. The form includes validation, a character counter, and inline error messages. On publish, the user is redirected to the new post's reading view.

#### Read a Post (`/blog/:id`)

The full blog post view displays the complete title, content, author information, and creation date. Post owners and admins see edit and delete buttons. Deleting a post requires confirmation and redirects to the blog listing.

#### Edit a Post (`/edit/:id`)

Post owners and admins can edit an existing post. The form is pre-filled with the current title and content. Only authorized users (the post author or an admin) can access the edit page.

#### Admin Dashboard (`/admin`)

Admin users see an overview dashboard with:

- **Stat cards** — Total posts, total users, admin count, and user count
- **Quick actions** — Buttons to write a post or manage users
- **Recent posts** — A table of the 5 most recent posts with edit and delete controls

#### User Management (`/admin/users`)

Admin users can:

- **Create new users** — With display name, username, password, and role selection (user or admin)
- **View all users** — A table showing avatar, display name, username, role badge, join date, and delete button
- **Delete users** — Non-admin, non-self users can be removed (the hard-coded admin and the current user cannot be deleted)

### Route Protection

- **Public routes** — `/`, `/login`, `/register` are accessible to everyone
- **Protected routes** — `/blogs`, `/write`, `/edit/:id`, `/blog/:id` require authentication; unauthenticated users are redirected to `/login`
- **Admin routes** — `/admin`, `/admin/users` require admin role; non-admin authenticated users are redirected to `/blogs`

### Data Storage

All data (users, posts, sessions) is stored in the browser's localStorage under the following keys:

| Key | Description |
|-----|-------------|
| `writespace_users` | Array of registered user objects |
| `writespace_posts` | Array of blog post objects |
| `writespace_session` | Current authenticated user session |

> **Note:** Clearing your browser's localStorage will remove all data including registered users and posts.

## Deployment

### Vercel

The project includes a `vercel.json` configuration for single-page application routing. To deploy:

1. Push the repository to GitHub, GitLab, or Bitbucket
2. Import the project in [Vercel](https://vercel.com/)
3. Vercel will auto-detect the Vite framework and configure the build settings
4. Deploy

Alternatively, deploy via the Vercel CLI:

```bash
npm i -g vercel
vercel
```

### Other Platforms

For any static hosting platform, build the project and serve the `dist/` directory. Ensure all routes are rewritten to `index.html` for client-side routing to work correctly.

## License

Private — All rights reserved.