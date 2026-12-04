# 25 Is Coming

A browser-based 3D experience built with React, Three.js, React Three Fiber, Drei, and GSAP. Vite builds the TypeScript project into static files for GitHub Pages.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` to select the project version.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To type-check and preview a production build locally, run `npm run build` followed by `npm run preview`.

## Deployment

Push completed work to `main` to build and deploy `dist/` through GitHub Actions. The site is served under `/25-is-coming/`.

Import assets from `src/` so Vite rewrites their URLs. For files in `public/` that are loaded from JavaScript, prefix the filename with `import.meta.env.BASE_URL`.
