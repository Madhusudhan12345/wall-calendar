# Wall Calendar Component

An interactive wall calendar built with **Next.js** and **React**, featuring a physical wall-calendar aesthetic with date range selection, an integrated notes panel, and theme switching.

---

## Features

### Core
- **Wall calendar aesthetic** — ring-hole binding, a hero image panel per month, and a decorative top bar give the UI a physical paper feel
- **Day range selector** — click a single date or click-drag across multiple days; clear visual states for start, end, and in-between days
- **Integrated notes** — three-tab notes panel: monthly memo, per-date/range note, and a searchable archive of all saved notes
- **Fully responsive** — two-column desktop layout collapses to a stacked single-column layout on mobile (≤ 640 px)

### Creative extras
- **5 color themes** — terracotta, forest, ocean, berry, slate — applied via CSS custom properties for instant, system-wide switching
- **Hero image upload** — click the hero area to upload your own photo; it's stored in component state (no backend required)
- **Holiday markers** — Indian public holidays pre-loaded and highlighted; hovering a date shows the holiday name in a tooltip
- **Note indicators** — a blue dot on any calendar date that has a saved note
- **Page-flip animation** — subtle `rotateX` animation plays when navigating between months
- **Today marker** — small dot beneath the current date's number
- **Dark mode** — all CSS adapts automatically via `@media (prefers-color-scheme: dark)`
- **localStorage persistence** — date notes and monthly memos survive page refreshes

---

## Running locally

**Requirements**: Node.js 18+

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project structure

```
src/
├── components/
│   └── WallCalendar/
│       ├── WallCalendar.jsx      # Main component + all sub-components
│       ├── WallCalendar.module.css  # Scoped CSS Modules styles
│       └── index.js              # Barrel export
├── pages/
│   ├── _app.jsx                  # Global styles entry
│   └── index.jsx                 # Root page — renders <WallCalendar />
└── styles/
    └── globals.css               # CSS reset
```

---

## 🧠 Architecture decisions

| Decision | Rationale |
|---|---|
| **Next.js Pages Router** | Minimal config, fast local dev, easy Vercel deploy |
| **CSS Modules** | Scoped styles without a heavy CSS-in-JS runtime; trivial to extract the component into any project |
| **CSS custom properties for theming** | Zero-JS theme switching — just swap `--accent` and related vars on the root element |
| **No external state library** | The component's state is localised (`useState`/`useCallback`); no Redux/Zustand overhead needed |
| **localStorage (no backend)** | Assessment explicitly requires frontend-only; notes survive refreshes without any API |
| **`useCallback` for handlers** | Prevents unnecessary re-renders in child grid cells during drag selection |

---

## Deploying to Vercel

```bash
npm install -g vercel
vercel
```

Follow the prompts — the project deploys with zero configuration.

---

##  Customising holidays

Edit the `HOLIDAYS` object at the top of `WallCalendar.jsx`:

```js
const HOLIDAYS = {
  "2026-07-04": "Independence Day",   // US example
  "2026-12-25": "Christmas Day",
};
```

THE END
