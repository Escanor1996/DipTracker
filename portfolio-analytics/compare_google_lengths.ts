import axios from 'axios';

async function compare() {
  const ticker = 'RELIANCE:NSE';
  const windows = ['1Y', '5Y'];
  
  for (const w of windows) {
    const url = `https://www.google.com/finance/quote/${ticker}?window=${w}`;
    const { data: html } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
    });
    
    const ds10Match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
    if (ds10Match) {
      console.log(`Window ${w}: ds:10 data length = ${ds10Match[1].length}`);
    } else {
      console.log(`Window ${w}: ds:10 NOT FOUND`);
    }
  }
}

compare();
