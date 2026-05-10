/**
 * Phase 1 — Lesson 16: WeakMap, WeakSet, WeakRef
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap
 *
 * Run: node src/06-advanced/05-weakmap-weakset.js
 */

// =============================================================================
// WHY "WEAK" MATTERS
// =============================================================================
//
// Regular Map: holds a STRONG reference to its keys.
//   If an object is only referenced by a Map, it CANNOT be garbage collected.
//
// WeakMap: holds a WEAK reference to its keys.
//   If the only reference to an object is a WeakMap key, the GC CAN collect it.
//   WeakMap keys MUST be objects (not primitives).
//
// SRE Analogy:
//   Regular Map = "mandatory dependency" — you MUST keep this service running
//   WeakMap = "optional dependency" — if the service dies, we don't hold on to it

// =============================================================================
// WeakMap — associate data with objects without preventing GC
// =============================================================================

console.log('=== 1. WeakMap ===');

const metadata = new WeakMap();

class Request {
  constructor(id) {
    this.id = id;
    // Store private metadata WITHOUT adding properties to the object:
    metadata.set(this, {
      createdAt: Date.now(),
      retries: 0,
    });
  }

  retry() {
    const meta = metadata.get(this);
    meta.retries++;
  }

  getMetadata() {
    return metadata.get(this);
  }
}

const req = new Request('req-123');
req.retry();
req.retry();
console.log(req.getMetadata()); // { createdAt: ..., retries: 2 }

// WeakMap cannot be iterated — you cannot list all entries.
// This is by design: if keys could be iterated, weak references would need to be held.
// console.log([...metadata]); // TypeError: metadata is not iterable

// Common use: caching computed results for objects
const cache = new WeakMap();
function expensiveCompute(obj) {
  if (cache.has(obj)) {
    console.log('  [cache HIT]');
    return cache.get(obj);
  }
  const result = { computed: Object.keys(obj).length }; // simulate expensive work
  cache.set(obj, result);
  console.log('  [cache MISS]');
  return result;
}

const config = { host: 'localhost', port: 8080, ssl: true };
console.log(expensiveCompute(config)); // MISS
console.log(expensiveCompute(config)); // HIT
// When 'config' goes out of scope, its WeakMap entry is automatically cleaned up!

// =============================================================================
// WeakSet — track objects without preventing GC
// =============================================================================

console.log('\n=== 2. WeakSet ===');

const processing = new WeakSet();

class Job {
  constructor(id) {
    this.id = id;
  }
}

async function processJob(job) {
  if (processing.has(job)) {
    console.log(`  ${job.id}: already processing, skipping`);
    return;
  }
  processing.add(job);
  console.log(`  ${job.id}: started`);
  await new Promise((r) => setTimeout(r, 10)); // simulate work
  processing.delete(job);
  console.log(`  ${job.id}: done`);
}

const job1 = new Job('job-1');
const job2 = new Job('job-2');

// Concurrent calls — dedup:
await Promise.all([
  processJob(job1),
  processJob(job1), // duplicate — will be skipped
  processJob(job2),
]);

// =============================================================================
// WeakRef — a direct weak reference to an object
// =============================================================================

console.log('\n=== 3. WeakRef ===');

// WeakRef allows you to hold a reference that doesn't prevent GC.
// The object MAY be collected, so you must always check if it's still alive.

class ExpensiveResource {
  constructor(name) {
    this.name = name;
    console.log(`  [Created] ${name}`);
  }
}

let resource = new ExpensiveResource('heavy-cache');
const weakRef = new WeakRef(resource);

// While resource exists:
const alive = weakRef.deref();
if (alive) {
  console.log('Resource alive:', alive.name);
}

// If we drop the strong reference, GC can collect it:
// resource = null;
// After a GC cycle: weakRef.deref() might return undefined

// =============================================================================
// PRACTICAL USE CASES
// =============================================================================
//
// WeakMap use cases:
//   - Private class data (see: private-data-pattern)
//   - DOM element metadata (associate data with DOM nodes without memory leaks)
//   - Caching per-object computed values
//   - Tracking which objects have been "seen" or "processed"
//
// WeakSet use cases:
//   - Marking objects as "visited" during graph traversal
//   - Deduplicating in-progress async operations (as above)
//   - Tracking which DOM elements have been initialized
//
// WeakRef use cases:
//   - Optional caches (let cache be collected when memory is tight)
//   - Plugin/callback registries where unregistering is optional

// =============================================================================
// Map vs WeakMap — when to use which
// =============================================================================
//
// Use Map when:
//   - You need to iterate keys/values
//   - Keys can be primitives (strings, numbers)
//   - You want to control the lifetime explicitly
//
// Use WeakMap when:
//   - Keys are objects
//   - You want the entry to auto-delete when the key object is GC'd
//   - Associating private metadata with objects (especially in libraries)
