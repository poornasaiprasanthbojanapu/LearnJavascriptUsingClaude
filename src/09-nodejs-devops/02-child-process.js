/**
 * Phase 3 — Lesson 2: child_process — Running Shell Commands
 * Docs: https://nodejs.org/api/child_process.html
 *
 * Run: node src/09-nodejs-devops/02-child-process.js
 *
 * The child_process module lets you run shell commands from Node.js.
 * This is the core of CI/CD automation scripts.
 *
 * SRE Analogy: Node.js is the orchestrator; child_process is how it
 * delegates to shell tools (git, kubectl, docker, terraform, etc.)
 */

import { exec, execSync, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// =============================================================================
// DEMO 1: exec — run command, capture output as string
// =============================================================================

console.log('=== 1. exec (Promise version) ===');

// execAsync wraps exec in a Promise (use this for async/await)
const { stdout: gitVersion } = await execAsync('git --version');
console.log('Git:', gitVersion.trim());

const { stdout: nodeVersion } = await execAsync('node --version');
console.log('Node:', nodeVersion.trim());

// Get git info — common in CI/CD scripts
const { stdout: branch } = await execAsync('git branch --show-current');
const { stdout: lastCommit } = await execAsync('git log --oneline -1');
console.log('Branch:', branch.trim());
console.log('Last commit:', lastCommit.trim());

// =============================================================================
// DEMO 2: Error handling with exec
// =============================================================================

console.log('\n=== 2. Error Handling ===');

async function runCommand(cmd) {
  try {
    const { stdout, stderr } = await execAsync(cmd);
    if (stderr) console.warn('stderr:', stderr.trim());
    return { success: true, output: stdout.trim() };
  } catch (err) {
    return {
      success: false,
      output: err.stdout?.trim() || '',
      error: err.stderr?.trim() || err.message,
      exitCode: err.code,
    };
  }
}

const okResult = await runCommand('echo "hello from shell"');
console.log('Success:', okResult);

const failResult = await runCommand('exit 1');
console.log('Failure:', failResult);

const notFound = await runCommand('nonexistent-command-xyz 2>/dev/null || true');
console.log('Not found handled:', notFound);

// =============================================================================
// DEMO 3: execSync — synchronous execution (for scripts, not servers)
// =============================================================================

console.log('\n=== 3. execSync ===');

// execSync BLOCKS until the command completes.
// Use in: startup scripts, CLI tools, one-time operations.
// NEVER use in: HTTP servers, async hot paths, event handlers.

const osRelease = execSync('uname -sr', { encoding: 'utf8' }).trim();
console.log('OS:', osRelease);

// Useful for simple checks:
function commandExists(cmd) {
  try {
    execSync(`which ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

['git', 'docker', 'kubectl', 'terraform'].forEach((cmd) => {
  console.log(`  ${cmd}: ${commandExists(cmd) ? '✓ available' : '✗ not found'}`);
});

// =============================================================================
// DEMO 4: spawn — streaming output (best for long-running commands)
// =============================================================================

console.log('\n=== 4. spawn (streaming) ===');

// spawn is best for:
// - Commands that produce a lot of output (don't buffer all of it)
// - Long-running processes you want to monitor
// - Piping stdin/stdout

function spawnCommand(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: ['inherit', 'pipe', 'pipe'], // stdin=pass-through, stdout/stderr=capture
      ...options,
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      process.stdout.write(chunk); // stream output in real-time
      stdout += chunk;
    });

    child.stderr.on('data', (chunk) => {
      process.stderr.write(chunk);
      stderr += chunk;
    });

    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr, code });
      else reject(Object.assign(new Error(`Exit code ${code}`), { stdout, stderr, code }));
    });

    child.on('error', reject);
  });
}

try {
  const result = await spawnCommand('ls', ['-la', '--color=never', '.']);
  console.log(`\nCommand completed with exit code: ${result.code}`);
} catch (err) {
  console.error('Command failed:', err.message);
}

// =============================================================================
// DEMO 5: Practical CI/CD functions
// =============================================================================

console.log('\n=== 5. CI/CD Utility Functions ===');

// Get environment info (common in CI scripts):
async function getCIInfo() {
  const [nodeVer, npmVer, gitBranch] = await Promise.all([
    execAsync('node --version').then((r) => r.stdout.trim()),
    execAsync('npm --version').then((r) => r.stdout.trim()),
    execAsync('git branch --show-current').then((r) => r.stdout.trim()),
  ]);

  return {
    node: nodeVer,
    npm: npmVer,
    branch: gitBranch,
    ci: process.env.CI === 'true',
    sha: process.env.GITHUB_SHA ?? 'local',
  };
}

const info = await getCIInfo();
console.log('CI Info:', info);

// Run npm script and stream output:
async function runNpmScript(scriptName) {
  console.log(`\nRunning npm run ${scriptName}...`);
  try {
    await spawnCommand('npm', ['run', scriptName, '--if-present']);
    console.log(`✓ ${scriptName} passed`);
    return true;
  } catch (err) {
    console.error(`✗ ${scriptName} failed (exit ${err.code})`);
    return false;
  }
}

// Demonstrate running typecheck:
const ok = await runNpmScript('typecheck');
console.log('Typecheck result:', ok ? 'PASS' : 'FAIL');

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Shell injection — NEVER interpolate user input into commands
//   BAD:  exec(`git checkout ${userBranch}`); // injection: "main; rm -rf /"
//   GOOD: execFile('git', ['checkout', userBranch]); // args are not shell-expanded
//   GOOD: Use spawn/execFile with args array for any untrusted input.
//
// PITFALL 2: exec has a default buffer limit (1MB stdout)
//   exec('find / -name "*.js"') can exceed the buffer.
//   Use spawn for commands that produce large output.
//
// PITFALL 3: Not handling stderr
//   Some tools (git, npm) write to stderr even on success (git clone progress).
//   Check exit code, not just stderr presence.
//
// PITFALL 4: execSync in an async context
//   await execSync(...) — execSync is NOT async, await does nothing.
//   The function BLOCKS synchronously. Use execAsync (promisified exec).
