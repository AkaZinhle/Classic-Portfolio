# Wongai Rankin — Minimal Portfolio

A responsive, single-page portfolio built with Vite and Anime.js 4.5. The visual direction is minimal black-and-white with a restrained purple accent and manga-inspired panel details.

## Run locally

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy to GitHub Pages

1. Initialize Git in the project directory (`zee-minimal-portfolio/`):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   ```
2. Create a new repository on GitHub (e.g. `portfolio` or `<username>.github.io`).
3. Connect and push your repository:
   ```bash
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
4. In your GitHub repository:
   - Go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
5. The included workflow (`.github/workflows/deploy.yml`) will automatically trigger on push, build the site with Vite, and deploy it to your GitHub Pages URL!

Vite is configured with `base: './'` so assets, images, and the CV work seamlessly on custom domains as well as project subpaths (e.g. `https://<username>.github.io/<repo-name>/`).
