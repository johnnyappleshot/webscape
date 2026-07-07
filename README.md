# Webscape

Webscape is a static spatial archive for GitHub Pages. Its primary view is a restrained tunnel that moves the visitor forward and backward on the z-axis, with surfaces on the tunnel walls opening either 2D artifact views or linked tunnels.

## Stack

- Vite
- React
- TypeScript
- Three.js
- React Three Fiber
- Drei
- Hash-based routing for GitHub Pages

## Local requirements

- Node `20.19+` or `22.12+`
- npm

## Install and run

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run build
npm run preview
```

## Validation

```bash
npm run typecheck
npm run validate:content
npm run test
npm run test:e2e
npm run check
npm run check:public
```

`npm run test:e2e` requires Playwright browser binaries. If they are not installed yet, run `npx playwright install`.

## Content model

The site is driven by [`src/content/manifest.json`](src/content/manifest.json). Artifacts are static files under `public/`, while surfaces define tunnel placement and links.

## Routing

- `#/` opens the default tunnel unless reduced motion or WebGL fallback is active.
- `#/tunnel/:tunnelId` opens a tunnel directly.
- `#/artifact/:artifactId` opens a 2D artifact view.
- `#/index` opens the flat fallback index.

## GitHub Pages base path

Vite reads `base` from `VITE_BASE_PATH`.

- User or organization site: set `VITE_BASE_PATH=/`
- Project site: set `VITE_BASE_PATH=/<repo>/`

Local development can leave the variable unset because the app defaults to `/`.

## GitHub Actions deployment

The workflow in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds the site, uploads the `dist/` artifact, and deploys it with GitHub Pages actions. Configure the repository Pages source to `GitHub Actions` and set a repository variable `VITE_BASE_PATH` for project sites.

## Accessibility and fallback behavior

- Reduced motion defaults to the flat index unless the visitor explicitly opts into the tunnel.
- If WebGL is unavailable or fails, the app switches to the flat index.
- Surfaces expose keyboard focus and activation targets.
- Artifact content remains readable in 2D.

## Public release notes

Run `npm run check:public` before publishing. The script scans for local paths, secret-like tokens, private URLs, and stray process text in public files.

## License and content ownership

The code in this repository is licensed under the MIT License. Site content, writing, images, audio, and video remain all rights reserved unless otherwise stated.
