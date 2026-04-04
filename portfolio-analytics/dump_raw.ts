import axios from 'axios';
import fs from 'fs';

async function dumpRaw() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  const ds10Match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
  if (ds10Match) {
    fs.writeFileSync('/tmp/google_ds10.json', ds10Match[1]);
    console.log('Saved ds:10 data to /tmp/google_ds10.json');
  } else {
    console.log('ds:10 not found');
  }
}

dumpRaw();
