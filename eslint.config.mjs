import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import pluginImport from 'eslint-plugin-import';

const eslintConfig = defineConfig([
  // ── Base: Next.js recommended ───────────────────────────────────────────
  ...nextVitals,
  ...nextTs,

  // ── Import ordering ─────────────────────────────────────────────────────
  {
    plugins: { import: pluginImport },
    rules: {
      'import/order': [
        'warn',
        {
          groups: [
            'builtin',    // node:path, node:fs
            'external',   // react, next, third-party
            'internal',   // @/* aliases
            ['parent', 'sibling', 'index'], // relative imports
            'type',       // import type
          ],
          pathGroups: [
            { pattern: 'react',           group: 'external', position: 'before' },
            { pattern: 'next/**',         group: 'external', position: 'before' },
            { pattern: '@/design-system/**', group: 'internal', position: 'before' },
            { pattern: '@/lib/**',        group: 'internal', position: 'before' },
            { pattern: '@/types/**',      group: 'internal', position: 'before' },
            { pattern: '@/hooks/**',      group: 'internal' },
            { pattern: '@/utils/**',      group: 'internal' },
            { pattern: '@/components/**', group: 'internal' },
            { pattern: '@/features/**',   group: 'internal' },
          ],
          pathGroupsExcludedImportTypes: ['type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-duplicates': 'error',
    },
  },

  // ── TypeScript + Code quality ────────────────────────────────────────────
  {
    rules: {
      // Errors
      'no-unused-vars':                'off',         // use TS version instead
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-console':                    ['warn', { allow: ['warn', 'error'] }],

      // Warnings
      '@typescript-eslint/no-explicit-any':   'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // Architecture enforcement: inward-only dependency rule
      // Features must not cross-import each other; enforced via restricted paths
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            // Shared must not import from features
            {
              group: ['@/features/*'],
              importNames: [],
              message: 'shared/ must not import from features/. Extract to shared/ instead.',
            },
          ],
        },
      ],
    },
  },

  // ── Global ignores ───────────────────────────────────────────────────────
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'node_modules/**',
    'public/**',
  ]),
]);

export default eslintConfig;
