import { fetchGoogleFinanceData } from './lib/googleFinance';

async function test() {
  try {
    const data = await fetchGoogleFinanceData('RELIANCE:NSE');
    console.log('--- TEST RESULTS ---');
    console.log('Ticker:', data.ticker);
    console.log('Name:', data.name);
    console.log('Price:', data.price);
    console.log('Change:', data.changePercent, '%');
    console.log('History Days:', data.history.length);
    console.log('First Hist Entry:', data.history[0]);
    console.log('Last Hist Entry:', data.history[data.history.length - 1]);
    console.log('--- TEST SUCCESS ---');
  } catch (err) {
    console.error('--- TEST FAILED ---');
    console.error(err);
  }
}

test();
