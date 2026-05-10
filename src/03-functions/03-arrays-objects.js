/**
 * Phase 1 — Lesson 6: Arrays & Objects
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array
 *
 * Run: node src/03-functions/03-arrays-objects.js
 */

// =============================================================================
// ARRAY METHODS — the foundation of functional JavaScript
// =============================================================================

const deployments = [
  { id: 1, service: 'api', version: '2.1.0', healthy: true, cpu: 45 },
  { id: 2, service: 'worker', version: '1.8.3', healthy: true, cpu: 82 },
  { id: 3, service: 'cron', version: '2.1.0', healthy: false, cpu: 10 },
  { id: 4, service: 'gateway', version: '3.0.1', healthy: true, cpu: 68 },
  { id: 5, service: 'cache', version: '1.8.3', healthy: false, cpu: 95 },
];

// map — transform each element, returns new array (same length)
const serviceNames = deployments.map((d) => d.service);
console.log('map:', serviceNames);

// filter — keep elements matching predicate, returns new array (shorter)
const healthy = deployments.filter((d) => d.healthy);
console.log(
  'filter:',
  healthy.map((d) => d.service)
);

// find — first match or undefined
const highCpu = deployments.find((d) => d.cpu > 80);
console.log('find:', highCpu?.service, highCpu?.cpu);

// findIndex — index of first match or -1
const idx = deployments.findIndex((d) => d.service === 'cron');
console.log('findIndex:', idx); // 2

// some — true if ANY element matches
const anyDown = deployments.some((d) => !d.healthy);
console.log('some (any down?):', anyDown); // true

// every — true if ALL elements match
const allHealthy = deployments.every((d) => d.healthy);
console.log('every (all healthy?):', allHealthy); // false

// reduce — fold array into single value
const totalCpu = deployments.reduce((sum, d) => sum + d.cpu, 0);
console.log('reduce (total CPU):', totalCpu);

const avgCpu = totalCpu / deployments.length;
console.log('avg CPU:', avgCpu.toFixed(1));

// Group by version using reduce:
const byVersion = deployments.reduce((groups, d) => {
  const key = d.version;
  groups[key] = groups[key] ?? [];
  groups[key].push(d.service);
  return groups;
}, {});
console.log('grouped by version:', byVersion);

// forEach — side effects only, no return value
console.log('\n--- forEach ---');
deployments.forEach((d) => {
  if (d.cpu > 80) console.log(`  ⚠ ${d.service}: CPU ${d.cpu}%`);
});

// flat and flatMap:
const nestedServers = [['web-01', 'web-02'], ['worker-01'], ['cron-01', 'cron-02']];
console.log('flat:', nestedServers.flat()); // flatten one level

const withPorts = ['web', 'api'].flatMap((s) => [`${s}:80`, `${s}:443`]);
console.log('flatMap:', withPorts);

// sort — mutates original array! Use spread to avoid:
const sorted = [...deployments].sort((a, b) => b.cpu - a.cpu); // sort by CPU descending
console.log(
  'sort (by CPU desc):',
  sorted.map((d) => `${d.service}(${d.cpu}%)`)
);

// includes:
const versions = deployments.map((d) => d.version);
console.log('includes 2.1.0:', versions.includes('2.1.0'));

// =============================================================================
// ARRAY DESTRUCTURING
// =============================================================================

console.log('\n=== Destructuring ===');

const [first, second, ...rest] = serviceNames;
console.log('first:', first);
console.log('second:', second);
console.log('rest:', rest);

// Skip elements with commas:
const [, , thirdService] = serviceNames;
console.log('third:', thirdService);

// Swap variables:
let a = 'web-01';
let b = 'web-02';
[a, b] = [b, a];
console.log('swapped:', a, b);

// =============================================================================
// OBJECT DESTRUCTURING
// =============================================================================

const { service, version, cpu, healthy: isHealthy, id: deployId } = deployments[0];
console.log(service, version, cpu, isHealthy, deployId);

// With defaults:
const { timeout = 30, retries = 3 } = {};
console.log('defaults:', timeout, retries);

// Nested destructuring:
const config = { server: { host: 'prod.example.com', port: 443 }, ssl: true };
const {
  server: { host, port },
  ssl,
} = config;
console.log(host, port, ssl);

// In function parameters (very common):
function describeDeployment({ service: svc, version: ver, healthy: ok }) {
  return `${svc} v${ver} — ${ok ? '✓' : '✗'}`;
}
console.log(describeDeployment(deployments[1]));

// =============================================================================
// OBJECT METHODS
// =============================================================================

console.log('\n=== Object Methods ===');

const stats = { cpu: 80, memory: 65, disk: 45, network: 20 };

console.log('keys   :', Object.keys(stats));
console.log('values :', Object.values(stats));
console.log('entries:', Object.entries(stats));

// iterate entries:
Object.entries(stats).forEach(([metric, value]) => {
  const bar = '█'.repeat(Math.round(value / 10));
  console.log(`  ${metric.padEnd(8)} ${bar} ${value}%`);
});

// Object.assign — shallow merge (mutates target)
const base = { retries: 3, timeout: 30 };
const override = { timeout: 60 };
const merged = Object.assign({}, base, override); // clone then merge
console.log('assign:', merged);

// Spread (preferred over assign for creating new objects):
const merged2 = { ...base, ...override };
console.log('spread:', merged2);

// Object.freeze — prevents all modifications
const constants = Object.freeze({ MAX_RETRIES: 5, DEFAULT_PORT: 8080 });
constants.MAX_RETRIES = 10; // silently ignored
console.log('frozen:', constants.MAX_RETRIES); // still 5

// Object.fromEntries — convert entries array back to object:
const doubled = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v * 2]));
console.log('doubled stats:', doubled);

// =============================================================================
// TYPESCRIPT PARALLEL NOTE
// =============================================================================
// See: 03-arrays-objects.ts for:
// - Typed arrays: T[], Array<T>
// - Readonly arrays: ReadonlyArray<T>
// - Utility types: Partial<T>, Required<T>, Pick<T,K>, Omit<T,K>, Record<K,V>
// - Interface vs type alias for objects
