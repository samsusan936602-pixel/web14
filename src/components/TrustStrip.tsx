import {
  Droplets,
  Mountain,
  PackageCheck,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { trustPoints } from '@/lib/data/brand';
import { siteConfig } from '@/lib/site-config';

type TrustIconName = (typeof trustPoints)[number]['icon'];

const trustIcons = {
  mountain: Mountain,
  shield: ShieldCheck,
  droplet: Droplets,
  package: PackageCheck,
} satisfies Record<TrustIconName, LucideIcon>;

export function TrustStrip({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const variantClasses =
    variant === 'dark' ? 'bg-ink text-ivory' : 'bg-bone text-ink';

  return (
    <section
      role="group"
      aria-label={`Why shop ${siteConfig.company.dbaName}`}
      className={`grid gap-px sm:grid-cols-2 lg:grid-cols-4 ${variantClasses}`}
    >
      {trustPoints.map((point) => {
        const Icon = trustIcons[point.icon];

        return (
          <div
            key={point.label}
            className="flex items-start gap-4 px-6 py-7 lg:px-8"
          >
            <Icon
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-ember"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-sm font-semibold">{point.label}</p>
              <p className="mt-1 text-sm leading-6 opacity-70">
                {point.detail}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
