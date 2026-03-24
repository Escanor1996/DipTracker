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

export async function fetchGoogleFinanceData(ticker: string): Promise<GoogleFinanceData> {
  // Ensure ticker is in SYMBOL:EXCHANGE format
  let searchTicker = ticker;
  if (!ticker.includes(':')) {
    searchTicker = `${ticker}:NSE`; // Default to NSE for Indian stocks
  }

  const url = `https://www.google.com/finance/quote/${searchTicker}`;
  
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const $ = cheerio.load(html);
    
    // Scrape basic info - updated classes
    const name = $('.ZZ6Gw').text().trim() || searchTicker;
    const priceText = $('.YMlS1d').first().text().replace(/₹|,/g, '').trim();
    const price = parseFloat(priceText);
    
    const changeText = $('.Jw7X6b').first().text();
    // Use regex to extract percentage (e.g. from "3.40 (0.24%)")
    const match = changeText.match(/\(([^%]+)%\)/);
    const changePercent = match ? parseFloat(match[1]) : 0;

    // Ticker manipulation for diptip API
    const [symbol] = searchTicker.split(':');
    const dipTipUrl = `https://api.diptip.in/api/simulation/run?symbol=${symbol}&market=INDIA`;
    
    const { data: dipTipData } = await axios.get(dipTipUrl);
    
    const history = dipTipData.data.priceHistory.map((item: any) => ({
      date: new Date(item.timestamp).toISOString().split('T')[0],
      close: item.price
    }));

    // Metadata
    const stats = dipTipData.data.simulationData?.stats || {}; // simulationData might contain more
    
    return {
      ticker: searchTicker,
      name,
      price: price || history[history.length - 1].close,
      changePercent,
      marketCap: stats.marketCap,
      peRatio: stats.peRatio,
      high52wk: stats.high52wk || Math.max(...history.slice(-252).map((h: any) => h.close)),
      low52wk: stats.low52wk || Math.min(...history.slice(-252).map((h: any) => h.close)),
      history
    };

  } catch (error) {
    console.error('Error fetching Google Finance data:', error);
    throw new Error('Failed to fetch data from Google Finance source');
  }
}
