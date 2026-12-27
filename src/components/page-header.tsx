import type { ReactNode } from 'react';

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="wrap pt-[clamp(28px,4vw,56px)] pb-[clamp(36px,4vw,60px)]">
      <h1 className="title">{title}</h1>
      {(lead ?? children) && (
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-14 gap-y-6">
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
      )}
    </div>
  );
}
