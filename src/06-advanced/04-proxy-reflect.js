/**
 * Phase 1 — Lesson 15: Proxy & Reflect
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy
 *
 * Run: node src/06-advanced/04-proxy-reflect.js
 *
 * Proxy wraps an object and intercepts (traps) operations: get, set, delete, etc.
 * Reflect provides default implementations for those operations.
 */

// =============================================================================
// BASIC PROXY
// =============================================================================

console.log('=== 1. Basic Proxy ===');

const target = { host: 'localhost', port: 8080 };

const handler = {
  get(obj, key) {
    console.log(`  [GET] ${String(key)}`);
    return Reflect.get(obj, key); // default behavior via Reflect
  },
  set(obj, key, value) {
    console.log(`  [SET] ${String(key)} = ${value}`);
    return Reflect.set(obj, key, value);
  },
};

const proxied = new Proxy(target, handler);
console.log(proxied.host); // [GET] host → localhost
proxied.port = 9090; // [SET] port = 9090
console.log(proxied.port); // [GET] port → 9090

// =============================================================================
// VALIDATION PROXY — validate before setting
// =============================================================================

console.log('\n=== 2. Validation Proxy ===');

function createValidatedConfig(schema) {
  const data = {};

  return new Proxy(data, {
    set(obj, key, value) {
      if (!(key in schema)) throw new TypeError(`Unknown config key: ${String(key)}`);
      const validate = schema[key];
      const error = validate(value);
      if (error) throw new RangeError(`${String(key)}: ${error}`);
      return Reflect.set(obj, key, value);
    },
    get(obj, key) {
      if (typeof key === 'string' && !(key in obj)) {
        return undefined;
      }
      return Reflect.get(obj, key);
    },
  });
}

const config = createValidatedConfig({
  host: (v) => (typeof v !== 'string' ? 'must be string' : null),
  port: (v) => (v < 1 || v > 65535 ? 'must be 1-65535' : null),
  ssl: (v) => (typeof v !== 'boolean' ? 'must be boolean' : null),
});

config.host = 'api.example.com'; // ✓
config.port = 443; // ✓
config.ssl = true; // ✓

try {
  config.port = 99999;
} catch (e) {
  console.log('Caught:', e.message);
}
try {
  config.unknown = 'x';
} catch (e) {
  console.log('Caught:', e.message);
}

// =============================================================================
// LOGGING PROXY — for debugging
// =============================================================================

console.log('\n=== 3. Logging / Observability Proxy ===');

function createObservable(obj, onChange) {
  return new Proxy(obj, {
    set(target, key, value) {
      const oldValue = target[key];
      const result = Reflect.set(target, key, value);
      onChange({ type: 'set', key: String(key), oldValue, newValue: value });
      return result;
    },
    deleteProperty(target, key) {
      const oldValue = target[key];
      const result = Reflect.deleteProperty(target, key);
      onChange({ type: 'delete', key: String(key), oldValue });
      return result;
    },
  });
}

const state = createObservable({ status: 'healthy', cpu: 50 }, (change) =>
  console.log('  State changed:', change)
);

state.status = 'degraded'; // logs change
state.cpu = 95; // logs change
delete state.cpu; // logs deletion

// =============================================================================
// REFLECT — the companion to Proxy
// =============================================================================

console.log('\n=== 4. Reflect ===');

// Reflect methods match Proxy traps exactly. Use them for default behavior.
const obj = { x: 1, y: 2 };

console.log(Reflect.get(obj, 'x')); // 1 (same as obj.x)
Reflect.set(obj, 'z', 3); // same as obj.z = 3
console.log(Reflect.has(obj, 'z')); // true (same as 'z' in obj)
console.log(Reflect.ownKeys(obj)); // ['x', 'y', 'z'] including symbols
Reflect.deleteProperty(obj, 'z'); // same as delete obj.z
console.log(Reflect.ownKeys(obj)); // ['x', 'y']

// Reflect.apply — safer than fn.apply():
function greet(greeting) {
  return `${greeting}, ${this.name}!`;
}
const result = Reflect.apply(greet, { name: 'Alice' }, ['Hello']);
console.log(result); // Hello, Alice!

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Proxy is expensive
//   Every property access goes through the trap. Don't use Proxy in hot paths.
//   Good for: config, state management, testing. Bad for: tight loops.
//
// PITFALL 2: Proxy !== the original object
//   proxy === target → false
//   Use WeakMap to map proxy back to target if you need to compare identity.
//
// PITFALL 3: Forgetting to use Reflect in traps
//   get(target, key) { return target[key]; } — works but loses prototype chain
//   get(target, key) { return Reflect.get(target, key); } — correct behavior
