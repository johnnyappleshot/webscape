# Public Release Checklist

- Confirm `npm run check` succeeds locally.
- Confirm `npm run check:public` reports no findings.
- Confirm `dist/` contains only static assets intended for publication.
- Confirm placeholder artifacts are clearly labeled as placeholders.
- Confirm no local machine paths appear in `README.md`, `public/`, `src/`, or workflow files.
- Confirm no credentials, tokens, environment-file references, or internal URLs are present.
- Confirm GitHub Pages is configured to deploy from GitHub Actions.
- Confirm `VITE_BASE_PATH` matches the intended Pages URL shape.
- Confirm reduced-motion users can reach all artifacts through `#/index`.
- Confirm direct artifact and tunnel routes load correctly in the built site.
- Confirm browser support claims match tested reality.
- Confirm the license file and repository metadata are ready before publication.
