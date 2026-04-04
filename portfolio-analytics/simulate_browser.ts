import axios from 'axios';

async function simulateBrowser() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Upgrade-Insecure-Requests': '1'
      }
    });

    const callbacks = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
    if (callbacks) {
      const data = callbacks[1];
      console.log('Data length:', data.length);
      const dateCount = (data.match(/\[\d{4},\d{1,2},\d{1,2}/g) || []).length;
      console.log('Date entries:', dateCount);
    } else {
      console.log('ds:10 not found');
    }
  } catch (err) {
    console.error(err);
  }
}

simulateBrowser();
