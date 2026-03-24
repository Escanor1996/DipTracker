import axios from 'axios';

async function debug() {
  const symbols = ['NIFTY_50', 'NIFTYBEES', 'NIFTY'];
  for (const symbol of symbols) {
    const url = `https://api.diptip.in/api/simulation/run?symbol=${symbol}&market=INDIA`;
    try {
      const { data } = await axios.get(url);
      console.log(`Symbol ${symbol}: Success, history length ${data.data.priceHistory?.length}`);
    } catch (err) {
      console.log(`Symbol ${symbol}: Failed`);
    }
  }
}

debug();
