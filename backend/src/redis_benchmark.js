// benchmark.js
import autocannon from 'autocannon';
import { PORT } from './config.js';

async function runBench(label) {
  console.log(`\n=== ${label} ===`);
  const result = await autocannon({
    url: `http://localhost:${PORT}/get-ticket-details`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticketID: '12345' }),
    connections: 20,
    duration: 10
  });
  console.log(autocannon.printResult(result));
}

(async () => {
  // 1) Start server WITHOUT redis caching (comment out redis code above), then:
  await runBench('Without Caching');

  // 2) Restart server WITH redis caching enabled, then:
  await runBench('With Caching');
})();
