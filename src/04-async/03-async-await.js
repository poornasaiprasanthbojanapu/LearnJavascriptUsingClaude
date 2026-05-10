/**
 * Phase 1 — Lesson 9: async/await
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
 *
 * Run: node src/04-async/03-async-await.js
 *
 * async/await is syntactic sugar over Promises.
 * It lets you write async code that LOOKS synchronous.
 */

// =============================================================================
// DEMO 1: async function basics
// =============================================================================

console.log('=== 1. async/await Basics ===');

// Simulated async operations:
function fetchStatus(server) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (server === 'down') reject(new Error(`${server} unreachable`));
      else resolve({ server, status: 'healthy', cpu: Math.floor(Math.random() * 100) });
    }, 50);
  });
}

// async function ALWAYS returns a Promise (even if you return a plain value)
async function checkServer(name) {
  const result = await fetchStatus(name); // await "unwraps" the Promise
  return result; // wrapped in Promise automatically
}

// You can await any Promise:
const status = await checkServer('web-01');
console.log('Status:', status);
console.log('Type:', typeof status); // object, not Promise

// =============================================================================
// DEMO 2: Sequential vs Parallel
// =============================================================================

console.log('\n=== 2. Sequential vs Parallel ===');

// SEQUENTIAL — each waits for the previous (slow, ~150ms total)
async function checkSequential() {
  const t0 = Date.now();
  const s1 = await fetchStatus('web-01');
  const s2 = await fetchStatus('web-02');
  const s3 = await fetchStatus('web-03');
  console.log(`Sequential: ${Date.now() - t0}ms — ${[s1, s2, s3].map((s) => s.server)}`);
}

// PARALLEL — all start simultaneously (fast, ~50ms total)
async function checkParallel() {
  const t0 = Date.now();
  const [s1, s2, s3] = await Promise.all([
    fetchStatus('web-01'),
    fetchStatus('web-02'),
    fetchStatus('web-03'),
  ]);
  console.log(`Parallel: ${Date.now() - t0}ms — ${[s1, s2, s3].map((s) => s.server)}`);
}

await checkSequential();
await checkParallel();

// =============================================================================
// DEMO 3: Error handling with try/catch
// =============================================================================

console.log('\n=== 3. Error Handling ===');

async function safeCheck(server) {
  try {
    const result = await fetchStatus(server);
    console.log(`  ✓ ${result.server}: ${result.status}`);
    return result;
  } catch (err) {
    console.error(`  ✗ ${server}: ${err.message}`);
    return null;
  } finally {
    // always runs — good for cleanup (closing connections, logging)
    console.log(`  [finally] finished checking ${server}`);
  }
}

await safeCheck('web-01'); // success
await safeCheck('down'); // error caught

// =============================================================================
// DEMO 4: Retry pattern — practical for CI/CD scripts
// =============================================================================

console.log('\n=== 4. Retry with async/await ===');

async function withRetry(fn, maxAttempts = 3, delayMs = 100) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      console.log(`  Attempt ${attempt}/${maxAttempts} failed: ${err.message}`);
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt)); // exponential backoff
      }
    }
  }

  throw new Error(`Failed after ${maxAttempts} attempts: ${lastError.message}`);
}

// Simulate a flaky operation (fails first 2 times, succeeds on 3rd):
let callCount = 0;
const flakyFetch = () => {
  callCount++;
  if (callCount < 3) return Promise.reject(new Error(`Transient failure #${callCount}`));
  callCount = 0;
  return Promise.resolve({ data: 'success!' });
};

try {
  const result = await withRetry(flakyFetch, 3, 10);
  console.log('  Retry succeeded:', result.data);
} catch (err) {
  console.error('  Retry exhausted:', err.message);
}

// =============================================================================
// DEMO 5: async in different contexts
// =============================================================================

console.log('\n=== 5. async in Different Contexts ===');

// async arrow function:
const asyncArrow = async (server) => {
  const data = await fetchStatus(server);
  return data.cpu;
};

// async IIFE (immediately invoked — older style before top-level await):
(async () => {
  const cpu = await asyncArrow('web-01');
  console.log('CPU from IIFE:', cpu);
})();

// async class method:
class Cluster {
  constructor(servers) {
    this.servers = servers;
  }

  async healthCheck() {
    const results = await Promise.allSettled(this.servers.map((s) => fetchStatus(s)));
    return results.filter((r) => r.status === 'rejected').length;
  }
}

const cluster = new Cluster(['web-01', 'down', 'web-02']);
const failures = await cluster.healthCheck();
console.log(`Cluster health: ${failures} failures`);

// =============================================================================
// DEMO 6: for await...of — async iteration
// =============================================================================

console.log('\n=== 6. for await...of ===');

// Process items one at a time, awaiting each:
async function* generateChecks(servers) {
  for (const server of servers) {
    const result = await fetchStatus(server); // each check runs before yielding
    yield result;
  }
}

for await (const check of generateChecks(['web-01', 'web-02'])) {
  console.log('Streamed result:', check.server);
}

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: await in a forEach — does NOT work as expected
//   await is only valid inside async functions. forEach's callback is not async.
//   BAD:  items.forEach(async item => { await process(item); }); // doesn't wait!
//   GOOD: for (const item of items) { await process(item); }
//   GOOD: await Promise.all(items.map(async item => { await process(item); }));
//
// PITFALL 2: Missing await — forgetting to await a Promise
//   const data = fetchStatus('web-01'); // data is a Promise, not the result!
//   data.server → undefined (Promise has no .server property)
//
// PITFALL 3: Sequential when you wanted parallel
//   const a = await fetchA(); // waits for A
//   const b = await fetchB(); // THEN waits for B (total = A + B time)
//   // Use: const [a, b] = await Promise.all([fetchA(), fetchB()]);
//
// PITFALL 4: try/catch swallowing errors
//   catch (err) { /* empty */ } — silently ignores errors
//   Always log or rethrow. Use 'throw err' to propagate up.
