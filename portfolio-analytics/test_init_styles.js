const yfModule = require('yahoo-finance2');
console.log('Module keys:', Object.keys(yfModule));
const YahooFinance = yfModule.default;
console.log('Default type:', typeof YahooFinance);

async function test() {
  try {
    const yf = new YahooFinance();
    console.log('Instance created!');
    const res = await yf.chart('AAPL');
    console.log('Chart success, quotes:', res.quotes.length);
  } catch (err) {
    console.log('Failed:', err.message);
    
    console.log('Trying singleton approach...');
    try {
        const res = await yfModule.default.chart('AAPL');
        console.log('Singleton success, quotes:', res.quotes.length);
    } catch (err2) {
        console.log('Singleton failed:', err2.message);
    }
  }
}

test();
