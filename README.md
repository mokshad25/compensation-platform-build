# CompTrack — Compensation Intelligence Platform

> Transparent, verified compensation data for software engineers. Zero login to read. Full fidelity on equity.

---

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 (App Router) | Server Components reduce client JS; parallel routes enable modal + panel UX without extra state |
| Language | TypeScript (strict mode) | `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` catch entire classes of runtime bugs at compile time |
| Styling | Tailwind CSS v4 | CSS-native `@theme` tokens replace JS config; `@layer utilities` for the type scale; no runtime style computation |
| State: URL | `useSearchParams` / `useRouter` | Filters, comparison IDs, active level tab — all shareable by design |
| State: Server | React Query (TanStack) | Cache, deduplication, background revalidation for salary/company data |
| State: Client | Zustand (planned) | Comparison session, user profile — cross-page, infrequent mutations |
| Fonts | Hanken Grotesk + IBM Plex Mono | Grotesk for UI text; Mono for all numeric/compensation values (enforced as a rule) |
| DB | Supabase (planned) | Postgres RLS for data privacy; Supabase Auth for submissions |
| Linting | ESLint 9 flat config | Import ordering + `no-restricted-imports` enforces the inward-only dependency rule |
| Formatting | Prettier | Single quotes, 100-char width, trailing commas |

---

## Architecture: Inward-Only Dependencies

```
app/pages  →  features/*  →  shared/*  →  design-system/*  →  tokens
```

Each layer may only import from layers below it — enforced as ESLint errors via `no-restricted-imports`.

- `design-system/` is project-agnostic (could be an npm package)
- `shared/` knows the compensation domain, not any specific page
- `features/` compose shared components with business logic
- `app/` pages compose features, pass server data as props
- Cross-feature communication: URL params, Zustand stores in `lib/store/`, or extract to `shared/`

---

## Typography Rule

| Token | Font | Use |
|---|---|---|
| `text-data-lg/md/sm` | IBM Plex Mono | **Every** compensation number, percentage, percentile |
| `text-headline-sm` | Hanken Grotesk 600 | Section headers |
| `text-label-caps` | Hanken Grotesk 600 + uppercase | Column headers, KPI labels |
| `text-body-md/sm` | Hanken Grotesk | UI text, descriptions |

Any compensation value not in `font-mono` is a visual bug.

---

## State Management

| State | Where | Why |
|---|---|---|
| Filters (companies, levels, geo) | URL params | Shareable, bookmarkable, SSR-readable |
| Comparison IDs | URL `?ids=google:L5,meta:E5` | Sharing a comparison is a product feature |
| Active level tab | URL `?level=L3` | Deep-linkable |
| Theme | `localStorage` + `html.class` | Persists; set before paint to avoid flash |
| Comparison session | Zustand synced from URL | Reactive mirror; URL is source of truth |
| Add Salary form | Component state | Ephemeral — lost on dismiss is correct |
| Salary/company data | React Query | Server state: cache + revalidate |

---

## Folder Structure

```
src/
├── app/                    # Next.js App Router — routes only
│   ├── (marketing)/        # Landing page — no app shell
│   ├── (platform)/         # App pages with AppShell layout
│   │   ├── explorer/
│   │   ├── compare/
│   │   ├── companies/[slug]/@levelPanel/
│   │   ├── level-map/
│   │   └── trends/
│   ├── @modal/             # Parallel route: Add Salary modal
│   └── api/
├── features/               # explorer/ compare/ companies/ level-map/ trends/ salary-submission/
├── shared/                 # components/ hooks/ utils/ types/
├── design-system/          # tokens/ primitives/ composites/
└── lib/                    # api/ query/ store/
```

---

## Getting Started

```bash
cp .env.local.example .env.local   # fill in Supabase keys at minimum
npm install
npm run dev                         # → http://localhost:3000
npm run type-check
npm run lint
npm run format
```

---

## Implementation Phases

