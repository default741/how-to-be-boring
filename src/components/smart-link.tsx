import Link from 'next/link';
import type { ComponentProps } from 'react';

/** Use the router for pages on this site and a plain, referrer-free link for everything else. */
export function SmartLink({ href, ...rest }: ComponentProps<'a'> & { href: string }) {
  if (href.startsWith('/')) return <Link href={href} {...rest} />;
  const external = /^https?:/.test(href);
  return <a href={href} rel={external ? 'noopener noreferrer' : undefined} {...rest} />;
}
