import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { brandImages } from '@/lib/data/brand';

export const metadata = { title: 'Our Story — Driftline' };

const values = [
  { number: '01', title: 'Made to last', text: 'Gear that earns its place in your kit, season after season.' },
  { number: '02', title: 'Nothing extra', text: 'Storage, organization, and tools. No rods, no reels—only the systems that matter.' },
  { number: '03', title: 'Colorado born', text: 'Tested on tailwaters, alpine lakes, and high plains reservoirs.' },
];

export default function AboutPage() {
  return (
    <main>
      <section className="bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10 lg:py-36">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber">Our story · Colorado</p>
            <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
              Built for the water.
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-7 text-bone/65 sm:text-lg">
              Driftline began on a cold Colorado tailwater with a simple conviction:
              the systems around great fishing should be as considered as the pursuit itself.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-bone">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.15fr_.85fr] lg:gap-20 lg:px-10">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brandImages.about} alt="An angler standing in a quiet Colorado river" className="aspect-[4/5] w-full object-cover" />
          </Reveal>
          <div className="flex flex-col justify-center">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ember">A more deliberate kit</p>
              <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Less clutter. More time in the current.</h2>
              <p className="mt-5 max-w-xl leading-7 text-muted">
                We make the storage, organization, and field tools we always wanted:
                quiet in use, honest in material, and ready to become part of the ritual.
              </p>
            </Reveal>
            <div className="mt-10 border-t border-line">
              {values.map((value) => (
                <Reveal key={value.title}>
                  <div className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-6">
                    <span className="text-xs font-semibold text-ember">{value.number}</span>
                    <div>
                      <h3 className="font-serif text-2xl">{value.title}</h3>
                      <p className="mt-2 leading-6 text-muted">{value.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ember text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center lg:px-10">
          <h2 className="max-w-xl font-serif text-4xl leading-tight">Gear up for the next stretch of water.</h2>
          <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 border border-white/50 px-6 text-sm font-semibold uppercase tracking-wider transition-colors hover:bg-white hover:text-ember">
            Shop the collection <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
