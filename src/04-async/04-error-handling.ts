/**
 * Phase 1 — Lesson 10 (TypeScript): Typed Error Handling
 * Docs: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates
 *
 * Run: npx tsx src/04-async/04-error-handling.ts
 */

// =============================================================================
// TypeScript error handling: caught errors are 'unknown'
// =============================================================================

// In TypeScript with strict: true, caught errors are typed as 'unknown'.
// You MUST narrow before accessing properties.

function riskyOperation(): number {
  throw new RangeError('Out of bounds');
}

try {
  riskyOperation();
} catch (err: unknown) {
  // err is 'unknown' — must check type before using
  if (err instanceof Error) {
    console.error('Error name:', err.name); // ✓ TypeScript knows: Error
    console.error('Error msg:', err.message); // ✓
    console.error('Stack:', err.stack?.split('\n')[0]); // ✓ optional chaining for safety
  } else {
    console.error('Unknown throw:', String(err));
  }
}

// =============================================================================
// TYPED CUSTOM ERROR CLASSES
// =============================================================================

class ConfigError extends Error {
  readonly field: string;

  constructor(message: string, field: string) {
    super(message);
    this.name = 'ConfigError';
    this.field = field;
  }
}

class NetworkError extends Error {
  readonly statusCode: number;
  readonly url: string;
  readonly retryable: boolean;

  constructor(message: string, statusCode: number, url: string) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
    this.url = url;
    this.retryable = statusCode >= 500;
  }
}

// Type guard for your custom errors:
function isNetworkError(err: unknown): err is NetworkError {
  return err instanceof NetworkError;
}

function isConfigError(err: unknown): err is ConfigError {
  return err instanceof ConfigError;
}

// Now you can use them safely:
async function deploy(service: string): Promise<void> {
  throw new NetworkError(`${service} deploy failed`, 503, `/api/deploy/${service}`);
}

try {
  await deploy('api');
} catch (err: unknown) {
  if (isNetworkError(err)) {
    console.log(`Network error (${err.statusCode}): ${err.message}`);
    console.log(`Retryable: ${err.retryable}`); // TypeScript knows: boolean
  } else if (err instanceof Error) {
    console.log('General error:', err.message);
  }
}

// =============================================================================
// RESULT TYPE PATTERN — functional error handling without exceptions
// =============================================================================

// TypeScript makes the Result pattern particularly useful:
type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function safeDivide(a: number, b: number): Result<number, string> {
  if (b === 0) return { ok: false, error: 'Division by zero' };
  return { ok: true, value: a / b };
}

const result = safeDivide(10, 2);
if (result.ok) {
  console.log('Value:', result.value); // TypeScript knows: number
} else {
  console.log('Error:', result.error); // TypeScript knows: string
}

// =============================================================================
// ASYNC ERROR HANDLING — properly typed
// =============================================================================

async function fetchData(url: string): Promise<{ data: string }> {
  throw new NetworkError('Connection refused', 503, url);
}

async function safeRun(): Promise<void> {
  try {
    const result = await fetchData('https://api.example.com');
    console.log(result.data);
  } catch (err: unknown) {
    if (isNetworkError(err)) {
      console.error(`HTTP ${err.statusCode} at ${err.url}`);
      if (err.retryable) {
        console.log('Will retry...');
      }
    } else if (err instanceof Error) {
      console.error('Unexpected:', err.message);
      throw err; // re-throw unexpected errors
    }
  }
}

await safeRun();

// =============================================================================
// NEVER for exhaustive error handling
// =============================================================================

type AppError =
  | { type: 'config'; field: string }
  | { type: 'network'; code: number }
  | { type: 'timeout'; ms: number };

function handleError(err: AppError): string {
  switch (err.type) {
    case 'config':
      return `Config error: field '${err.field}'`;
    case 'network':
      return `Network error: HTTP ${err.code}`;
    case 'timeout':
      return `Timeout after ${err.ms}ms`;
    default: {
      // TypeScript errors here if we add a new AppError variant without handling it
      const _exhaustive: never = err;
      throw new Error(`Unhandled error type: ${(_exhaustive as AppError).type}`);
    }
  }
}

console.log(handleError({ type: 'config', field: 'host' }));
console.log(handleError({ type: 'network', code: 503 }));
console.log(handleError({ type: 'timeout', ms: 5000 }));
