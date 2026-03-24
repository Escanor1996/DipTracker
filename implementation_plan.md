# Portfolio Analytics Platform

This document outlines the architecture and implementation steps for the Portfolio Analytics Platform, focusing on identifying assets that have dipped significantly and are ready for capital deployment.

## Goal Description
The objective is to build a sleek, fast, and responsive Portfolio Analytics Dashboard. It will allow users to search for stocks, ETFs, or mutual funds, calculate a "Dip Score" to assess buying opportunities, and maintain a Watchlist of interesting assets.

To calculate the Dip Score and fetch metrics, we will use a combination of **Google Finance** (for real-time quotes/metadata) and **Yahoo Finance** (for comprehensive historical data).

The **Dip Score (0-100)** will be computed from the following 6 modules:
1. **Recovery History (30%)**: Studies historical data over the last 2-5 years. Identifies previous dips (>10% drops) and calculates how frequently and quickly the asset recovered to a new high.
2. **Valuation - PE (25%)**: Evaluates if the stock is cheap relative to its historical or sector PE. (Data sourced from Yahoo/Google Finance or NSE equivalents without paid APIs).
3. **Selloff Breadth (20%)**: Determines if the drop is stock-specific or a broader market selloff by comparing the asset's drop to the benchmark index (e.g., NIFTY 50). Broad selloffs give higher scores.
4. **Drop Sweet Spot (10%)**: Uses a Gaussian model to score the dip optimally around 10-15%. Too small (noise) or too large (structural issue) will yield lower scores.
5. **Asset Quality (10%)**: Categorizes based on Market Cap (Large, Mid, Small). Large-cap asset recoveries behave differently and are scored safer than micro-caps.
6. **Falling Knife Guard (5%)**: Flags stocks with repeated, unrecovered dips over the last 6 months, penalizing potential structural declines.

## Proposed Changes

We will scaffold the application in `/home/arka/code/api/portfolio-analytics`.

### Next.js Core Setup
- Scaffold Next.js app using `npx create-next-app@latest`.
- Configure Tailwind CSS.
- Install UI libraries: `lucide-react`, `recharts` for charting.
- Install backend libraries: `yahoo-finance2` for data, `technicalindicators` for RSI/SMA calculations.

### Backend APIs (Next.js App Router)
- `app/api/asset/[ticker]/route.ts`: API to fetch historical price data and calculate the Dip Score.
- `app/api/watchlist/route.ts`: API to manage (CRUD) the user's watchlist using Prisma + SQLite.

### Frontend Components
- **Dashboard Home (`app/page.tsx`)**: Displays the Watchlist with real-time Dip Scores.
- **Search Bar**: A global search to look up any ticker (e.g., `RELIANCE.NS`, `AAPL`).
- **Asset Report Page (`app/asset/[ticker]/page.tsx`)**: Shows:
  - Current price and daily change.
  - The calculated **Dip Score** out of 100 with a visual meter.
  - Historical price chart (Recharts) with 50-day and 200-day moving averages.
  - "Add to Watchlist" button.

## Verification Plan
### Automated Tests
- We'll test the Next.js API endpoints locally by fetching data for `RELIANCE.NS` and verifying the Dip Score calculation logic.
- Verify Watchlist SQLite database interactions.

### Manual Verification
- We will start the development server (`npm run dev`), open the browser, and ensure the UI looks premium with dynamic animations.
- Add a few assets to the watchlist, refresh the page, and ensure they persist.
