import Link from 'next/link';
import { Reveal } from '@/components/Reveal';
import { productImage } from '@/lib/data/placeholder';

export const metadata = {
  title: 'Our Story — Driftline',
};

const values = [
  { title: 'Made to last', text: 'Gear that earns its place in your kit, season after season.' },
  { title: 'Nothing extra', text: 'We make storage, organization & tools. No rods, no reels — just the systems that matter.' },
  { title: 'Colorado born', text: 'Tested on tailwaters, alpine lakes, and high plains reservoirs.' },
];

export default function AboutPage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h1 className="font-serif text-5xl">Built for the water.</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Driftline started on a cold Colorado tailwater with a simple
            frustration: the gear we trusted wasn’t worthy of the passion. So we
            set out to make the storage, organization, and tools we always
            wanted — and nothing else.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={productImage('Crafted in Colorado', '#4A5D4E')}
              alt="Crafted in Colorado"
              className="w-full rounded-2xl"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="space-y-6">
              {values.map((v) => (
                <div key={v.title}>
                  <h3 className="font-serif text-xl text-ember">{v.title}</h3>
                  <p className="mt-1 text-muted">{v.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink text-bone">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h2 className="font-serif text-3xl">Gear up for the season</h2>
          <p className="mt-3 text-bone/70">
            Explore storage, tools, bags, and electronics built for life on the
            water.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
          >
            Shop the collection
          </Link>
        </div>
      </section>
    </div>
  );
}
