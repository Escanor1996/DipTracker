import { NextResponse } from 'next/server';
import { fetchGoogleFinanceData } from '@/lib/googleFinance';
import { SMA } from 'technicalindicators';

export async function GET(request: Request, context: { params: Promise<{ ticker: string }> | { ticker: string } }) {
  try {
    const params = await context.params;
    const tickerInput = params.ticker;
    let ticker = decodeURIComponent(tickerInput).toUpperCase();
    
    // Handle common ticker mappings
    if (ticker === 'NSEI' || ticker === '^NSEI') ticker = 'NIFTY_50:INDEXNSE';

    const data = await fetchGoogleFinanceData(ticker);

    if (!data || data.history.length === 0) {
      return NextResponse.json({ error: 'Asset not found or no historical data' }, { status: 404 });
    }

    // Dip Score Calculation (0-100)
    let score = 0;
    const breakdown = {
      recoveryHistory: 0,
      valuation: 0,
      selloffBreadth: 0,
      sweetSpot: 0,
      assetQuality: 0,
      fallingKnife: 0
    };

    // Current metrics
    const currentPrice = data.price;
    const history = data.history;
    const high52wk = data.high52wk || Math.max(...history.slice(-252).map((h: any) => h.close));
    const dropPercent = high52wk ? ((high52wk - currentPrice) / high52wk) * 100 : 0;

    // 1. Recovery History (30 points)
    let dipsCount = 0;
    let recoveredCount = 0;
    let peak = history[0].close;
    let inDip = false;
    for (const day of history) {
      if (day.close > peak) peak = day.close;
      const currentDrop = ((peak - day.close) / peak);
      if (currentDrop > 0.10 && !inDip) {
        inDip = true;
        dipsCount++;
      } else if (inDip && currentDrop < 0.02) {
        inDip = false;
        recoveredCount++;
      }
    }
    const recoveryRate = dipsCount > 0 ? recoveredCount / dipsCount : 1;
    breakdown.recoveryHistory = Math.round(recoveryRate * 30);
    score += breakdown.recoveryHistory;

    // 2. Valuation - PE (25 points)
    const pe = data.peRatio || 25; 
    if (pe < 15) breakdown.valuation = 25;
    else if (pe > 50) breakdown.valuation = 0;
    else breakdown.valuation = Math.round(25 - ((pe - 15) * (25 / 35)));
    score += breakdown.valuation;

    // 3. Selloff Breadth (20 points)
    // For now, heuristic based on whether it's a broad market drop 
    // Usually if drop > 15%, it's more likely market-wide in index-heavy stocks
    breakdown.selloffBreadth = dropPercent > 10 ? 15 : 5;
    score += breakdown.selloffBreadth;

    // 4. Drop Sweet Spot (10 points)
    if (dropPercent >= 10 && dropPercent <= 20) breakdown.sweetSpot = 10;
    else if (dropPercent > 20 && dropPercent <= 30) breakdown.sweetSpot = 5;
    else if (dropPercent > 5 && dropPercent < 10) breakdown.sweetSpot = 5;
    else breakdown.sweetSpot = 0;
    score += breakdown.sweetSpot;

    // 5. Asset Quality (10 points)
    const mcap = data.marketCap || 0;
    const isIndian = ticker.includes(':NSE') || ticker.includes(':BOM');
    const largeCapThreshold = isIndian ? 500_000_000_000 : 10_000_000_000;
    if (mcap > largeCapThreshold) breakdown.assetQuality = 10;
    else if (mcap > (largeCapThreshold / 5)) breakdown.assetQuality = 5;
    else breakdown.assetQuality = 2;
    score += breakdown.assetQuality;

    // 6. Falling Knife Guard (5 points)
    const last3Months = history.slice(-60);
    const startPrice = last3Months.length > 0 ? last3Months[0].close : currentPrice;
    if (currentPrice < startPrice * 0.8) {
      breakdown.fallingKnife = 0;
    } else {
      breakdown.fallingKnife = 5;
    }
    score += breakdown.fallingKnife;

    // 7. Technical Indicators (SMA 50, SMA 200)
    const prices = history.map((d: any) => d.close);
    const sma50Values = SMA.calculate({ period: 50, values: prices });
    const sma200Values = SMA.calculate({ period: 200, values: prices });

    const sma50Map = new Array(history.length).fill(null);
    sma50Values.forEach((val, idx) => {
      sma50Map[idx + 49] = val;
    });

    const sma200Map = new Array(history.length).fill(null);
    sma200Values.forEach((val, idx) => {
      sma200Map[idx + 199] = val;
    });

    const chartData = history.slice(-252).map((d: any, i: number) => {
      const originalIdx = history.length - 252 + i;
      return {
        date: d.date,
        price: d.close,
        sma50: sma50Map[originalIdx],
        sma200: sma200Map[originalIdx]
      };
    });

    return NextResponse.json({
      ticker: data.ticker,
      name: data.name,
      currentPrice,
      changePercent: data.changePercent,
      high52wk,
      dropPercent,
      dipScore: Math.min(100, Math.max(0, score)),
      scoreBreakdown: breakdown,
      chartData
    });

  } catch (error) {
    console.error('Failed to fetch asset data', error);
    return NextResponse.json({ error: 'Failed to fetch asset data' }, { status: 500 });
  }
}
