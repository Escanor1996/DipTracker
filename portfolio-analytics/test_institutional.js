const { YahooFinance } = require('yahoo-finance2');
const yf = new YahooFinance();

async function testV2() {
  const ticker = '^NSEI';
  const from = new Date();
  from.setFullYear(from.getFullYear() - 5);
  
  console.log(`Testing institutional source for ${ticker}...`);
  try {
    const result = await yf.chart(ticker, {
      period1: from,
      interval: '1d'
    });
    console.log(`Success! Quotes=${result.quotes.length}`);
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

testV2();
