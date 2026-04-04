import axios from 'axios';

async function extract() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  const match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
  if (!match) return;

  const dataStr = match[1];
  // Price points are in arrays like [1616641500, 2482.5]
  // In the large data block, they are often deeply nested.
  // Let's use a regex that matches [timestamp, price] pairs.
  // Timestamps for 5Y starting 2021 are around 1610000000+.
  
  const pricePoints = [];
  const regex = /\[(\d{9,10}),\s*(\d+\.?\d*)\]/g;
  let m;
  while ((m = regex.exec(dataStr)) !== null) {
    const ts = parseInt(m[1]);
    const price = parseFloat(m[2]);
    // Filter out very old or very small timestamps if necessary
    if (ts > 946684800) { // After year 2000
      pricePoints.push({ ts, price });
    }
  }

  console.log('Total price points:', pricePoints.length);
  if (pricePoints.length > 0) {
    console.log('First 3:', pricePoints.slice(0, 3));
    console.log('Last 3:', pricePoints.slice(-3));
  }
}

extract();
