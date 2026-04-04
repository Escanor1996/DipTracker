import axios from 'axios';

async function searchAll() {
  const url = 'https://www.google.com/finance/quote/RELIANCE:NSE?window=5Y';
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
  });

  const callbacks = html.match(/AF_initDataCallback\(\{key: '(ds:\d+)'.*?data:(.*?)\}\);<\/script>/sg);
  if (!callbacks) return;

  for (const cb of callbacks) {
    const keyMatch = cb.match(/key: '(ds:\d+)'/);
    const key = keyMatch ? keyMatch[1] : 'unknown';
    // Count occurrences of [YYYY, M, D]
    const dateCount = (cb.match(/\[\d{4},\d{1,2},\d{1,2}/g) || []).length;
    if (dateCount > 0) {
      console.log(`Key ${key}: Found ${dateCount} date entries, total length ${cb.length}`);
    }
  }
}

searchAll();
