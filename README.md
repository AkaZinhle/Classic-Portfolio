# Zee Rankin — Minimal Portfolio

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

1. Push this project to a GitHub repository on the `main` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Push to `main` (or run the workflow manually from **Actions**). The included workflow installs dependencies, builds the site and deploys `dist/`.

Vite is configured with a relative base path, so assets and the CV work from a GitHub Pages project URL as well as a custom domain.

## Animation and accessibility

Anime.js handles the hero entrance timeline, staggered CTA reveals, viewport reveals, subtle hover/press motion and ambient illustration movement. Interactions are restrained, use transform/opacity where practical, and pause ambient movement when the tab is hidden. The site includes keyboard-accessible navigation, visible focus styles, semantic sections, native disclosure controls and a `prefers-reduced-motion` path.

## Content

Project descriptions and career details are based on the supplied CV. The PDF is available at `public/zee-rankin-cv.pdf` and is linked from the site.
