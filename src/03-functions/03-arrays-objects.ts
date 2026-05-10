/**
 * Phase 1 — Lesson 6 (TypeScript): Typed Arrays, Objects & Utility Types
 * Docs: https://www.typescriptlang.org/docs/handbook/utility-types.html
 *
 * Run: npx tsx src/03-functions/03-arrays-objects.ts
 */

// =============================================================================
// TYPED ARRAYS
// =============================================================================

const ports: number[] = [80, 443, 8080, 3000];
const services: Array<string> = ['api', 'worker', 'cron']; // alternative syntax

// Readonly arrays — prevent mutation
const KNOWN_ENVS: ReadonlyArray<string> = ['dev', 'staging', 'prod'];
// KNOWN_ENVS.push('test'); // ERROR: Property 'push' does not exist on type 'readonly string[]'
// KNOWN_ENVS[0] = 'local'; // ERROR: Index signature in type 'readonly string[]' only permits reading

console.log(ports, services, KNOWN_ENVS);

// =============================================================================
// INTERFACES — describe object shapes
// =============================================================================

interface Deployment {
  id: number;
  service: string;
  version: string;
  healthy: boolean;
  cpu: number;
  metadata?: Record<string, string>; // optional
}

const deployments: Deployment[] = [
  { id: 1, service: 'api', version: '2.1.0', healthy: true, cpu: 45 },
  { id: 2, service: 'worker', version: '1.8.3', healthy: false, cpu: 82 },
];

// Interface extension:
interface ProductionDeployment extends Deployment {
  readonly region: string; // cannot be changed after creation
  replicaCount: number;
}

// =============================================================================
// TYPE ALIASES vs INTERFACES
// =============================================================================

// type alias — can represent ANY type (unions, primitives, tuples, etc.)
type ServiceName = string;
type Port = number;
type HealthStatus = 'healthy' | 'degraded' | 'down'; // union — only interface can't do this

// interface — can only represent object shapes, but CAN be merged/extended
interface Server {
  host: string;
  port: Port;
}

// When to use which:
// - Use 'interface' for objects that may be extended (OOP, library types)
// - Use 'type' for unions, primitives, tuples, or complex combinations
// - In practice: either works for most object types, be consistent

// =============================================================================
// INDEX SIGNATURES — dynamic keys with typed values
// =============================================================================

interface MetricsMap {
  [metricName: string]: number; // any string key maps to a number
}

const metrics: MetricsMap = {
  cpu: 80,
  memory: 65,
  disk: 45,
};
// TypeScript knows values are numbers:
console.log(
  'Sum:',
  Object.values(metrics).reduce((a, b) => a + b, 0)
);

// Record<K, V> is a cleaner alternative to index signatures:
const envVars: Record<string, string> = {
  NODE_ENV: 'production',
  PORT: '8080',
};

// =============================================================================
// UTILITY TYPES — TypeScript's built-in type transformers
// =============================================================================

interface UserConfig {
  host: string;
  port: number;
  ssl: boolean;
  timeout: number;
  debug: boolean;
}

// Partial<T> — makes all fields optional (useful for update/patch operations)
type PartialConfig = Partial<UserConfig>;
const patch: PartialConfig = { port: 9090 }; // only port, everything else optional

// Required<T> — makes all fields required (opposite of Partial)
type RequiredConfig = Required<PartialConfig>; // back to fully required

// Pick<T, K> — select only some fields
type ConnectionConfig = Pick<UserConfig, 'host' | 'port' | 'ssl'>;
const conn: ConnectionConfig = { host: 'localhost', port: 443, ssl: true };

// Omit<T, K> — exclude some fields
type SafeConfig = Omit<UserConfig, 'debug'>; // remove debug field

// Record<K, V> — dictionary with typed keys and values
type RegionConfig = Record<'us-east-1' | 'eu-west-1' | 'ap-south-1', UserConfig>;

// Readonly<T> — all fields become readonly
type FrozenConfig = Readonly<UserConfig>;
const frozen: FrozenConfig = { host: 'prod', port: 443, ssl: true, timeout: 30, debug: false };
// frozen.port = 80; // ERROR: Cannot assign to 'port' because it is a read-only property

// ReturnType<T> — extract the return type of a function
function getConfig(): UserConfig {
  return { host: 'localhost', port: 8080, ssl: false, timeout: 30, debug: true };
}
type ConfigType = ReturnType<typeof getConfig>; // UserConfig

// Parameters<T> — extract parameter types as a tuple
type GetConfigParams = Parameters<typeof getConfig>; // []

console.log(conn, patch, frozen);
console.log(envVars);

// =============================================================================
// TYPED DESTRUCTURING
// =============================================================================

const { service, cpu }: { service: string; cpu: number } = deployments[0];
console.log(service, cpu);

// Destructure with renamed variables:
const { service: svcName, healthy: isOk } = deployments[1];
console.log(svcName, isOk);

// =============================================================================
// TYPED MAP / FILTER / REDUCE
// =============================================================================

// TypeScript infers the types from the array and callback:
const unhealthy: Deployment[] = deployments.filter((d) => !d.healthy);
const cpuValues: number[] = deployments.map((d) => d.cpu);
const total: number = cpuValues.reduce((sum, n) => sum + n, 0);

console.log(
  'unhealthy:',
  unhealthy.map((d) => d.service)
);
console.log('total cpu:', total);

// Generic reduce — TypeScript needs help when output type differs from array type:
const serviceMap = deployments.reduce<Record<string, Deployment>>((acc, d) => {
  acc[d.service] = d;
  return acc;
}, {});
console.log('serviceMap keys:', Object.keys(serviceMap));
