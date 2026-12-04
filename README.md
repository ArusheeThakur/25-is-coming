# 25 Is Coming

A browser-based 3D experience built with React, Three.js, React Three Fiber, Drei, and GSAP. Vite builds the TypeScript project into static files for GitHub Pages.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` to select the project version.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To type-check and preview a production build locally, run `npm run build` followed by `npm run preview`.

## Phase 1 scene

The local prototype is a still frame of the chase. It uses WebGL 2 and generates its models, surface textures, and labels in the browser.

- `src/scene/Diorama.tsx` composes the shot, places the props, and sets the camera and lighting.
- `Runner.tsx` and `Monster.tsx` group the torso, limbs, and facial features around named pivots for animation.
- `Garden.tsx` exports reusable path segments. `Obstacles.tsx` lets callers place any of the six props by kind, position, rotation, and scale.

## Deployment

Push completed work to `main` to build and deploy `dist/` through GitHub Actions. The site is served under `/25-is-coming/`.

Import assets from `src/` so Vite rewrites their URLs. For files in `public/` that are loaded from JavaScript, prefix the filename with `import.meta.env.BASE_URL`.
