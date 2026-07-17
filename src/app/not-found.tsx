import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-[72vh] items-center bg-ink text-bone">
      <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber">Error 404</p>
        <div className="mt-5 grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <h1 className="max-w-3xl font-serif text-6xl leading-[.95] sm:text-8xl">Off the map.</h1>
            <p className="mt-6 max-w-lg text-lg leading-7 text-bone/60">That page drifted away. Let’s get you back to the water.</p>
          </div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 border border-bone/35 px-6 text-sm font-semibold uppercase tracking-wider transition-colors hover:bg-bone hover:text-ink">
            <ArrowLeft aria-hidden="true" size={17} /> Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
