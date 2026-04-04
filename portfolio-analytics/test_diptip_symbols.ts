import axios from 'axios';

async function testSymbols() {
  const symbols = ['NIFTY50', 'NIFTY_50', 'NIFTY 50', 'NSE:NIFTY_50'];
  for (const s of symbols) {
    const url = `https://api.diptip.in/api/simulation/run?symbol=${encodeURIComponent(s)}&market=INDIA`;
    try {
      const { data } = await axios.get(url);
      console.log(`Symbol ${s}: Success, len ${data.data.priceHistory?.length}`);
    } catch (err) {
      console.log(`Symbol ${s}: Failed`);
    }
  }
}

testSymbols();
