import Link from 'next/link';
import { categoryNavigation } from '@/lib/data/navigation';

export function CategoryNav() {
  return (
    <nav
      aria-label="Shop by category"
      className="border-t border-white/10 bg-ink text-bone"
    >
      <div className="mx-auto flex max-w-7xl items-center overflow-x-auto px-5 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link
          href="/shop"
          className="shrink-0 border-b-2 border-ember py-3 pr-6 text-[10px] font-bold uppercase tracking-[0.15em] text-amber"
        >
          Shop all
        </Link>
        {categoryNavigation.map((item) => (
          <Link
            key={item.slug}
            href={item.href}
            className="shrink-0 border-b-2 border-transparent px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-bone/80 transition-colors hover:border-ember hover:text-white"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
