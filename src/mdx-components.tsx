import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, ReactNode } from 'react';
import { SmartLink } from '@/components/smart-link';
import { assetPath } from '@/lib/site';

/** An image from public/ with a caption. The size keeps the page from jumping while it loads. */
function Figure({ src, alt, width, height, children }: { src: string; alt: string; width: number; height: number; children?: ReactNode }) {
  return (
    <figure>
      <img src={assetPath(src)} alt={alt} width={width} height={height} loading="lazy" />
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}

export function useMDXComponents(): MDXComponents {
  return {
    a: ({ href = '', ...rest }: ComponentProps<'a'>) => <SmartLink href={href} {...rest} />,
    Figure,
  };
}
