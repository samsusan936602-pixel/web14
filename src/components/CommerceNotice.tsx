import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export function CommerceNotice() {
  return (
    <div className="bg-ember px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.13em] text-white sm:text-xs">
      <Link
        href="/shipping"
        className="transition-opacity hover:opacity-80 focus-visible:outline-white"
      >
        Free U.S. shipping on orders ${siteConfig.freeShippingThresholdUsd}+
        <span aria-hidden="true" className="mx-2 text-white/55">
          /
        </span>
        7-day return requests
      </Link>
    </div>
  );
}
