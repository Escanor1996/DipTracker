import axios from 'axios';
import { fetchGoogleFinanceData, mapToYahooTicker } from './lib/googleFinance';
const { YahooFinance } = require('yahoo-finance2');
const yahooFinance = new YahooFinance();

async function verifyFinal() {
  const ticker = 'RELIANCE';
  const windows = ['1Y', '5Y'];
  
  for (const w of windows) {
    console.log(`Analyzing ${ticker} with window ${w}...`);
    try {
      // 1. Get real-time price from Google
      const gData = await fetchGoogleFinanceData(ticker, w);
      const yTicker = mapToYahooTicker(gData.ticker);
      
      // 2. Get history from Yahoo
      const fromDate = new Date();
      const years = w === '1Y' ? 1 : 5;
      fromDate.setFullYear(fromDate.getFullYear() - years);
      
      const yResult = await yahooFinance.chart(yTicker, {
        period1: fromDate,
        interval: '1d'
      });
      
      const history = yResult.quotes.filter((q: any) => q.date && q.close !== undefined);
      
      // 3. Simple Dip Calculation
      const highPrice = Math.max(...history.map((h: any) => h.close));
      const drop = ((highPrice - gData.price) / highPrice) * 100;
      
      console.log(`[${w}] History=${history.length}, High=${highPrice.toFixed(2)}, Drop=${drop.toFixed(2)}%`);

      // Mock Score Variation check
      if (w === '5Y') {
        // Find if any larger dips existed in 5Y
        let dips = 0;
        let peak = history[0].close;
        for (const h of history) {
            if (h.close > peak) peak = h.close;
            if (((peak - h.close) / peak) > 0.15) dips++;
        }
        console.log(`[5Y] Significant Dips Count: ${dips}`);
      }
    } catch (err) {
      console.log(`Failed ${w}:`, err.message);
    }
  }
}

verifyFinal();
