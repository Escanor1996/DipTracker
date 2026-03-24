import axios from 'axios';

async function debug() {
  const symbol = 'RELIANCE';
  const url = `https://api.diptip.in/api/simulation/run?symbol=${symbol}&market=INDIA`;
  try {
    const { data } = await axios.get(url);
    console.log('First 2 history items:', data.data.priceHistory.slice(0, 2));
  } catch (err) {
    console.error(err);
  }
}

debug();
