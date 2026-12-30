import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { noStyleOverrides } from './lint.mjs';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ['app/**/*.tsx', 'components/**/*.tsx'],
    plugins: { ui: { rules: { 'no-style-overrides': noStyleOverrides } } },
    rules: { 'ui/no-style-overrides': 'error' },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/maplibre/**', 'test-results/**', 'playwright-report/**']),
]);
