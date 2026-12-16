# AGENTS.md

## Commands
- Dev: `npm run dev` (Vite, http://localhost:5173)
- Build: `npm run build` (`tsc -b && vite build`) — typecheck runs first; fix TS errors before Vite.
- Lint: `npm run lint` (oxlint). Test: `npm test` (plain `node` + `assert`, needs Node 22.18+).

## Structure
- Single Vite app; entry `src/main.tsx` → `src/App.tsx`.
- UI in `src/components/*`; data in `src/data/*`; types in `src/types/coffee.ts`.
- Styling: Tailwind v4 via `@tailwindcss/vite`; global styles in `src/index.css`.
- PWA: `public/manifest.json`; theme color in `index.html`.

## Conventions
- TypeScript strict app config (`tsconfig.app.json`).
- No comments in code unless asked.
- Font: Space Grotesk, loaded from Google Fonts in `index.html`. Shared surfaces: `.card`, `.hero`, `.cta` in `src/index.css`.
- Dark mode via `.dark` class on root.
- Reduced-motion handled in `src/index.css`.
- Version: `package.json` `version` is shown in Settings. Bump the patch number (`npm version patch --no-git-tag-version`) with every commit.

## Gotchas
- `oxlint` config is `.oxlintrc.json` (not `.eslintrc`).
- Only `scaleGrams`, the ratio math, the timer restore, the scale packet parser and the grinder tables have tests; verify everything else manually in browser.
- Grinders live in `src/data/grinders.ts`: settings are stored as total clicks from zero, 1Zpresso dials are converted from `rotation.number.tick`. To add a grinder, add one `build(...)` line with its 13 method ranges.
- BOOKOO scale (`src/utils/scale.ts`) uses Web Bluetooth: no iOS Safari, use Bluefy there. The button is hidden where unsupported.