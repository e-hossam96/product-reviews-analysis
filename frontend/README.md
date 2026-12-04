# Frontend

The React app for product reviews analysis: React 19, TypeScript and Vite. The score chart is plain HTML and CSS, with no chart library. In production nginx serves the build and forwards `/api` to the backend. See the [main README](../README.md) for how the whole stack runs.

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
- **Chart.** The brand's chart rules: the title states the finding ("Battery life scores highest (4.3), price lowest (2.2)"), a subtitle says what is measured, a legend with square swatches sits above the plot, and a mono source line sits below it. Aspects are horizontal bars sorted by score that diverge from the neutral 3: `chart-2` teal above, `chart-1` orange below. Values are labelled directly in `ink-muted`, never in a series color. The layout math and the title sentence are in `src/chart.ts`, the markup in `src/components/ScoreChart.tsx`.
- **Frequent phrases.** A ranked bar list, the brand's replacement for a word cloud. Each phrase shows the share of reviews that use it, and its bar is on a fixed 0 to 100% scale, so a phrase in 3 of 5 reviews never looks as big as one in 60 of 100. Bars are `chart-context`, with the phrases already picked as aspects in `chart-1`.
- **Errors.** `danger`, always with an icon next to the message.
- **Icons.** UI icons are Lucide at a 1.75px stroke (`src/components/icons.tsx`). The app icon is the brand's "r." glyph: `public/icon.svg` (1024 master), `favicon.svg` (small cut), and PNG exports at 32, 180, 192 and 512.
- **Link preview.** `public/og-image.png` (1200×630).
