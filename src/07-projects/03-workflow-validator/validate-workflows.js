/**
 * Phase 4 — Project 3: GitHub Workflow Validator
 * Reads all .yml files in .github/workflows/, validates them, reports issues.
 *
 * Run: node src/07-projects/03-workflow-validator/validate-workflows.js
 */

import { readdir, readFile } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '../../..');
const workflowsDir = join(repoRoot, '.github/workflows');

// =============================================================================
// VALIDATION RULES
// =============================================================================

const rules = [
  {
    id: 'W001',
    name: 'Use pinned action versions',
    severity: 'warn',
    check: (content) => {
      const unpinned = [];
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        const match = line.match(/uses:\s+([^@\s]+)@(main|master|latest)/);
        if (match) unpinned.push({ line: i + 1, action: match[1], ref: match[2] });
      });
      return unpinned.map((u) => ({
        line: u.line,
        message: `Action '${u.action}@${u.ref}' uses mutable ref — pin to a commit SHA`,
      }));
    },
  },
  {
    id: 'W002',
    name: 'Set explicit permissions',
    severity: 'warn',
    check: (content) => {
      if (!content.includes('permissions:')) {
        return [
          {
            line: 1,
            message: 'No explicit permissions block — add permissions: {} or specific grants',
          },
        ];
      }
      return [];
    },
  },
  {
    id: 'E001',
    name: 'No hardcoded secrets',
    severity: 'error',
    check: (content) => {
      const issues = [];
      const lines = content.split('\n');
      const secretPatterns = [
        { pattern: /password:\s*['"][^$\s]{8,}/i, msg: 'Hardcoded password' },
        { pattern: /api[_-]?key:\s*['"][^$\s]{8,}/i, msg: 'Hardcoded API key' },
        { pattern: /token:\s*['"][^$\s]{8,}/i, msg: 'Hardcoded token' },
      ];
      lines.forEach((line, i) => {
        secretPatterns.forEach(({ pattern, msg }) => {
          if (pattern.test(line) && !line.trim().startsWith('#')) {
            issues.push({ line: i + 1, message: `${msg} detected — use secrets.YOUR_SECRET` });
          }
        });
      });
      return issues;
    },
  },
  {
    id: 'W003',
    name: 'Specify Node.js version',
    severity: 'warn',
    check: (content) => {
      if (content.includes('actions/setup-node') && !content.includes('node-version')) {
        return [{ line: 0, message: "Using actions/setup-node without 'node-version' specified" }];
      }
      return [];
    },
  },
  {
    id: 'W004',
    name: 'Use npm ci instead of npm install in CI',
    severity: 'warn',
    check: (content) => {
      const issues = [];
      content.split('\n').forEach((line, i) => {
        if (/run:\s*npm install(?!\s+--)/.test(line)) {
          issues.push({
            line: i + 1,
            message: "Use 'npm ci' instead of 'npm install' in CI for reproducible builds",
          });
        }
      });
      return issues;
    },
  },
];

// =============================================================================
// VALIDATOR
// =============================================================================

async function validateWorkflow(filePath) {
  const content = await readFile(filePath, 'utf8');
  const filename = filePath.replace(repoRoot + '/', '');
  const findings = [];

  for (const rule of rules) {
    const issues = rule.check(content);
    for (const issue of issues) {
      findings.push({
        file: filename,
        rule: rule.id,
        severity: rule.severity,
        line: issue.line,
        message: issue.message,
      });
    }
  }

  return findings;
}

async function run() {
  console.log(`\nValidating workflows in ${workflowsDir}\n`);

  let allFiles;
  try {
    allFiles = (await readdir(workflowsDir)).filter(
      (f) => f.endsWith('.yml') || f.endsWith('.yaml')
    );
  } catch {
    console.log('No .github/workflows/ directory found. Creating example output...');
    allFiles = [];
  }

  if (allFiles.length === 0) {
    console.log('No workflow files found. Showing sample output:\n');
    const sample = [
      {
        file: '.github/workflows/ci.yml',
        rule: 'W001',
        severity: 'warn',
        line: 15,
        message: "Action 'actions/checkout@main' uses mutable ref — pin to a commit SHA",
      },
      {
        file: '.github/workflows/ci.yml',
        rule: 'W002',
        severity: 'warn',
        line: 1,
        message: 'No explicit permissions block — add permissions: {} or specific grants',
      },
    ];
    printReport(sample);
    return;
  }

  const allFindings = (
    await Promise.all(allFiles.map((f) => validateWorkflow(join(workflowsDir, f))))
  ).flat();

  printReport(allFindings);
}

function printReport(findings) {
  if (findings.length === 0) {
    console.log('✓ All workflow files passed validation!\n');
    return;
  }

  // Group by file:
  const byFile = findings.reduce((acc, f) => {
    acc[f.file] = acc[f.file] ?? [];
    acc[f.file].push(f);
    return acc;
  }, {});

  let errors = 0;
  let warnings = 0;

  for (const [file, issues] of Object.entries(byFile)) {
    console.log(`📄 ${file}`);
    for (const issue of issues) {
      const icon = issue.severity === 'error' ? '✗' : '⚠';
      const loc = issue.line > 0 ? `:${issue.line}` : '';
      console.log(`  ${icon} [${issue.rule}] ${issue.message} (line${loc})`);
      if (issue.severity === 'error') errors++;
      else warnings++;
    }
    console.log();
  }

  console.log(`Summary: ${errors} errors, ${warnings} warnings`);

  if (errors > 0) {
    console.error('\n✗ Validation failed');
    process.exitCode = 1;
  } else {
    console.log('\n✓ Validation passed (with warnings)');
  }
}

await run();
