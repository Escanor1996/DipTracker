import axios from 'axios';

async function testParams() {
  const symbol = 'RELIANCE';
  const market = 'INDIA';
  // Try various parameter names for duration
  const params = [
    { duration: '5y' },
    { lookback: '5y' },
    { range: '5y' },
    { years: 5 },
    { period: '5y' }
  ];

  for (const p of params) {
    const url = `https://api.diptip.in/api/simulation/run?symbol=${symbol}&market=${market}&${new URLSearchParams(p as any).toString()}`;
    try {
      const { data } = await axios.get(url);
      console.log(`Param ${JSON.stringify(p)}: Success, history length ${data.data.priceHistory?.length}`);
    } catch (err) {
      console.log(`Param ${JSON.stringify(p)}: Failed`);
    }
  }
}

testParams();
