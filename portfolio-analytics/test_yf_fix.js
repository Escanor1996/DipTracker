const yahooFinance = require('yahoo-finance2').default;

async function testFix() {
  const ticker = '^NSEI';
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 5);
  const now = new Date();

  console.log(`Testing ${ticker} from ${oneYearAgo.toISOString()} to ${now.toISOString()}...`);

  try {
    const result = await yahooFinance.chart(ticker, {
      period1: oneYearAgo,
      period2: now,
      interval: '1d'
    });
    console.log(`Success! Quotes count: ${result.quotes.length}`);
    if (result.quotes.length > 0) {
      console.log('Sample quote:', result.quotes[0]);
    }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

testFix();
