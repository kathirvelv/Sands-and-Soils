# Sands and Soils — Bulk Landscape Supply Web Portal

A modern, multi-page, mobile-responsive React + Vite + Tailwind CSS e-commerce portal built for **Sands and Soils** (1414 Stallings Road, Durham, NC 27703).

Replaces a static GoDaddy builder site with an interactive 5-page authority hub designed to capture weekend online orders and cut repetitive phone quotes by automating yardage and zip-code delivery estimates.

## Pages & Features

1. **Home (`/`)**
   - Full-bleed hero with instant NC zip-code delivery fee estimator
   - Live interactive quick-estimate slider (Mulch, Topsoil, Gravel, Compost)
   - Category showcase, yard best sellers, Triangle customer testimonials, and wholesale CTA
2. **Product Catalog (`/catalog`)**
   - 41 real Durham bulk products across Soils & Custom Mixes, Mulches & Straws, Sands, and Rocks & Gravel
   - Search, category filtering, sorting, Full yd³ / ½ yd³ pricing toggle, delivery-eligible filter
   - Product detail modal with coverage guide and half-yard quantity steppers
3. **Cubic-Yard Calculator (`/calculator`)**
   - Supports Mulch, Topsoil, Sand, Gravel, and Compost with exact catalog product selection
   - Multi-zone project builder (Rectangle, Circle/Tree Ring, Triangle) in Feet or Yards
   - Compaction/settling buffer toggle (+0% / +10% / +15%), live SVG bed preview, dump-truck fill gauge, print view, and one-click Add to Load
4. **Delivery Zones (`/delivery`)**
   - Automated zip-code delivery fee estimator across Durham, North Raleigh, Chapel Hill, Wake Forest, and Creedmoor
   - Interactive concentric zone map centered on `1414 Stallings Rd, Durham, NC 27703`
   - Single-axle (3–10 yd³) vs. Tandem-axle (11–18 yd³) & multi-load fee calculation
   - Delivery policies and inline weekday scheduler
5. **Wholesale & Contact (`/wholesale`)**
   - Commercial contractor registration portal with NC Tax-Exempt / E-595E fields, monthly volume tiers, Net-30 terms, printable confirmation receipt
   - Live Durham (ET) Open/Closed status, Stallings Rd yard details, hours, and contact form
6. **Persistent Bulk Load Cart & Delivery Scheduler Drawer**
   - Saves cart and delivery preferences in `localStorage`
   - 3-cubic-yard delivery minimum progress bar
   - Separate-load warning when mixing distinct bulk materials
   - Weekday-only delivery date picker, drop surface, gate code, special dumping instructions, driveway waiver, and printable order confirmation

## Tech Stack

- **React 19** + **Vite**
- **Tailwind CSS v4**
- **React Router** (`vercel.json` configured with SPA fallback rewrites)
- **Lucide React** icons

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## GitHub Push & Vercel Deployment

1. **Initialize & push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Sands and Soils React portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. **Deploy to Vercel:**
   - Import the GitHub repository in [vercel.com/new](https://vercel.com/new).
   - Vercel automatically detects **Vite** (`npm run build` → `dist`) and applies `vercel.json` SPA rewrites so direct route refreshes (`/catalog`, `/calculator`, `/delivery`, `/wholesale`) work cleanly.
   - Click **Deploy**.
