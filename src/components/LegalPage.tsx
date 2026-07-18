import { ReactNode } from 'react';

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber">Customer policies</p>
          <h1 className="mt-4 max-w-4xl font-serif text-5xl sm:text-7xl">{title}</h1>
          <p className="mt-5 text-sm text-bone/55">Last updated: {updated}</p>
        </div>
      </header>
      <div className="mx-auto max-w-[68ch] px-5 py-12 sm:px-8 sm:py-16">
        <div className="legal-content space-y-7 text-[15px] leading-7 text-ink/75">{children}</div>
      </div>
    </main>
  );
}
