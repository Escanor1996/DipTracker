import axios from 'axios';

async function extractHistory(ticker: string, window: string = '5Y') {
  const url = `https://www.google.com/finance/quote/${ticker}?window=${window}`;
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  const match = html.match(/AF_initDataCallback\(\{key: 'ds:10'.*?data:(.*?)\}\);<\/script>/s);
  if (!match) {
    console.log('History data block not found');
    return;
  }

  // Parse the data string into a JSON object
  // Note: Google uses a non-standard JSON format in these callbacks (unquoted keys, etc.)
  // but the 'data' part is usually valid or can be cleaned.
  
  // Actually, we can just use a more targeted regex or a function evaluation if we're careful.
  // For safety, let's use a simple regex to find the price points.
  // Price points look like: [0, [2482.5, [1616641500, 0]]]
  
  const historyData = [];
  // The data structure is deeply nested. Let's try to find the actual array.
  // Looking at the snippet: data:[[[["RELIANCE","NSE"]...
  
  // I'll use a more surgical approach to find the price array
  const dataBlock = match[1];
  
  // Prices are usually in a nested array like [1616641500, 2482.5] or similar
  // Let's try to extract them
  const priceRegex = /\[(\d{10}),(\d+\.?\d*)\]/g;
  let m;
  while ((m = priceRegex.exec(dataBlock)) !== null) {
    historyData.push({
      date: new Date(parseInt(m[1]) * 1000).toISOString().split('T')[0],
      close: parseFloat(m[2])
    });
  }

  console.log(`Extracted ${historyData.length} data points.`);
  if (historyData.length > 0) {
    console.log('Sample:', historyData[0], historyData[historyData.length - 1]);
  }
}

extractHistory('RELIANCE:NSE', '5Y');
