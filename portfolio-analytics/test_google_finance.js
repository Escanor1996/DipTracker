const googleFinance = require('google-finance');

async function testHistorical() {
  const symbol = 'NSE:RELIANCE';
  const from = '2021-03-24';
  const to = '2026-03-24';

  console.log(`Fetching history for ${symbol} from ${from} to ${to}...`);

  googleFinance.historical({
    symbol: symbol,
    from: from,
    to: to
  }, function (err, quotes) {
    if (err) {
      console.error('Error:', err);
      return;
    }
    console.log('Success! Quotes count:', quotes.length);
    if (quotes.length > 0) {
      console.log('First quote:', quotes[0]);
      console.log('Last quote:', quotes[quotes.length - 1]);
    }
  });
}

testHistorical();
