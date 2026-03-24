// In some v3 environments, you need to use the exported create function
import { createYahooFinance } from 'yahoo-finance2';
const yahooFinance = createYahooFinance();

async function testV3() {
  const ticker = 'RELIANCE.NS';
  console.log(`Testing V3 for ${ticker}...`);
  try {
    const result = await yahooFinance.chart(ticker, {
      period1: '2019-03-24',
      interval: '1d'
    });
    console.log(`Success! Quotes=${result.quotes.length}`);
  } catch (err: any) {
    console.error('Failed:', err.message);
  }
}

testV3();
