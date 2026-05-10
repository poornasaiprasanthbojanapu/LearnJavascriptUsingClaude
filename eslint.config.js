import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  js.configs.recommended,
  tseslint.configs.recommended,

  // ── Node.js globals for all files ──────────────────────────────────────────
  {
    languageOptions: {
      globals: {
        ...globals.node, // process, Buffer, __dirname, __filename, module, require, exports
        ...globals.es2022, // Promise, Map, Set, WeakMap, Symbol, etc.
        fetch: 'readonly', // Node 18+ native fetch
        AbortController: 'readonly',
        clearTimeout: 'readonly',
        setTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        console: 'readonly',
        process: 'readonly',
        Event: 'readonly',
      },
    },
  },

  // ── CJS files: add CommonJS-specific globals ────────────────────────────────
  {
    files: ['**/*.cjs'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.commonjs,
      },
    },
  },

  // ── Lesson and exercise files: relax rules for teaching/demo code ───────────
  // These files intentionally demonstrate pitfalls and use patterns that would
  // be errors in production code (unused vars for illustration, == for comparison
  // demos, constant conditions for scoping examples, etc.)
  {
    files: ['src/**/*.{js,ts}', 'exercises/**/*.{js,ts}'],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-constant-condition': 'off', // used in scoping/hoisting examples
      'no-constant-binary-expression': 'off', // used in == vs === coercion demos
      'no-prototype-builtins': 'off', // used in prototype chain lesson
      'no-redeclare': 'off', // var re-declaration shown in lesson 1
      'use-isnan': 'off', // NaN === NaN demo in primitives lesson
      'no-undef': 'off', // TS handles this for .ts; globals config for .js
      'no-case-declarations': 'off', // used in switch/exhaustive check demos
      'no-unused-private-class-members': 'off', // exercise stub pattern
      '@typescript-eslint/no-explicit-any': 'warn', // warn in lessons (still teaches avoidance)
      'prefer-const': 'off', // lesson files intentionally use let to teach widening vs const narrowing
    },
  },

  {
    ignores: ['node_modules/', 'dist/', 'coverage/'],
  }
);
