import Link from 'next/link';
import { site } from '@/lib/content/load';
import { assetPath } from '@/lib/site';
import { MotionToggle } from './motion';
import { SmartLink } from './smart-link';

export function Footer() {
  return (
    <footer className="foot no-print">
      <div className="wrap flex flex-wrap items-end justify-between gap-8 pt-12 pb-8">
        <p className="heading">Let’s talk.</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-accent" href={`mailto:${site.email}`}>Email me</a>
          <SmartLink className="btn" href={site.links.linkedin}>LinkedIn</SmartLink>
          <SmartLink className="btn" href={site.links.github}>GitHub</SmartLink>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center gap-x-8 pb-8 text-sm">
        <p className="mr-auto py-2">{site.name}</p>
        <MotionToggle />
        <a className="inline-flex min-h-11 items-center" href={assetPath('/blog/rss.xml')}>RSS feed</a>
        <Link className="inline-flex min-h-11 items-center" href="/projects">Projects</Link>
        <Link className="inline-flex min-h-11 items-center" href="/resume">Résumé</Link>
      </div>
    </footer>
  );
}