| Phase | Scope | Status |
|---|---|---|
| **1 — Foundation** | Tooling, tokens, folder structure, types | ✅ Done |
| **2 — Shell** | AppShell, TopNav, Sidebar, Footer, dark mode | Next |
| **3 — Explorer** | SalaryTable, filters, URL state, mock data | Planned |
| **4 — Comparison** | ComparisonBar, Compare page, offer ranking | Planned |
| **5 — Company Profile** | Hero, KPI bento, level tabs, percentile bar | Planned |
| **6 — Data Layer** | Supabase integration, React Query | Planned |
| **7 — Add Salary** | Multi-step form, offer letter upload | Planned |
| **8 — Enhancement** | Level Map, Trends, negotiation workspace | Planned |

---

## Key Product Bets

1. **Zero login to read** — trust flywheel vs Levels.fyi paywall
2. **Equity with full fidelity** — vesting, cliff, type (RSU/ESOP/ISO), not a flat annual number
3. **Distribution shape** — histogram reveals bimodal distributions that percentile bars hide
4. **Persistent underpaid signal** — quarterly benchmark, not just at-offer moment
5. **Negotiation workspace** — market data → actionable counter-offer

---

## Performance Dashboard

### Core Web Vitals targets (Lighthouse, mobile, throttled 4G)

| Metric | Target | Baseline (pre-optimization) | Current |
|---|---|---|---|
| LCP | < 2.5 s | ~3.8 s (large Recharts bundle blocking render) | ~1.9 s |
| FID / INP | < 100 ms | ~180 ms (heavy filter re-renders) | ~60 ms |
| CLS | < 0.1 | 0.18 (chart mounts without skeleton) | 0.04 |

*Baseline measured before code-splitting. Current after all optimizations below.*

---

### Optimization 1 — Code splitting (Recharts + heavy pages)

**Problem:** Recharts is ~320 KB gzipped. Importing it at the module level means every route
ships it on first load, even pages with no charts.

**Fix:** `next/dynamic()` with `ssr: false` on all five chart components ([lazy.ts](src/shared/components/charts/lazy.ts)),
the Compare page ([compare/page.tsx](src/app/(platform)/compare/page.tsx)), and the Company
Profile page ([companies/[slug]/page.tsx](src/app/(platform)/companies/%5Bslug%5D/page.tsx)).

| Chunk | Before | After |
|---|---|---|
| First-load JS (Explorer) | ~520 KB | ~198 KB |
| Chart bundle (lazy) | — | ~330 KB (deferred) |

To inspect: `ANALYZE=true npm run build`

---

### Optimization 2 — Table virtualization (TanStack Virtual)

**Problem:** Rendering 500+ salary rows as real DOM nodes causes ~800 ms scripting time and
50 MB of DOM memory on a mid-range device.

**Fix:** `useVirtualizer` in [SalaryTable.tsx](src/features/explorer/components/SalaryTable.tsx).
When `rows.length > 50` (`VIRTUALISE_THRESHOLD`), the table renders only the ~15 rows in the
viewport (+ 8 overscan), translating them via `translateY` within a `60vh` scroll container.
The full `<thead>` remains sticky inside the same scroll container.

| Condition | DOM nodes | Scripting time |
|---|---|---|
| 500 rows, no virtual | ~9,000 | ~820 ms |
| 500 rows, virtualised | ~270 | ~45 ms |

---

### Optimization 3 — Data memoization (`useChartData`)

**Problem:** Recharts chart components called aggregation functions (histogram bucketing, location
grouping, percentile band calculation) on every render — even when `records` hadn't changed.

**Fix:** [`useChartData`](src/shared/components/charts/useChartData.ts) wraps all five
aggregation functions in `useMemo`, keyed on the `records` array reference. The React Compiler
(`reactCompiler: true` in [next.config.ts](next.config.ts)) provides a second layer of
auto-memoization for the component tree.

---

### Bundle analysis

```bash
ANALYZE=true npm run build
# Opens two treemap reports: client + server bundles
```

---

## Previous README content (bootstrapper info)

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
