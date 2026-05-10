/**
 * Phase 1 Exercises — Async JavaScript
 * Run: node exercises/04-async/exercise-01.js
 */

// Simulated async operations:
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fakeApiCall(endpoint, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        if (shouldFail) reject(new Error(`${endpoint}: 503 Service Unavailable`));
        else resolve({ endpoint, data: `result from ${endpoint}`, timestamp: Date.now() });
      },
      50 + Math.random() * 50
    );
  });
}

// EXERCISE 1: Convert this callback-based code to a Promise chain:
function legacyFetch(url, callback) {
  setTimeout(() => callback(null, { url, data: 'response' }), 50);
}

// TODO: Create a promisified version called 'promiseFetch' using new Promise(...)
// Then call it with .then().catch()

// EXERCISE 2: Use async/await to run 3 API calls in PARALLEL (not sequential):
async function checkAllEndpoints() {
  // TODO: call fakeApiCall for '/health', '/metrics', '/status' simultaneously
  // Use Promise.all and destructuring
  // Print total time taken
  const start = Date.now();
  // your code here
  console.log(`Total time: ${Date.now() - start}ms`);
}

await checkAllEndpoints();

// EXERCISE 3: Implement a retry function:
async function withRetry(fn, maxAttempts, delayMs = 100) {
  // TODO: Try fn() up to maxAttempts times.
  // If it fails, wait delayMs, then retry.
  // If all attempts fail, throw the last error.
}

// Test your retry function:
let attempts = 0;
const flakyFn = () => {
  attempts++;
  if (attempts < 3) throw new Error(`Attempt ${attempts} failed`);
  return 'success after 3 attempts';
};

try {
  const result = await withRetry(flakyFn, 5, 10);
  console.log('Retry result:', result);
} catch (err) {
  console.error('Retry failed:', err.message);
}

// EXERCISE 4: Handle mixed success/failure with allSettled:
async function runHealthChecks(endpoints) {
  // TODO: Call fakeApiCall for each endpoint
  // Some will fail (pass 'true' as shouldFail for endpoints containing 'down')
  // Print a summary: X healthy, Y failed, list the failed ones
}

await runHealthChecks(['/health', '/down-service', '/metrics', '/down-db', '/status']);
