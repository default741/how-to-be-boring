import { fileURLToPath } from 'node:url';
import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath: '/how-to-be-boring',
  poweredByHeader: false,
};

// Plugins are named as strings because Turbopack cannot receive functions.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-frontmatter', 'remark-gfm'],
    rehypePlugins: [fileURLToPath(new URL('./src/lib/mdx/rehype-code.mjs', import.meta.url))],
  },
});

export default withMDX(nextConfig);
