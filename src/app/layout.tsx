import './globals.css';
import type { Metadata } from 'next';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `${siteConfig.company.dbaName} | Fishing Storage, Tools & Waterproof Gear`,
  description:
    'Shop fishing storage, hook and lure boxes, tools, tackle bags, waterproof gear, and compact electronics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-ivory font-sans text-ink antialiased">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg bg-ink px-4 py-3 font-semibold text-ivory transition-transform focus-visible:translate-y-0"
        >
          Skip to main content
        </a>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <Nav />
        <main id="main-content">{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
