const yahooFinance = require('yahoo-finance2').default;

async function testHybrid() {
  const ticker = '^NSEI';
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
  
  console.log(`Fetching 5Y history for ${ticker}...`);
  try {
    const result = await yahooFinance.chart(ticker, {
      period1: fiveYearsAgo,
      interval: '1d'
    });
    console.log(`Success! Quotes found: ${result.quotes.length}`);
    const history = result.quotes.map(q => ({
        date: q.date.toISOString().split('T')[0],
        close: q.close
    }));
    console.log(`First: ${history[0].date}, Last: ${history[history.length-1].date}`);
  } catch (err) {
    console.error('Yahoo Failed:', err.message);
  }
}

testHybrid();
