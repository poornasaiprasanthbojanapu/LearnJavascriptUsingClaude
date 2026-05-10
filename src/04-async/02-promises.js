/**
 * Phase 1 — Lesson 8: Promises
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise
 *
 * Run: node src/04-async/02-promises.js
 */

// =============================================================================
// CONCEPT: What is a Promise?
// =============================================================================
//
// A Promise is an object representing an async operation that will complete
// (or fail) in the future.
//
// States:
//   pending   → operation in progress
//   fulfilled → operation succeeded (value available)
//   rejected  → operation failed (error available)
//
// Once settled (fulfilled or rejected), a Promise NEVER changes state.
//
// SRE Analogy:
//   A Promise is like a CI/CD pipeline run:
//   - pending   = pipeline running
//   - fulfilled = pipeline passed ✓
//   - rejected  = pipeline failed ✗
//   You get notified when it settles, not when you check it.

// =============================================================================
// DEMO 1: Creating and consuming a Promise
// =============================================================================

console.log('=== 1. Basic Promise ===');

// Creating a Promise:
function fetchStatus(server) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (server === 'down') {
        reject(new Error(`${server} is unreachable`)); // failure
      } else {
        resolve({ server, status: 'healthy', uptime: 99.9 }); // success
      }
    }, 100);
  });
}

// Consuming a Promise with .then() and .catch():
fetchStatus('web-01')
  .then((data) => {
    console.log('.then result:', data);
    return data.uptime; // return value becomes input to next .then()
  })
  .then((uptime) => {
    console.log('chained .then uptime:', uptime);
  })
  .catch((err) => {
    console.error('.catch error:', err.message);
  })
  .finally(() => {
    console.log('.finally: always runs (cleanup here)');
  });

fetchStatus('down')
  .then((data) => console.log('should not run'))
  .catch((err) => console.error('caught:', err.message));

// =============================================================================
// DEMO 2: The callback → Promise equivalence
// =============================================================================

console.log('\n=== 2. Promisified Pipeline ===');

// The callback hell pipeline from 01-callbacks.js, rewritten with Promises:
function readConfig() {
  return Promise.resolve({ host: 'api.example.com', port: 443 });
}

function validateConfig(config) {
  if (!config.host) return Promise.reject(new Error('Missing host'));
  return Promise.resolve(config);
}

function fetchData(config) {
  return Promise.resolve({ records: 42, source: config.host });
}

function saveResult(data) {
  return Promise.resolve(`Saved ${data.records} records`);
}

// PROMISE CHAIN — flat, readable, single error handler:
readConfig()
  .then(validateConfig)
  .then(fetchData)
  .then(saveResult)
  .then((result) => console.log('Pipeline complete:', result))
  .catch((err) => console.error('Pipeline failed:', err.message));
// Compare to the callback hell version — same logic, completely flat!

// =============================================================================
// DEMO 3: Promise.all — run in PARALLEL, wait for ALL
// =============================================================================

console.log('\n=== 3. Promise.all ===');

// SRE Use: Check multiple endpoints simultaneously, not sequentially.
const servers = ['web-01', 'web-02', 'web-03'];

// Sequential (slow — 300ms total):
// await fetchStatus('web-01');
// await fetchStatus('web-02');
// await fetchStatus('web-03');

// Parallel (fast — 100ms total):
Promise.all(servers.map((s) => fetchStatus(s)))
  .then((results) => {
    console.log(
      'All results:',
      results.map((r) => r.server)
    );
  })
  .catch((err) => {
    // If ANY promise rejects, .catch fires immediately (fail-fast)
    console.error('One failed:', err.message);
  });

// =============================================================================
// DEMO 4: Promise.allSettled — wait for ALL, even if some fail
// =============================================================================

console.log('\n=== 4. Promise.allSettled ===');

const mixedServers = ['web-01', 'down', 'web-02'];

Promise.allSettled(mixedServers.map((s) => fetchStatus(s))).then((results) => {
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      console.log(`  ✓ ${mixedServers[i]}: ${result.value.status}`);
    } else {
      console.log(`  ✗ ${mixedServers[i]}: ${result.reason.message}`);
    }
  });
  // allSettled NEVER rejects — you always get all results
  // Use when: you want results even if some fail (health dashboard, batch ops)
});

// =============================================================================
// DEMO 5: Promise.race — first to settle wins
// =============================================================================

console.log('\n=== 5. Promise.race ===');

function fetchWithTimeout(server, timeout) {
  const fetch = fetchStatus(server);
  const timer = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Timeout after ${timeout}ms`)), timeout)
  );
  return Promise.race([fetch, timer]);
}

fetchWithTimeout('web-01', 200)
  .then((data) => console.log('race winner:', data.server))
  .catch((err) => console.error('race timeout:', err.message));

fetchWithTimeout('web-01', 50) // 50ms timeout, server needs 100ms
  .then((data) => console.log('should not win'))
  .catch((err) => console.error('race timeout hit:', err.message));

// =============================================================================
// DEMO 6: Promise.any — first SUCCESS wins
// =============================================================================

console.log('\n=== 6. Promise.any ===');

// Like race, but ignores rejections — resolves on first SUCCESS
// If ALL reject, throws AggregateError

const candidates = ['down', 'web-01', 'web-02'];
Promise.any(candidates.map((s) => fetchStatus(s)))
  .then((first) => console.log('any: first success:', first.server))
  .catch((err) => console.error('all failed:', err)); // AggregateError if all fail

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Forgetting to return in .then()
//   .then(data => { doSomething(data); })      ← returns undefined to next .then()
//   .then(data => { return doSomething(data); }) ← correct ✓
//
// PITFALL 2: Unhandled rejection (missing .catch())
//   Without .catch(), rejected Promises can crash Node.js or produce warnings.
//   Always add .catch() at the end of a chain.
//
// PITFALL 3: Promise.all vs Promise.allSettled
//   Promise.all rejects if ANY fails (fail-fast — good for must-all-succeed)
//   Promise.allSettled always resolves with all results (good for dashboards)
//
// PITFALL 4: Creating unnecessary Promises
//   BAD:  return new Promise((res) => res(42));
//   GOOD: return Promise.resolve(42);
