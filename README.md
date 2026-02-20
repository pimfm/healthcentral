# HealthCentral

A personal health tracking dashboard that aggregates data from multiple sources, displays daily/weekly/monthly views of tracked attributes, and computes correlations between them to surface insights like "more steps correlates with better sleep."

Inspired by [exist.io](https://exist.io).

## Quick Start

```bash
# Install dependencies
pnpm install

# Set up database with demo data
pnpm db:generate
pnpm db:seed

# Calculate correlations
pnpm db:correlations

# Start dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll see the dashboard with 90 days of demo data across 19 health attributes.

## Features

### Dashboard
- **Day/Week/Month views** with date navigation
- **Category sections** (Activity, Sleep, Health & Body, Mood) with color-coded attribute cards
- **Sparklines** showing 30-day trends at a glance
- **Trend indicators** comparing to previous period
- **Manual data entry** — click any card to log a value

### Browse
- Grid of all tracked attributes with latest values
- Detail page per attribute with 90-day line chart, stats (avg/min/max), and full data table

### Correlations
- Pearson correlation between all attribute pairs
- Lag detection (0–3 days) for delayed effects
- Strength classification: negligible → weak → moderate → strong → very strong
- Interactive scatter plots for any pair

### Integrations
- **Apple Health** — import your XML export file
- **Withings** — OAuth2 connection for weight, heart rate, sleep, activity (requires API credentials)

### Design
- Dark/light mode toggle
- Responsive layout (sidebar collapses on mobile)
- Category color coding (amber, violet, red, emerald)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS v4, Radix UI |
| Database | SQLite via better-sqlite3 + Drizzle ORM |
| Charts | Recharts 3 |
| Icons | Lucide React |
| Theme | next-themes |
| URL State | nuqs |

## Project Structure

```
app/
  dashboard/       → Main dashboard with sparklines and date nav
  browse/          → Attribute listing and [slug] detail pages
  correlations/    → Correlation rankings with scatter plots
  settings/        → Settings hub and integrations page

components/
  ui/              → Button, Card, Input, Badge, Skeleton, Dialog, Tabs
  charts/          → Sparkline, DataLineChart, ScatterPlot
  layout/          → Sidebar, ThemeProvider, ThemeToggle

lib/
  db/              → Schema, connection, queries, seed scripts
  plugins/         → Plugin system + Apple Health + Withings
  correlation/     → Pearson correlation engine
  attributes/      → Default attribute/category definitions
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:seed` | Seed categories, attributes, and 90 days of demo data |
| `pnpm db:correlations` | Calculate correlations from existing data |

## Withings Setup (Optional)

To connect Withings, set these environment variables:

```env
WITHINGS_CLIENT_ID=your_client_id
WITHINGS_CLIENT_SECRET=your_client_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Register an app at [developer.withings.com](https://developer.withings.com) to get credentials.

## Apple Health Import

1. On your iPhone: Health app → Profile → Export All Health Data
2. Extract the `export.xml` file from the zip
3. Go to Settings → Integrations → Apple Health → Import XML File
4. Upload the XML — records are aggregated to daily values and imported

## Database

SQLite file stored at `healthcentral.db` in the project root. To reset:

```bash
rm healthcentral.db
pnpm db:seed
pnpm db:correlations
```
