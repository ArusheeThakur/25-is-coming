# 25 Is Coming

A miniature clay chase about 2002 babies running away from turning 25. Vite builds the React, Three.js, React Three Fiber, and GSAP experience into static files for GitHub Pages.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` to select the project version.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To type-check and preview a production build locally, run `npm run build` followed by `npm run preview`.

## Chase scene

The chase starts automatically and loops continuously. The scenery travels toward the giant 25 while the runner faces the camera. She picks up the CAREER briefcase, and the six remaining responsibilities sprout limbs and join the chase. The site uses WebGL 2 and generates its models, surface textures, and labels in the browser. The sound button enables quiet procedural effects after a click or tap. With the system's reduced-motion preference enabled, the site shows a still 3D diorama.

- `src/scene/Diorama.tsx` sets the camera and lighting. `src/scene/chase/Chase.tsx` runs the animation and recycles the terrain and props.
- `Runner.tsx` and `Monster.tsx` group the torso, limbs, and facial features around named pivots for animation.
- `Garden.tsx` exports reusable path segments. `Obstacles.tsx` lets callers place any of the seven props by kind, position, rotation, and scale.
- `src/scene/chase/choreography.ts` defines the movement settings, obstacle sizes and spacing, and the GSAP avoidance sequences.
- `src/scene/chase/Army.tsx` articulates the original props as miniature pursuers and choreographs their positions, gaits, and exits.
- `src/scene/chase/Crisis.tsx` defines the black-hole obstacle and its approach, grip, escape, and recovery. `src/audio/chaseAudio.ts` synthesizes sounds from animation cues using Web Audio.

## Deployment

Push completed work to `main` to build and deploy `dist/` through GitHub Actions. The site is served under `/25-is-coming/`.

Import assets from `src/` so Vite rewrites their URLs. For files in `public/` that are loaded from JavaScript, prefix the filename with `import.meta.env.BASE_URL`.

The Open Graph and Twitter image is a 1200 × 630 capture of the reduced-motion diorama at `public/social-preview.jpg`. The favicon is `public/favicon.png`.
