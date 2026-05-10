/**
 * Phase 1 — Lesson 3 (TypeScript): Narrowing & Type Guards
 * Docs: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
 *
 * Run: npx tsx src/02-types/03-operators.ts
 */

// =============================================================================
// TYPE NARROWING — TypeScript tracks type info through control flow
// =============================================================================

// TypeScript NARROWS types inside if blocks based on conditions.
// This is the key to working with union types safely.

type Metric = string | number | null;

function formatMetric(value: Metric): string {
  // At this point: value is string | number | null

  if (value === null) {
    return 'N/A'; // TypeScript knows: value is null here
  }
  // After the null check: TypeScript narrows to string | number

  if (typeof value === 'string') {
    return value.trim(); // TypeScript knows: value is string
  }
  // After the string check: TypeScript narrows to number

  return value.toFixed(2); // TypeScript knows: value is number
}

console.log(formatMetric(null)); // N/A
console.log(formatMetric('  99%')); // 99%
console.log(formatMetric(3.14)); // 3.14

// =============================================================================
// DISCRIMINATED UNIONS — the most powerful narrowing pattern
// =============================================================================

// A discriminated union uses a "discriminant" field (literal type) to tell
// TypeScript which variant of the union we have.

type HealthCheck =
  | { status: 'healthy'; uptime: number }
  | { status: 'degraded'; reason: string; uptime: number }
  | { status: 'down'; reason: string; since: Date };

function describeHealth(check: HealthCheck): string {
  switch (check.status) {
    // TypeScript knows exact shape in each case
    case 'healthy':
      return `✓ Healthy — uptime: ${check.uptime}s`;
    case 'degraded':
      return `⚠ Degraded (${check.reason}) — uptime: ${check.uptime}s`;
    case 'down':
      return `✗ Down since ${check.since.toISOString()} — ${check.reason}`;
  }
}

console.log(describeHealth({ status: 'healthy', uptime: 86400 }));
console.log(describeHealth({ status: 'degraded', reason: 'high latency', uptime: 3600 }));
console.log(describeHealth({ status: 'down', reason: 'OOM', since: new Date() }));

// =============================================================================
// CUSTOM TYPE GUARDS — user-defined predicates
// =============================================================================

// Return type "value is Type" tells TypeScript this narrows the type.
function isError(value: unknown): value is Error {
  return value instanceof Error;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function processApiResponse(response: unknown): void {
  if (isError(response)) {
    console.log('Error response:', response.message); // TypeScript: Error
    return;
  }
  if (Array.isArray(response)) {
    console.log('Array response, length:', response.length); // TypeScript: array
    return;
  }
  if (isRecord(response)) {
    console.log('Object response, keys:', Object.keys(response)); // TypeScript: Record
    return;
  }
  console.log('Primitive response:', response);
}

processApiResponse(new Error('timeout'));
processApiResponse([1, 2, 3]);
processApiResponse({ status: 'ok' });
processApiResponse('plain string');

// =============================================================================
// NULLISH COALESCING and OPTIONAL CHAINING — TypeScript aware
// =============================================================================

interface Config {
  server?: {
    host?: string;
    port?: number;
  };
  timeout?: number;
}

function getHost(config: Config): string {
  // Optional chaining + nullish coalescing — TypeScript infers string
  return config.server?.host ?? 'localhost';
}

function getTimeout(config: Config): number {
  // TypeScript knows timeout is number | undefined, ?? gives number
  return config.timeout ?? 30;
}

const cfg1: Config = {};
const cfg2: Config = { server: { host: 'prod.example.com', port: 443 }, timeout: 60 };

console.log(getHost(cfg1)); // localhost
console.log(getHost(cfg2)); // prod.example.com
console.log(getTimeout(cfg1)); // 30
console.log(getTimeout(cfg2)); // 60

// =============================================================================
// LOGICAL ASSIGNMENT with TypeScript
// =============================================================================

interface ServerState {
  host: string;
  status?: string;
  retries?: number;
}

const server: ServerState = { host: 'web-01' };

// ??= assigns only if null/undefined — TypeScript maintains type safety
server.status ??= 'unknown'; // undefined → assigns 'unknown'
server.retries ??= 0; // undefined → assigns 0

console.log(server); // { host: 'web-01', status: 'unknown', retries: 0 }
