// One flat config for every app and package. ESLint finds it by walking up
// from the package directory, so `eslint .` in a package uses this file.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', 'packages/api/src/generated/**', '**/playwright-report/**', '**/test-results/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['portal/**/*.{ts,tsx}', 'console/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}', 'packages/app/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  // Each app imports only its own client (ADR D-43), and nothing from the other app.
  {
    files: ['portal/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@popdesk/api/console', '@popdesk/api/console/*', '**/console/src/**', '@popdesk/console', '@popdesk/console/*'] }],
    },
  },
  {
    files: ['console/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@popdesk/api/portal', '@popdesk/api/portal/*', '**/portal/src/**', '@popdesk/portal', '@popdesk/portal/*'] }],
    },
  },
  // Code both apps share takes what differs between them as arguments: no client, no app code.
  {
    files: ['packages/app/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}', 'packages/i18n/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@popdesk/api', '@popdesk/api/*', '**/console/src/**', '**/portal/src/**'] }],
    },
  },
  // TypeScript 6 infers a generic call's type argument from an `as` around it, so in these locked
  // tests `(await found(...)) as HTMLTextAreaElement` no longer changes the type and the rule asks
  // for `found<HTMLTextAreaElement>(...)`. Remove this once the test side writes it that way.
  {
    files: [
      'packages/ui/src/components/MarkdownEditor.behavior.test.tsx',
      'packages/ui/src/components/MarkdownEditor.imageEdges.test.tsx',
      'packages/ui/src/components/MarkdownEditor.images.test.tsx',
    ],
    rules: {
      '@typescript-eslint/no-unnecessary-type-assertion': ['error', { typesToIgnore: ['HTMLTextAreaElement'] }],
    },
  },
  // Production code does not write to the browser console. Tests and stories may.
  {
    files: ['portal/src/**/*.{ts,tsx}', 'console/src/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/__tests__/**', '**/test-setup.ts', '**/*.stories.tsx'],
    rules: {
      'no-console': 'error',
    },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
);
