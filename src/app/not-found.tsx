import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="wrap pt-[clamp(28px,4vw,56px)] pb-[var(--section)]">
      <h1 className="display">This page collapsed to nothing.</h1>
      <p className="lead mt-8">The address may be old or mistyped. These pages do exist.</p>
      <nav className="mt-8 flex flex-wrap gap-3" aria-label="Main pages">
        <Link className="btn btn-accent" href="/">Home</Link>
        <Link className="btn" href="/projects">Projects</Link>
        <Link className="btn" href="/resume">About</Link>
        <Link className="btn" href="/blog">Blog</Link>
      </nav>
    </section>
  );
}
