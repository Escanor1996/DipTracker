import { NextResponse } from 'next/server';
import { fetchGoogleFinanceData, mapToYahooTicker } from '@/lib/googleFinance';
import { SMA } from 'technicalindicators';
import yahooFinance from 'yahoo-finance2';

// yahoo-finance2 v3 default export is the class that needs to be instantiated.
const yf = new (yahooFinance as any)();

export async function GET(request: Request, context: { params: Promise<{ ticker: string }> | { ticker: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const window = searchParams.get('window') || '5Y';
    
    // Resolve params (handles both sync and async params in Next.js)
    const params = await context.params;
    const tickerInput = params.ticker;
    const ticker = decodeURIComponent(tickerInput).toUpperCase();
    
    // 1. Fetch real-time data from Google Finance
    // (googleFinance.ts handles NIFTY -> NIFTY_50 mapping internally)
    const googleData = await fetchGoogleFinanceData(ticker, window);
    
    // 2. Fetch history from Yahoo Finance for 5Y depth if needed
    const yahooTicker = mapToYahooTicker(googleData.ticker);
    const fromDate = new Date();
    const windowYears = window === '1Y' ? 1 : window === '3Y' ? 3 : 5;
    fromDate.setFullYear(fromDate.getFullYear() - windowYears);
    
    let history: { date: string, close: number }[] = [];
    try {
      const yahooResult: any = await yf.chart(yahooTicker, {
        period1: fromDate,
        interval: '1d'
      });
      
      if (yahooResult && yahooResult.quotes) {
        history = (yahooResult.quotes as any[])
          .filter((q: any) => q.date && q.close !== undefined)
          .map((q: any) => ({
            date: q.date.toISOString().split('T')[0],
            close: q.close!
          }));
      }
    } catch (yerr) {
      console.warn('Yahoo Finance fetch failed, using Google fallback history:', yerr);
      history = googleData.history;
    }

    if (history.length === 0) {
      history = googleData.history;
    }

    if (history.length === 0) {
      return NextResponse.json({ error: 'No historical data found' }, { status: 404 });
    }

    // 3. Analytics Engine (Dip Score)
    let score = 0;
    const breakdown = {
      recoveryHistory: 0,
      valuation: 0,
      selloffBreadth: 0,
      sweetSpot: 0,
      assetQuality: 0,
      fallingKnife: 0
    };

    const currentPrice = googleData.price;
    
    // High Price in selected window for duration-aware analysis
    const highPrice = Math.max(...history.map((h: any) => h.close));
    const dropPercent = highPrice ? ((highPrice - currentPrice) / highPrice) * 100 : 0;
    
    const historyLastYear = history.slice(-252);
    const high52wk = googleData.high52wk || Math.max(...(historyLastYear.length > 0 ? historyLastYear : history).map((h: any) => h.close));

    // 1. Recovery History (30 points) - Full selected history range
    let dipsCount = 0;
    let recoveredCount = 0;
    let peak = history[0].close;
    let inDip = false;
    for (const day of history) {
      if (day.close > peak) peak = day.close;
      const currentDrop = ((peak - day.close) / peak);
      if (currentDrop > 0.12 && !inDip) {
        inDip = true;
        dipsCount++;
      } else if (inDip && currentDrop < 0.03) {
        inDip = false;
        recoveredCount++;
      }
    }
    const recoveryRate = dipsCount > 0 ? recoveredCount / dipsCount : 1;
    breakdown.recoveryHistory = Math.round(recoveryRate * 30);
    score += breakdown.recoveryHistory;

    // 2. Valuation - PE (25 points)
    const pe = googleData.peRatio || 25; 
    if (pe < 15) breakdown.valuation = 25;
    else if (pe > 60) breakdown.valuation = 0;
    else breakdown.valuation = Math.round(25 - ((pe - 15) * (25 / 45)));
    score += breakdown.valuation;

    // 3. Selloff Breadth (20 points)
    breakdown.selloffBreadth = dropPercent > 18 ? 20 : dropPercent > 10 ? 15 : 5;
    score += breakdown.selloffBreadth;

    // 4. Drop Sweet Spot (10 points)
    const sweetSpotMin = window === '5Y' ? 18 : 10;
    const sweetSpotMax = window === '5Y' ? 35 : 20;

    if (dropPercent >= sweetSpotMin && dropPercent <= sweetSpotMax) breakdown.sweetSpot = 10;
    else if (dropPercent > (sweetSpotMax + 10)) breakdown.sweetSpot = 2;
    else if (dropPercent > (sweetSpotMin / 1.5)) breakdown.sweetSpot = 5;
    else breakdown.sweetSpot = 0;
    score += breakdown.sweetSpot;

    // 5. Asset Quality (10 points)
    const mcap = googleData.marketCap || 0;
    const isIndian = googleData.ticker.includes(':NSE') || googleData.ticker.includes(':BOM');
    const largeCapThreshold = isIndian ? 500_000_000_000 : 10_000_000_000;
    if (mcap > largeCapThreshold) breakdown.assetQuality = 10;
    else if (mcap > (largeCapThreshold / 10)) breakdown.assetQuality = 5;
    else breakdown.assetQuality = 3;
    score += breakdown.assetQuality;

    // 6. Falling Knife Guard (5 points)
    const last2Months = history.slice(-40);
    const startPrice = last2Months.length > 0 ? last2Months[0].close : currentPrice;
    if (currentPrice < startPrice * 0.82) {
      breakdown.fallingKnife = 0;
    } else {
      breakdown.fallingKnife = 5;
    }
    score += breakdown.fallingKnife;

    // 7. Technical Indicators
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

    const chartData = history.map((d: any, i: number) => {
      return {
        date: d.date,
        price: d.close,
        sma50: sma50Map[i],
        sma200: sma200Map[i]
      };
    });

    return NextResponse.json({
      ticker: googleData.ticker,
      name: googleData.name,
      currentPrice,
      changePercent: googleData.changePercent,
      high52wk,
      highPeriod: highPrice,
      dropPercent,
      dipScore: Math.min(100, Math.max(0, score)),
      scoreBreakdown: breakdown,
      chartData: chartData.length > 600 ? chartData.filter((_, i) => i % 2 === 0) : chartData
    });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
