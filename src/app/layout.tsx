import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { RevealOnScroll } from '@/components/motion';
import { site } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';
import './globals.css';

const archivo = localFont({
  src: '../fonts/archivo-latin.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  adjustFontFallback: 'Arial',
});

export const metadata: Metadata = { metadataBase: new URL(site.siteUrl), ...pageMetadata(null, site.description, '/') };

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f5f6' },
    { media: '(prefers-color-scheme: dark)', color: '#1d262c' },
  ],
};

// Runs before the first paint so a saved colour mode does not flash. The build adds its hash to the CSP.
const restore = `(function(d){d.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;if(localStorage.getItem('motion')==='off')d.dataset.motion='off'}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={archivo.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: restore }} />
      </head>
      <body>
        <a className="skip no-print" href="#main">Skip to content</a>
        <Header name={site.name} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <RevealOnScroll />
      </body>
    </html>
  );
}
