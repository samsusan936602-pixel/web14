import Link from 'next/link';
import { isValidElement, type ReactNode } from 'react';

export interface SectionIntroAction {
  label: string;
  href: string;
}

export interface SectionIntroProps {
  eyebrow: string;
  title: string;
  body: string;
  action?: ReactNode | SectionIntroAction;
  className?: string;
}

function isActionLink(
  action: ReactNode | SectionIntroAction
): action is SectionIntroAction {
  return (
    !isValidElement(action) &&
    typeof action === 'object' &&
    action !== null &&
    'label' in action &&
    'href' in action
  );
}

export function SectionIntro({
  eyebrow,
  title,
  body,
  action,
  className = '',
}: SectionIntroProps) {
  return (
    <div
      className={`grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(16rem,0.7fr)] md:items-end ${className}`}
    >
      <div>
        <p className="eyebrow text-ember">{eyebrow}</p>
        <h2 className="text-balance mt-3 max-w-3xl font-serif text-4xl font-medium leading-tight sm:text-5xl">
          {title}
        </h2>
      </div>
      <div className="md:justify-self-end">
        <p className="max-w-xl text-base leading-7 text-muted">{body}</p>
        {action ? (
          <div className="mt-5">
            {isActionLink(action) ? (
              <Link
                href={action.href}
                className="inline-flex min-h-11 items-center border-b border-ember text-sm font-semibold transition-colors hover:text-ember"
              >
                {action.label}
              </Link>
            ) : (
              action
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
