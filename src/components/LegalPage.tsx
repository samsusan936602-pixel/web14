import { ReactNode } from 'react';

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>
      <div className="mt-6 rounded-lg border border-line bg-bone p-4 text-xs text-muted">
        <span className="font-semibold text-ember">Legal notice:</span> This is a
        template drafted toward Colorado standards. It must be reviewed by a
        Colorado-licensed attorney before publication.
      </div>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/80">
        {children}
      </div>
    </div>
  );
}
