import axios from 'axios';
const { fetchGoogleFinanceData } = require('./lib/googleFinance');

async function testWindows() {
  const ticker = 'RELIANCE';
  const windows = ['1Y', '3Y', '5Y'];
  for (const w of windows) {
    console.log(`Testing window: ${w}...`);
    try {
      const data = await fetchGoogleFinanceData(ticker, w);
      console.log(`Window ${w}: History length = ${data.history.length}`);
    } catch (err) {
      console.log(`Window ${w} failed:`, err.message);
    }
  }
}

testWindows();
