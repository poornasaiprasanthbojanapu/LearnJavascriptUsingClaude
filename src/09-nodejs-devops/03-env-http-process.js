/**
 * Phase 3 — Lesson 3: process, environment variables & HTTP requests
 * Docs: https://nodejs.org/api/process.html | https://nodejs.org/api/globals.html
 *
 * Run: node src/09-nodejs-devops/03-env-http-process.js
 */

// =============================================================================
// THE 'process' OBJECT — your script's interface to the OS
// =============================================================================

console.log('=== 1. process ===');

// process.env — all environment variables as { KEY: 'value' }
console.log('NODE_ENV :', process.env.NODE_ENV ?? 'undefined (not set)');
console.log('HOME     :', process.env.HOME);
console.log('PATH[0]  :', process.env.PATH?.split(':')[0]);

// process.argv — command line arguments
// argv[0] = path to node, argv[1] = path to script, argv[2+] = your args
console.log('\nprocess.argv:', process.argv);
// Run: node src/09-nodejs-devops/03-env-http-process.js foo bar
// → ['/path/to/node', '/path/to/file.js', 'foo', 'bar']

const userArgs = process.argv.slice(2); // your arguments only
console.log('User args:', userArgs);

// process.exit — exit with status code
// 0 = success, non-zero = failure (CI/CD systems check this!)
// process.exit(1); // would end the script here

// process.cwd() — current working directory
console.log('CWD:', process.cwd());

// process.platform — 'darwin', 'linux', 'win32'
const isLinux = process.platform === 'linux';
const isMac = process.platform === 'darwin';
console.log('Platform:', process.platform, isLinux ? '(CI)' : isMac ? '(dev)' : '');

// process.memoryUsage() — useful in long-running scripts
const mem = process.memoryUsage();
console.log('Heap used:', Math.round(mem.heapUsed / 1024 / 1024), 'MB');

// =============================================================================
// ENVIRONMENT VARIABLES — best practices
// =============================================================================

console.log('\n=== 2. Environment Variables ===');

// Validate required env vars at startup (fail fast!):
function requireEnv(keys) {
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    console.error(`Missing required env vars: ${missing.join(', ')}`);
    // process.exit(1); // in production
  }
  return Object.fromEntries(keys.map((k) => [k, process.env[k] ?? '']));
}

// Example (won't exit since we're in a demo):
// const env = requireEnv(['DATABASE_URL', 'API_KEY', 'PORT']);

// Typed env access pattern:
const env = {
  port: Number(process.env.PORT ?? '8080'),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  debug: process.env.DEBUG === 'true',
  apiUrl: process.env.API_URL ?? 'http://localhost:3000',
};

console.log('Parsed env:', env);

// Never log secrets! Mask them:
function maskSecret(value, visibleChars = 4) {
  if (!value || value.length <= visibleChars) return '***';
  return value.slice(0, visibleChars) + '*'.repeat(value.length - visibleChars);
}

const fakeApiKey = 'sk-abc123def456ghi789';
console.log('API Key (masked):', maskSecret(fakeApiKey));

// =============================================================================
// NATIVE FETCH — HTTP requests (Node.js 18+)
// =============================================================================

console.log('\n=== 3. Native fetch (Node 18+) ===');

// Node.js 18+ includes the Fetch API natively — no axios or got needed!

async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText} — ${url}`);
    }

    return response;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error(`Timeout after ${timeoutMs}ms: ${url}`);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Public API example (no auth needed):
try {
  const response = await fetchWithTimeout('https://api.github.com/zen');
  const wisdom = await response.text();
  console.log('GitHub zen:', wisdom);
} catch (err) {
  console.log('HTTP demo (offline):', err.message);
}

// JSON API call:
async function fetchJson(url, options = {}) {
  const response = await fetchWithTimeout(url, {
    headers: { Accept: 'application/json', ...options.headers },
    ...options,
  });
  return response.json();
}

// GitHub API example:
try {
  const rateLimit = await fetchJson('https://api.github.com/rate_limit');
  console.log('GitHub API rate limit remaining:', rateLimit.rate?.remaining);
} catch (err) {
  console.log('GitHub API demo (offline):', err.message);
}

// =============================================================================
// DEMO 4: Practical SRE HTTP patterns
// =============================================================================

console.log('\n=== 4. SRE HTTP Patterns ===');

// Health check poller — common in deployment scripts:
async function waitForHealthy(url, maxWaitMs = 30000, intervalMs = 2000) {
  const start = Date.now();
  let attempt = 0;

  while (Date.now() - start < maxWaitMs) {
    attempt++;
    try {
      const response = await fetchWithTimeout(url, {}, 3000);
      if (response.ok) {
        console.log(`  ✓ Healthy after ${attempt} attempts (${Date.now() - start}ms)`);
        return true;
      }
    } catch {
      // not ready yet
    }
    console.log(`  [${attempt}] Not ready, waiting ${intervalMs}ms...`);
    await new Promise((r) => setTimeout(r, intervalMs));
  }

  throw new Error(`Service not healthy after ${maxWaitMs}ms`);
}

// Demonstrate (will time out quickly in demo — that's fine):
try {
  await waitForHealthy('http://localhost:9999/health', 2000, 500);
} catch (err) {
  console.log('  Health check demo ended:', err.message);
}

// POST with JSON body:
async function postJson(url, data, headers = {}) {
  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  });
  return response.json();
}

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Not handling fetch errors (network failures)
//   fetch() throws on network error, but NOT on HTTP error responses (4xx/5xx)!
//   Always check response.ok or response.status.
//
// PITFALL 2: process.exit() skips cleanup
//   process.exit(1) terminates immediately — async operations, streams, DB
//   connections are NOT flushed. Use process.exitCode = 1 + graceful shutdown.
//
// PITFALL 3: Committing secrets in code or env files
//   NEVER hard-code API keys. Use .env (git-ignored) + a secrets manager in prod.
//   In GitHub Actions: use repository secrets, not env vars in yml files.
//
// PITFALL 4: Not setting AbortController timeout on fetch
//   fetch() hangs indefinitely on network issues without a timeout.
//   Always set a signal: controller.signal with a timeout.
