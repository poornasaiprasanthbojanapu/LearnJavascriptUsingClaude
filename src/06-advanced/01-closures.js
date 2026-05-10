/**
 * Phase 1 — Lesson 12: Closures
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures
 *
 * Run: node src/06-advanced/01-closures.js
 *
 * A closure is a function that "closes over" variables from its outer scope,
 * keeping them alive even after the outer function has returned.
 */

// =============================================================================
// CONCEPT: What is a closure?
// =============================================================================
//
// Every function in JavaScript forms a closure — it captures the variables
// from the scope where it was DEFINED, not where it's called.
//
// SRE Analogy: A closure is like a deployment script that captures environment
// variables at creation time. Even if the environment changes later, the
// script runs with the values it captured.

// =============================================================================
// DEMO 1: Basic closure
// =============================================================================

console.log('=== 1. Basic Closure ===');

function makeCounter(start = 0) {
  let count = start; // 'count' is captured by the returned function

  return {
    increment() {
      return ++count;
    },
    decrement() {
      return --count;
    },
    reset() {
      count = start;
      return count;
    },
    value() {
      return count;
    },
  };
}

const counter = makeCounter(10);
console.log(counter.increment()); // 11
console.log(counter.increment()); // 12
console.log(counter.decrement()); // 11
console.log(counter.reset()); // 10

// Each call to makeCounter creates an INDEPENDENT closure:
const counter2 = makeCounter(0);
console.log(counter2.increment()); // 1 — independent from counter

// =============================================================================
// DEMO 2: Practical closures — configuration factories
// =============================================================================

console.log('\n=== 2. Configuration Factory ===');

function createApiClient(baseUrl, apiKey) {
  // baseUrl and apiKey are captured — never exposed directly
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  async function request(path, options = {}) {
    const url = `${baseUrl}${path}`;
    console.log(`  [API] ${options.method || 'GET'} ${url}`);
    // In real code: return fetch(url, { headers, ...options });
    return { url, headers: { ...headers }, status: 200 };
  }

  return {
    get: (path) => request(path, { method: 'GET' }),
    post: (path, body) => request(path, { method: 'POST', body }),
    delete: (path) => request(path, { method: 'DELETE' }),
  };
}

const githubApi = createApiClient('https://api.github.com', 'gh-token-123');
const jiraApi = createApiClient('https://company.atlassian.net/rest/api/3', 'jira-token-456');

await githubApi.get('/repos/org/repo/issues');
await jiraApi.post('/issue', { summary: 'Deploy failed' });
// The API keys are captured but never accessible from outside!

// =============================================================================
// DEMO 3: Memoization — caching with closures
// =============================================================================

console.log('\n=== 3. Memoization ===');

function memoize(fn) {
  const cache = new Map(); // cache is captured, lives as long as the memoized fn

  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log(`  [cache HIT] ${key}`);
      return cache.get(key);
    }
    console.log(`  [cache MISS] ${key}`);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

function expensiveCalc(n) {
  return n * n; // simulate expensive computation
}

const fastCalc = memoize(expensiveCalc);
console.log(fastCalc(5)); // MISS → 25
console.log(fastCalc(5)); // HIT  → 25 (from cache)
console.log(fastCalc(10)); // MISS → 100
console.log(fastCalc(5)); // HIT  → 25

// =============================================================================
// DEMO 4: Once — run a function exactly once
// =============================================================================

console.log('\n=== 4. Once Pattern ===');

function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

const initDatabase = once(() => {
  console.log('  Database initialized!');
  return { connected: true };
});

console.log(initDatabase()); // Database initialized! + { connected: true }
console.log(initDatabase()); // returns same result, does NOT re-initialize
console.log(initDatabase()); // same

// =============================================================================
// DEMO 5: Rate limiter with closure
// =============================================================================

console.log('\n=== 5. Rate Limiter ===');

function createRateLimiter(maxCalls, windowMs) {
  const calls = []; // captured state

  return function isAllowed() {
    const now = Date.now();
    // Remove calls outside the time window
    const windowStart = now - windowMs;
    const recentCalls = calls.filter((t) => t > windowStart);
    calls.length = 0;
    calls.push(...recentCalls, now);

    const allowed = calls.length <= maxCalls;
    return { allowed, remaining: Math.max(0, maxCalls - calls.length) };
  };
}

const limiter = createRateLimiter(3, 1000); // 3 calls per second
console.log(limiter()); // { allowed: true, remaining: 2 }
console.log(limiter()); // { allowed: true, remaining: 1 }
console.log(limiter()); // { allowed: true, remaining: 0 }
console.log(limiter()); // { allowed: false, remaining: 0 }

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: var in loops (classic closure bug)
//   for (var i = 0; i < 3; i++) {
//     setTimeout(() => console.log(i), 0); // prints 3, 3, 3 — not 0, 1, 2
//   }
//   Why: all callbacks share the SAME 'i' (var is function-scoped).
//   By the time callbacks run, the loop is done and i=3.
//
//   Fix 1: Use let (block-scoped — each iteration gets its own 'i')
//   Fix 2: Use an IIFE to capture: (function(i) { setTimeout(...) })(i)
//
// PITFALL 2: Memory leaks
//   If a closure holds a reference to a large object, GC can't collect it.
//   Set captured variables to null when done if holding large data.
