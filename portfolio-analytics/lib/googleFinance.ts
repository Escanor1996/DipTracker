import axios from 'axios';
import * as cheerio from 'cheerio';

export interface GoogleFinanceData {
  ticker: string;
  name: string;
  price: number;
  changePercent: number;
  marketCap?: number;
  peRatio?: number;
  high52wk?: number;
  low52wk?: number;
  history: { date: string; close: number }[];
}

export async function fetchGoogleFinanceData(ticker: string, window: string = '5Y'): Promise<GoogleFinanceData> {
  // Ticker Mappings
  let searchTicker = ticker.toUpperCase();
  if (searchTicker === 'NIFTY' || searchTicker === 'NIFTY50' || searchTicker === 'NIFTY_50') {
    searchTicker = 'NIFTY_50:INDEXNSE';
  } else if (searchTicker === 'NIFTYBEES' || searchTicker === 'NIFTYBESS') {
    searchTicker = 'NIFTYBEES:NSE';
  } else if (!searchTicker.includes(':')) {
    searchTicker = `${searchTicker}:NSE`;
  }

  const url = `https://www.google.com/finance/quote/${searchTicker}?window=${window}`;
  
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const $ = cheerio.load(html);
    
    // Scrape real-time info
    const name = $('.ZZ6Gw').text().trim() || searchTicker;
    const priceText = $('.YMlS1d').first().text().replace(/₹|,/g, '').trim();
    const price = parseFloat(priceText);
    
    const changeText = $('.Jw7X6b').first().text();
    const matchPercent = changeText.match(/\(([^%]+)%\)/);
    const changePercent = matchPercent ? parseFloat(matchPercent[1]) : 0;

    // Scrape historical data from ALL AF_initDataCallback blocks to find the largest daily series
    const allCallbacks = html.match(/AF_initDataCallback\(\{key: 'ds:\d+'[\s\S]*?data:([\s\S]*?)\}\);<\/script>/g) || [];
    let bestHistory: { date: string; close: number }[] = [];

    for (const cb of allCallbacks) {
      const dataStrMatch = cb.match(/data:([\s\S]*?)\}\);<\/script>/);
      if (!dataStrMatch) continue;
      const dataStr = dataStrMatch[1];
      
      const currentSeries: { date: string; close: number }[] = [];
      // Pattern for daily/weekly points: [[2021,3,24], [2482.5, ...]]
      // Also handles variants with timestamps like [2021,3,24,0,0,0]
      const pattern = /\[\[(\d{4}),(\d{1,2}),(\d{1,2})(?:,[\d,null\s\[\]]+)?\],\[(\d+\.?\d*)/g;
      let m;
      while ((m = pattern.exec(dataStr)) !== null) {
        const y = parseInt(m[1]);
        const mo = parseInt(m[2]) - 1;
        const d = parseInt(m[3]);
        const p = parseFloat(m[4]);
        
        // Basic year validation for historical data
        if (y < 2000 || y > new Date().getFullYear() + 1) continue;

        const dateStr = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        currentSeries.push({ date: dateStr, close: p });
      }

      if (currentSeries.length > bestHistory.length) {
        bestHistory = currentSeries;
      }
    }

    const uniqueHistory = bestHistory.filter((v, i, a) => i === 0 || v.date !== a[i-1].date);
    const history = uniqueHistory;
    
    // Scrape metrics from the page if possible, otherwise use history
    const historyLastYear = history.slice(-252);
    const high52wk = Math.max(...(historyLastYear.length > 0 ? historyLastYear : history).map((h: any) => h.close));
    const low52wk = Math.min(...(historyLastYear.length > 0 ? historyLastYear : history).map((h: any) => h.close));

    // Market Info (PE, MCAP)
    let marketCap: number | undefined;
    let peRatio: number | undefined;
    
    $('.P661Ec').each((i, el) => {
      const label = $(el).find('.mfs7Fc').text().toLowerCase();
      const valText = $(el).text().replace($(el).find('.mfs7Fc').text(), '').trim();
      if (label.includes('mkt cap')) {
        const numeric = parseFloat(valText);
        const multiplier = valText.includes('T') ? 1e12 : valText.includes('B') ? 1e9 : valText.includes('Cr') ? 1e7 : 1;
        marketCap = numeric * multiplier;
      } else if (label.includes('p/e ratio')) {
        peRatio = parseFloat(valText);
      }
    });

    return {
      ticker: searchTicker,
      name,
      price: price || (history.length > 0 ? history[history.length - 1].close : 0),
      changePercent,
      marketCap,
      peRatio,
      high52wk,
      low52wk,
      history: history.length > 500 ? history.filter((_: any, i: number) => i % 5 === 0) : history 
    };

  } catch (error) {
    console.error('Error fetching Google Finance data:', error);
    throw new Error('Failed to fetch data from Google Finance source');
  }
}

export function mapToYahooTicker(ticker: string): string {
  const t = ticker.toUpperCase();
  if (t === 'NIFTY' || t === 'NIFTY50' || t === 'NIFTY_50' || t === 'NIFTY_50:INDEXNSE') return '^NSEI';
  if (t === 'NIFTYBEES' || t === 'NIFTYBESS' || t === 'NIFTYBEES:NSE') return 'NIFTYBEES.NS';
  if (t.includes(':INDEXNSE')) return `^${t.split(':')[0]}`;
  if (t.includes(':NSE')) return t.replace(':NSE', '.NS');
  if (t.includes(':BOM')) return t.replace(':BOM', '.BO');
  return t;
}
