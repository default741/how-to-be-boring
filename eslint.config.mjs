import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  { ignores: ['out/**', '.next/**', 'docs/**', 'reports/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts'] },
  ...next,
  ...typescript,
  {
    rules: {
      // Images are prepared ahead of time. next/image adds an inline style that the site's CSP blocks.
      '@next/next/no-img-element': 'off',
      // Inline styles are blocked by the CSP. Use a class.
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
    },
  },
];
export default config;
