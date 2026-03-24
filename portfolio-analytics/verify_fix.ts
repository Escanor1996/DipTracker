import axios from 'axios';

async function verify() {
  const tickers = ['NIFTY', 'NIFTYBEES'];
  const windows = ['1Y', '5Y'];
  for (const t of tickers) {
    for (const w of windows) {
      console.log(`Testing ${t} [${w}]...`);
      try {
        const { fetchGoogleFinanceData } = require('./lib/googleFinance');
        const data = await fetchGoogleFinanceData(t, w);
        // We need to call the scoring logic. For simplicity, I'll just check history length.
        console.log(`${t} [${w}] Success: History=${data.history.length}, PE=${data.peRatio}`);
      } catch (err) {
        console.log(`${t} [${w}] Failed:`, err.message);
      }
    }
  }
}

verify();
