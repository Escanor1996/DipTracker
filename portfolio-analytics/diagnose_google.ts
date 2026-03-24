import axios from 'axios';

async function diagnose() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  const ds10Match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
  if (!ds10Match) {
    console.log('ds:10 not found');
    return;
  }

  const dataStr = ds10Match[1];
  
  // Find patterns like [[2021,3,24], 2482.5]
  const datePricePattern = /\[\[(\d{4}),(\d{1,2}),(\d{1,2})\],(\d+\.?\d*)\]/g;
  const matches = [...dataStr.matchAll(datePricePattern)];
  
  console.log('Date-Price matches:', matches.length);
  if (matches.length > 0) {
    console.log('First 3 matches:', matches.slice(0, 3).map(m => `[${m[1]},${m[2]},${m[3]}] @ ${m[4]}`));
  }

  // Also look for [1774358827, 2482.5]
  const tsPricePattern = /\[(\d{10}),(\d+\.?\d*)\]/g;
  const tsMatches = [...dataStr.matchAll(tsPricePattern)];
  console.log('TS-Price matches:', tsMatches.length);
}

diagnose();
