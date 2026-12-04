# Frontend

The React app for product reviews analysis: React 19, TypeScript and Vite, with Recharts for the score chart. In production nginx serves the build and forwards `/api` to the backend. See the [main README](../README.md) for how the whole stack runs.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server on <http://localhost:5173>; forwards `/api` to port 11696 |
| `npm test` | Vitest and Testing Library, against a fake backend |
| `npm run lint` | ESLint |
| `npm run build` | type check (`tsc -b`) and production build into `dist/` |

## Design

The app uses the Hossam Mostafa brand ("measured"). The styles and tokens are in [`src/index.css`](src/index.css):

- **Colors.** The brand tokens, each written as `light-dark(<light>, <dark>)`: `paper`, `paper-raised` and `paper-sunken` for surfaces, `ink` and `ink-muted` for text, `line` and `line-strong` for borders. `signal` (orange) is the only accent: the primary button, links, focus ring and selection. `data` (teal) is only for data. `theme.test.ts` checks every text pair for 4.5:1 and every control border for 3:1, in both themes.
- **Type.** IBM Plex Sans for reading (Plex Sans Arabic for Arabic reviews) and JetBrains Mono for numbers and labels. The font files are self-hosted in `src/fonts/` under the SIL Open Font License.
- **Shape.** A 4px spacing grid, 4px corners (2px for tags), 1px hairlines and no shadows. The only exception is the chart tooltip.
- **Chart.** The score scale runs from `signal` at 1 through a neutral gray at 3 to `data` at 5 (`SCORE_STOPS` in `src/format.ts`).
- **Icons.** UI icons are Lucide at a 1.75px stroke (`src/components/icons.tsx`). The app icon is the brand's "r." glyph: `public/icon.svg` (1024 master), `favicon.svg` (small cut), and PNG exports at 32, 180, 192 and 512.
- **Link preview.** `public/og-image.png` (1200×630).
