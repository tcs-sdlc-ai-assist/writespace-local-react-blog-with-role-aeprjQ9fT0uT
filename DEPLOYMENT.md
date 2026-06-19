# Deployment Guide

This document covers how to deploy the WriteSpace application to various hosting platforms.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Build Configuration](#build-configuration)
- [Vercel Deployment](#vercel-deployment)
- [Other Hosting Platforms](#other-hosting-platforms)
- [Environment Variables](#environment-variables)
- [CI/CD Notes](#cicd-notes)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- [Node.js](https://nodejs.org/) v18 or higher installed
- npm (comes with Node.js)
- All dependencies installed (`npm install`)
- A successful local build (`npm run build`)

## Build Configuration

WriteSpace uses **Vite 5** as its build tool. The build configuration is defined in `vite.config.js`:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

### Build Command

```bash
npm run build
```

This runs `vite build` under the hood and produces an optimized production bundle.

### Output Directory

The production build output is written to the `dist/` directory. This is the directory you should serve or point your hosting platform to.

### Preview Locally

To preview the production build before deploying:

```bash
npm run preview
```

This starts a local static server serving the `dist/` directory at `http://localhost:4173`.

## Vercel Deployment

[Vercel](https://vercel.com/) is the recommended hosting platform for WriteSpace. It auto-detects Vite projects and requires minimal configuration.

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push your repository** to GitHub, GitLab, or Bitbucket.

2. **Import the project** in the [Vercel Dashboard](https://vercel.com/new):
   - Click **"Add New…"** → **"Project"**
   - Select your Git provider and authorize access if prompted
   - Choose the WriteSpace repository from the list

3. **Configure build settings** — Vercel will auto-detect the Vite framework and pre-fill the following settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

   > These defaults are correct for WriteSpace. No changes are needed.

4. **Click "Deploy"** — Vercel will install dependencies, build the project, and deploy it. You will receive a unique `.vercel.app` URL for your deployment.

### Option 2: Deploy via Vercel CLI

Install the Vercel CLI globally:

```bash
npm i -g vercel
```

Deploy from the project root:

```bash
vercel
```

Follow the interactive prompts:
- **Set up and deploy?** → Yes
- **Which scope?** → Select your Vercel account
- **Link to existing project?** → No (for first deploy)
- **Project name?** → `writespace` (or your preferred name)
- **Directory where code is located?** → `./` (default)
- **Override settings?** → No (Vercel auto-detects Vite)

For subsequent deployments to production:

```bash
vercel --prod
```

### SPA Rewrite Configuration

WriteSpace is a single-page application (SPA) using client-side routing via React Router. All routes must be rewritten to `index.html` so that React Router can handle them.

The project includes a `vercel.json` file that configures this:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

This ensures that any URL path (e.g., `/blogs`, `/admin`, `/blog/some-id`) is served by `index.html`, allowing React Router to resolve the correct page component on the client side.

> **Important:** Without this rewrite rule, navigating directly to a route like `/blogs` or refreshing the page on a nested route would result in a 404 error.

### Custom Domain

To add a custom domain in Vercel:

1. Go to your project in the Vercel Dashboard
2. Navigate to **Settings** → **Domains**
3. Add your custom domain and follow the DNS configuration instructions

## Other Hosting Platforms

WriteSpace can be deployed to any static hosting platform that can serve the `dist/` directory. The key requirement is that **all routes must be rewritten to `index.html`** for client-side routing to work.

### Netlify

Create a `netlify.toml` file in the project root (or configure via the Netlify Dashboard):

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### GitHub Pages

GitHub Pages does not natively support SPA rewrites. You can work around this by:

1. Adding a `404.html` file that redirects to `index.html`
2. Using a build plugin like [vite-plugin-singlefile](https://github.com/nicolo-ribaudo/vite-plugin-singlefile) or a custom redirect script

> **Note:** GitHub Pages is not recommended for SPAs due to routing limitations.

### Cloudflare Pages

1. Connect your repository in the [Cloudflare Pages Dashboard](https://pages.cloudflare.com/)
2. Set the build command to `npm run build`
3. Set the output directory to `dist`
4. Cloudflare Pages automatically handles SPA routing — no additional configuration is needed

### Generic Static Server (Nginx)

If hosting on a VPS or bare-metal server with Nginx:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /path/to/writespace/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Generic Static Server (Apache)

Add a `.htaccess` file to the `dist/` directory:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

## Environment Variables

WriteSpace does **not** require any environment variables. All data is stored client-side in the browser's `localStorage`.

There are no API keys, database connection strings, or server-side secrets to configure.

| Variable | Required | Description |
|----------|----------|-------------|
| — | — | No environment variables needed |

> If you extend the project in the future to include server-side features, environment variables should be prefixed with `VITE_` to be accessible in client-side code via `import.meta.env.VITE_*`.

## CI/CD Notes

### Vercel Auto-Deploy

When your repository is connected to Vercel, deployments happen automatically:

- **Production deploys** are triggered on every push to the `main` branch (or your configured production branch).
- **Preview deploys** are triggered on every push to any other branch or on pull request creation. Each preview deploy gets a unique URL for testing.

### Running Tests Before Deploy

WriteSpace includes a test suite using Vitest. To run tests locally before deploying:

```bash
npm run test
```

To run tests in watch mode during development:

```bash
npm run test:watch
```

### Adding a CI Step

If you want to enforce tests before deployment, you can add a GitHub Actions workflow. Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: npm
      - run: npm ci
      - run: npm run test
      - run: npm run build
```

> Vercel will still auto-deploy on push. If you want to block deploys on test failure, configure the Vercel GitHub integration to require status checks or use the Vercel CLI in your CI pipeline instead of auto-deploy.

## Troubleshooting

### 404 on Page Refresh

If you see a 404 error when refreshing the page on a route like `/blogs` or `/admin`:

- **Cause:** The hosting platform is trying to serve a file at that path instead of rewriting to `index.html`.
- **Fix:** Ensure your hosting platform has SPA rewrite rules configured. See the platform-specific sections above.

### Blank Page After Deploy

If the deployed site shows a blank white page:

1. Open the browser developer tools (F12) and check the **Console** tab for errors.
2. Verify that the `dist/` directory contains `index.html` and the `assets/` folder with `.js` and `.css` files.
3. Ensure the build completed without errors by running `npm run build` locally.

### Stale Data After Redeployment

WriteSpace stores all data in the browser's `localStorage`. Redeploying the application does **not** affect stored data. Users will retain their accounts, posts, and sessions across deployments.

To reset all data, users must clear their browser's localStorage:

1. Open browser developer tools (F12)
2. Go to the **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Expand **Local Storage** and delete the keys:
   - `writespace_users`
   - `writespace_posts`
   - `writespace_session`