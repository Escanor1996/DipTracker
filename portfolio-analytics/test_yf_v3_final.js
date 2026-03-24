const YahooFinance = require('yahoo-finance2').default;
const yf = new YahooFinance();

async function testFinal() {
  const ticker = '^NSEI';
  const from = new Date();
  from.setFullYear(from.getFullYear() - 5);
  
  console.log(`Testing final fix for ${ticker}...`);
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

testFinal();
