import axios from 'axios';

async function dumpData() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  try {
    const { data: html } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
    });

    const match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
    if (!match) {
      console.log('History data block not found');
      return;
    }

    const dataStr = match[1];
    console.log('Data string length:', dataStr.length);
    console.log('Sample data (1000-3000 chars):', dataStr.substring(1000, 3000));
  } catch (err) {
    console.error(err);
  }
}

dumpData();
