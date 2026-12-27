import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';
import { SmartLink } from '@/components/smart-link';

export function useMDXComponents(): MDXComponents {
  return {
    a: ({ href = '', ...rest }: ComponentProps<'a'>) => <SmartLink href={href} {...rest} />,
  };
}
