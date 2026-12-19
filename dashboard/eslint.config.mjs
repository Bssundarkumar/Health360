import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
export default defineConfig([...nextVitals, ...nextTypescript, { files: ['app/private/page.tsx', 'components/redesign/dashboard.tsx'], rules: { 'react-hooks/set-state-in-effect': 'off' } }, globalIgnores(['.next/**', 'out/**', 'next-env.d.ts'])]);
