/**
 * Phase 3 — Lesson 1: fs module (File System)
 * Docs: https://nodejs.org/api/fs.html
 *
 * Run: node src/09-nodejs-devops/01-fs-module.js
 *
 * The fs module is the foundation of all file-based DevOps automation:
 * reading configs, writing logs, scanning directories, watching for changes.
 */

import {
  readFile,
  writeFile,
  appendFile,
  mkdir,
  readdir,
  stat,
  rm,
  watch,
  existsSync,
} from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const tmpDir = join(__dirname, '../../.tmp-demo');

// =============================================================================
// SETUP: create temp directory for demos
// =============================================================================

await mkdir(tmpDir, { recursive: true }); // recursive: don't error if exists

// =============================================================================
// DEMO 1: Reading files (Promise-based — use fs/promises)
// =============================================================================

console.log('=== 1. Reading Files ===');

// Read entire file as string:
const pkgPath = resolve(__dirname, '../../package.json');
const pkgContent = await readFile(pkgPath, 'utf8');
const pkg = JSON.parse(pkgContent);
console.log('package.json name:', pkg.name);

// Read as Buffer (for binary files):
const buffer = await readFile(pkgPath);
console.log('Buffer size:', buffer.length, 'bytes');

// Read line by line (memory-efficient for large files):
console.log('First 3 lines of package.json:');
pkgContent
  .split('\n')
  .slice(0, 3)
  .forEach((line, i) => {
    console.log(`  ${i + 1}: ${line}`);
  });

// =============================================================================
// DEMO 2: Writing files
// =============================================================================

console.log('\n=== 2. Writing Files ===');

const configPath = join(tmpDir, 'config.json');
const logPath = join(tmpDir, 'deploy.log');

// Write (creates or overwrites):
await writeFile(configPath, JSON.stringify({ env: 'prod', version: '2.1.0' }, null, 2));
console.log('Written:', configPath);

// Append (adds to existing file):
const timestamp = new Date().toISOString();
await appendFile(logPath, `[${timestamp}] Deployment started\n`);
await appendFile(logPath, `[${timestamp}] Health check passed\n`);
await appendFile(logPath, `[${timestamp}] Deployment complete\n`);

const log = await readFile(logPath, 'utf8');
console.log('Log contents:\n' + log.trimEnd());

// =============================================================================
// DEMO 3: Directory operations
// =============================================================================

console.log('=== 3. Directory Operations ===');

// Create nested directory:
const nestedDir = join(tmpDir, 'releases/2024-01');
await mkdir(nestedDir, { recursive: true });

// Create some files:
await writeFile(join(nestedDir, 'manifest.json'), '{"build": "42"}');
await writeFile(join(nestedDir, 'notes.md'), '# Release notes');

// List directory contents:
const files = await readdir(join(tmpDir, 'releases'), { recursive: true });
console.log('Files in releases/:', files);

// Get file stats:
const fileInfo = await stat(configPath);
console.log('config.json size:', fileInfo.size, 'bytes');
console.log('Is file:', fileInfo.isFile());
console.log('Is directory:', fileInfo.isDirectory());
console.log('Modified:', fileInfo.mtime.toISOString());

// =============================================================================
// DEMO 4: Scanning directories recursively
// =============================================================================

console.log('\n=== 4. Directory Scanner ===');

async function findFiles(dir, extension) {
  const results = [];
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await findFiles(fullPath, extension);
      results.push(...nested);
    } else if (entry.name.endsWith(extension)) {
      results.push(fullPath);
    }
  }
  return results;
}

const jsFiles = await findFiles(join(__dirname, '..'), '.js');
console.log(`Found ${jsFiles.length} .js files in src/`);
jsFiles.slice(0, 3).forEach((f) => console.log(' ', f.replace(resolve(__dirname, '../..'), '.')));

// =============================================================================
// DEMO 5: Streams — efficient handling of large files
// =============================================================================

console.log('\n=== 5. Streams (for large files) ===');

// For large files, streams avoid loading everything into memory.
// SRE Use: processing 1GB log files, streaming S3 uploads/downloads.

const sourcePath = configPath;
const destPath = join(tmpDir, 'config-backup.json');

const readStream = createReadStream(sourcePath);
const writeStream = createWriteStream(destPath);

await pipeline(readStream, writeStream); // handles errors and cleanup
console.log('File copied via stream:', destPath);

// =============================================================================
// DEMO 6: Checking existence before operations
// =============================================================================

console.log('\n=== 6. Safe File Operations ===');

// existsSync — synchronous check (OK for startup scripts, not in async hot paths)
const configExists = existsSync(configPath);
console.log('Config exists:', configExists);

// Async pattern — try/catch is more reliable than existsSync in concurrent code:
async function readOrDefault(path, defaultValue) {
  try {
    const content = await readFile(path, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code === 'ENOENT') return defaultValue; // file not found
    throw err; // unexpected error — propagate
  }
}

const localConfig = await readOrDefault(join(tmpDir, 'nonexistent.json'), {
  host: 'localhost',
  port: 8080,
});
console.log('Config (with default):', localConfig);

// =============================================================================
// CLEANUP
// =============================================================================

await rm(tmpDir, { recursive: true, force: true });
console.log('\n[Cleanup] Removed temp directory');

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Using sync methods in async code
//   readFileSync blocks the event loop — no other requests are processed.
//   Only use sync methods: startup scripts, CLI tools, one-time initialization.
//
// PITFALL 2: Race conditions with existsSync then read
//   const exists = existsSync(path); // file exists
//   // Another process deletes it here
//   readFile(path) // throws ENOENT! File was deleted between check and read.
//   Use try/catch around the read instead of check-then-act.
//
// PITFALL 3: Forgetting { recursive: true } in mkdir
//   mkdir('/a/b/c') without recursive: true fails if /a/b doesn't exist.
//
// PITFALL 4: Not closing streams
//   If you write to a stream without properly closing it, the file can be
//   incomplete. Use pipeline() which handles close + error handling automatically.
