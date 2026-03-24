# Portfolio Analytics Platform

The Portfolio Analytics Platform is now built and fully operational in `/home/arka/code/diptip/portfolio-analytics`! 🎉

## What we built:

1. **Aesthetic Dashboard (`app/page.tsx`)**: 
   - A beautiful "Glassmorphic" interface with dynamic styling using tailwindcss.
   - Features a Search Bar to look up any stock, ETF, or mutual fund ticket (e.g. `RELIANCE.NS`, `AAPL`).
   - A grid of your saved Watchlist items with real-time Dip Scores and gradient progress bars.

2. **Dip Score Engine (`app/api/asset/[ticker]/route.ts`)**:
   - Integrated with `yahoo-finance2` for real-time and historical market data.
   - Computes a sophisticated **0-100 Dip Score** using six custom valuation metrics:
     - **Recovery History (30%)**
     - **Valuation PE (25%)**
     - **Selloff Breadth (20%)**
     - **Drop Sweet Spot (10%)**
     - **Asset Quality (10%)**
     - **Falling Knife Guard (5%)**

3. **Asset Report Page (`app/asset/[ticker]/page.tsx`)**:
   - Detailed visual breakdown of the Dip Score.
   - A responsive price history chart built with `recharts` featuring **50-day and 200-day Simple Moving Averages (SMA)** for trend analysis.
   - "Add/Remove from Watchlist" functionality.

4. **Watchlist Database (`app/api/watchlist/route.ts`)**:
   - Scalable local persistence layer using **Prisma** + **SQLite**.

### How to test:
1. Open a new terminal.
2. Navigate to the project folder: `cd /home/arka/code/diptip/portfolio-analytics`.
3. Start the application: `npm run dev`.
4. Open [http://localhost:3000](http://localhost:3000) in your web browser.

> [!TIP]
> Try searching for `RELIANCE.NS`, `TCS.NS`, `HDFCBANK.NS`, or `AAPL` to see the full Dip Score analysis in action!
