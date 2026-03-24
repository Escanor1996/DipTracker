import axios from 'axios';

async function identifyData() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  const callbacks = html.match(/AF_initDataCallback\(\{.*?\}\)/g);
  if (!callbacks) {
    console.log('No callbacks found');
    return;
  }

  callbacks.forEach((cb: string, i: number) => {
    if (cb.length > 5000) { // Large data block
      console.log(`Callback ${i} length: ${cb.length}`);
      console.log(`Snippet: ${cb.substring(0, 200)}...`);
    }
  });
}

identifyData();
