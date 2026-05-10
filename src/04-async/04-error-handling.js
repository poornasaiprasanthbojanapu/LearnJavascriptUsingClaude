/**
 * Phase 1 — Lesson 10: Error Handling
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch
 *
 * Run: node src/04-async/04-error-handling.js
 */

// =============================================================================
// DEMO 1: try/catch/finally
// =============================================================================

console.log('=== 1. try/catch/finally ===');

function parsePort(value) {
  const port = Number(value);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new RangeError(`Invalid port: ${value}`);
  }
  return port;
}

try {
  console.log(parsePort('8080')); // 8080
  console.log(parsePort('abc')); // throws RangeError
  console.log('this never runs');
} catch (err) {
  console.error('Caught:', err.message);
  console.error('Type:', err.constructor.name); // RangeError
} finally {
  console.log('finally: always runs — perfect for cleanup');
}

// try/catch with async/await:
async function loadConfig(path) {
  try {
    const { readFile } = await import('node:fs/promises');
    const content = await readFile(path, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log('Config file not found, using defaults');
      return { host: 'localhost', port: 8080 };
    }
    throw err; // re-throw unexpected errors
  }
}

const config = await loadConfig('/nonexistent/path/config.json');
console.log('Config:', config);

// =============================================================================
// DEMO 2: Custom Error Classes
// =============================================================================

console.log('\n=== 2. Custom Error Classes ===');

// Extend the built-in Error class to create domain-specific errors:
class ConfigError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ConfigError'; // important: name for instanceof and logging
    this.field = field;
  }
}

class NetworkError extends Error {
  constructor(message, statusCode, url) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
    this.url = url;
    this.retryable = statusCode >= 500; // 5xx are retryable, 4xx are not
  }
}

class TimeoutError extends NetworkError {
  constructor(url, timeoutMs) {
    super(`Request to ${url} timed out after ${timeoutMs}ms`, 408, url);
    this.name = 'TimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

// Using custom errors:
function validateConfig(cfg) {
  if (!cfg.host) throw new ConfigError('host is required', 'host');
  if (!cfg.port) throw new ConfigError('port is required', 'port');
  if (cfg.port < 1 || cfg.port > 65535) {
    throw new ConfigError(`port ${cfg.port} is out of range`, 'port');
  }
}

try {
  validateConfig({ port: 99999 });
} catch (err) {
  if (err instanceof ConfigError) {
    console.error(`Config error on field "${err.field}": ${err.message}`);
  } else {
    throw err;
  }
}

// =============================================================================
// DEMO 3: Error handling patterns for SRE scripts
// =============================================================================

console.log('\n=== 3. SRE Error Patterns ===');

// Pattern 1: Result type (avoid exceptions for expected failures)
function divide(a, b) {
  if (b === 0) return { ok: false, error: 'Division by zero' };
  return { ok: true, value: a / b };
}

const r1 = divide(10, 2);
const r2 = divide(10, 0);
if (r1.ok) console.log('Result:', r1.value);
if (!r2.ok) console.log('Error:', r2.error);

// Pattern 2: Error wrapping — preserve context when re-throwing
class WrappedError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'WrappedError';
    this.cause = cause; // ES2022 standard 'cause' property
  }
}

async function deployService(name) {
  try {
    throw new NetworkError('Connection refused', 503, `http://${name}/deploy`);
  } catch (err) {
    // Wrap the low-level error with deployment context:
    throw new WrappedError(`Failed to deploy ${name}`, err);
  }
}

try {
  await deployService('payment-service');
} catch (err) {
  console.error('Deploy failed:', err.message);
  if (err.cause) {
    console.error('  caused by:', err.cause.message);
    if (err.cause instanceof NetworkError) {
      console.error('  retryable:', err.cause.retryable);
    }
  }
}

// Pattern 3: Process-level error handling
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION — shutting down gracefully:', err.message);
  // In production: log to monitoring, flush buffers, then exit
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
  // In production: same as above — this is a serious bug
  process.exit(1);
});

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Catching and swallowing errors
//   catch (err) {} // silently ignores the error — very dangerous
//   Always log, re-throw, or convert to a result type.
//
// PITFALL 2: typeof err.message without instanceof check
//   In strict TypeScript, caught errors are 'unknown' type.
//   Always check: if (err instanceof Error) before accessing err.message
//
// PITFALL 3: Not setting error.name in custom errors
//   Without setting this.name, instanceof checks still work but
//   error logging shows "Error: ..." instead of "ConfigError: ..."
//
// PITFALL 4: Throwing non-Error objects
//   throw 'something went wrong'; // BAD — no stack trace, no instanceof
//   throw new Error('something went wrong'); // GOOD
