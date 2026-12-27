import { ViewTransition, type ReactNode } from 'react';

/** A template is replaced on every navigation, which gives each page its enter and exit. */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>;
}
