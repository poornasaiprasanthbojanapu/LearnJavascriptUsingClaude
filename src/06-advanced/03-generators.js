/**
 * Phase 1 — Lesson 14: Iterators & Generators
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators
 *
 * Run: node src/06-advanced/03-generators.js
 */

// =============================================================================
// CONCEPT: Iterators
// =============================================================================
//
// An iterator is any object with a .next() method that returns { value, done }.
// The for...of loop, spread operator, and destructuring all use the iterator protocol.
//
// SRE Analogy: An iterator is like a cursor in a database query.
// You don't load all rows — you get one at a time, stop when done.

console.log('=== 1. Custom Iterator ===');

function createIterableRange(start, end, step = 1) {
  let current = start;
  return {
    [Symbol.iterator]() {
      return this;
    }, // make it iterable too
    next() {
      if (current <= end) {
        const value = current;
        current += step;
        return { value, done: false };
      }
      return { value: undefined, done: true };
    },
  };
}

const iterRange = createIterableRange(1, 5);
console.log(iterRange.next()); // { value: 1, done: false }
console.log(iterRange.next()); // { value: 2, done: false }

// for...of uses the iterator protocol:
for (const n of createIterableRange(0, 10, 2)) {
  process.stdout.write(n + ' '); // 0 2 4 6 8 10
}
console.log();

// Spread also uses it:
const ports = [...createIterableRange(8080, 8085)];
console.log('ports:', ports); // [8080, 8081, 8082, 8083, 8084, 8085]

// =============================================================================
// GENERATORS — syntactic sugar for iterators
// =============================================================================

console.log('\n=== 2. Generator Functions ===');

// function* declares a generator. yield pauses execution and returns a value.
function* range(start, end, step = 1) {
  for (let i = start; i <= end; i += step) {
    yield i; // pause here, return i, resume on next .next() call
  }
}

// Use like any iterable:
for (const n of range(1, 5)) {
  process.stdout.write(n + ' ');
}
console.log();

// Lazy evaluation — generates values ON DEMAND (no array allocation):
function* infiniteCounter(start = 0) {
  let n = start;
  while (true) {
    yield n++; // yields forever — consumer controls when to stop
  }
}

const counter = infiniteCounter(1);
console.log(counter.next().value); // 1
console.log(counter.next().value); // 2
console.log(counter.next().value); // 3
// No infinite loop — generator pauses at yield until .next() is called

// Take first N from an infinite generator:
function take(gen, n) {
  const result = [];
  for (const val of gen) {
    result.push(val);
    if (result.length >= n) break;
  }
  return result;
}
console.log('First 5:', take(infiniteCounter(10), 5)); // [10, 11, 12, 13, 14]

// =============================================================================
// GENERATOR USE CASES for DevOps scripts
// =============================================================================

console.log('\n=== 3. DevOps Use Cases ===');

// Use case 1: Paginated API — lazy fetch pages
function* paginatedApi(endpoint, pageSize = 100) {
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    // In real code: await fetch(`${endpoint}?page=${page}&size=${pageSize}`)
    const fakeData = Array.from({ length: pageSize }, (_, i) => ({
      id: (page - 1) * pageSize + i + 1,
      name: `item-${(page - 1) * pageSize + i + 1}`,
    }));
    console.log(`  Fetching page ${page} (${fakeData.length} items)`);
    yield* fakeData; // yield all items from this page
    hasMore = page < 3; // simulate 3 pages
    page++;
  }
}

let count = 0;
for (const item of paginatedApi('/api/deployments', 5)) {
  count++;
  if (count > 7) break; // stop early — we only need the first 7 items
}
console.log(`Processed ${count} items (stopped early with break)`);

// Use case 2: Batch processing
function* batch(items, size) {
  for (let i = 0; i < items.length; i += size) {
    yield items.slice(i, i + size);
  }
}

const servers = Array.from({ length: 23 }, (_, i) => `server-${i + 1}`);
for (const chunk of batch(servers, 5)) {
  console.log(`  Processing batch of ${chunk.length}: ${chunk.join(', ')}`);
}

// =============================================================================
// ASYNC GENERATORS — combine generators with async/await
// =============================================================================

console.log('\n=== 4. Async Generators ===');

async function* asyncRange(start, end) {
  for (let i = start; i <= end; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10)); // simulate async work
    yield i;
  }
}

// for await...of consumes async iterables:
for await (const n of asyncRange(1, 3)) {
  console.log('  async yield:', n);
}

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Generators are not arrays
//   const gen = range(1, 10);
//   gen.map(x => x * 2); // TypeError — generators don't have .map()
//   Spread into array first: [...range(1, 10)].map(x => x * 2)
//
// PITFALL 2: Infinite generators need a stopping condition
//   for (const x of infiniteCounter()) { ... } // infinite loop!
//   Always break or take N elements from infinite generators.
//
// PITFALL 3: Generator state is not shared
//   const g = range(1, 5);
//   [...g]; // [1, 2, 3, 4, 5]
//   [...g]; // [] — already exhausted! Create a new generator.
