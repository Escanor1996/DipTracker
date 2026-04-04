import fs from 'fs';

function testRegex() {
  const dataStr = fs.readFileSync('/tmp/google_ds10.json', 'utf8');
  
  // The pattern in the snippet:
  // [[2026,3,24,9,15,null,null,[19800]],[1418.9,11.100...]]
  // Regex should match the date array then the price array start
  const pattern = /\[\[(\d{4}),(\d{1,2}),(\d{1,2})(?:,[\d,null\s\[\]]+)?\],\[(\d+\.?\d*)/g;
  
  let m;
  let count = 0;
  while ((m = pattern.exec(dataStr)) !== null && count < 5) {
    console.log(`Match: ${m[1]}-${m[2]}-${m[3]} @ ${m[4]}`);
    count++;
  }
  
  // Try another pattern if that failed
  if (count === 0) {
    console.log('Primary pattern failed. Trying broader pattern...');
    const broadPattern = /\[(\d{4}),(\d{1,2}),(\d{1,2})\],\[(\d+\.?\d*)/g;
    while ((m = broadPattern.exec(dataStr)) !== null && count < 5) {
      console.log(`Broad Match: ${m[1]}-${m[2]}-${m[3]} @ ${m[4]}`);
      count++;
    }
  }
}

testRegex();
