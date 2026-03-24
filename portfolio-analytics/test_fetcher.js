const { fetchGoogleFinanceData } = require('./lib/googleFinance');

async function test() {
  try {
    const data = await fetchGoogleFinanceData('RELIANCE:NSE');
    console.log('Success!', data.ticker, data.name, data.price);
    console.log('History length:', data.history.length);
    console.log('Change:', data.changePercent);
  } catch (err) {
    console.error('Test failed:', err);
  }
}

test();
