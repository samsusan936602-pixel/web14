import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { brandImages } from '@/lib/data/brand';
import { siteConfig } from '@/lib/site-config';

const brandName = siteConfig.company.dbaName;

export const metadata = {
  title: `Our Approach | ${brandName}`,
  description: `Why ${brandName} focuses on fishing organization and field systems.`,
};

const values = [
  {
    number: '01',
    title: 'A focused assortment',
    text: 'Storage, organization, tools, waterproof gear, and compact electronics—without rods or reels.',
  },
  {
    number: '02',
    title: 'Traceable products',
    text: 'Manufacturer and model information stays visible so each product can be evaluated on its own merits.',
  },
  {
    number: '03',
    title: 'Useful detail',
    text: 'Clear images, practical specifications, and straightforward policies support a considered purchase.',
  },
] as const;

export default function AboutPage() {
  return (
    <main>
      <section className="bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10 lg:py-36">
          <Reveal>
            <p className="eyebrow text-amber">Our approach</p>
            <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
              Less searching. A more deliberate kit.
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-7 text-bone/65 sm:text-lg">
              {brandName} is a focused storefront for the systems around fishing:
              the boxes, bags, tools, waterproof layers, and small electronics
              that keep preparation organized.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-bone">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.15fr_.85fr] lg:gap-20 lg:px-10">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brandImages.about}
              alt="Angler standing in a quiet river"
              className="aspect-[4/5] w-full object-cover"
            />
          </Reveal>
          <div className="flex flex-col justify-center">
            <Reveal>
              <p className="eyebrow text-ember">What {brandName} does</p>
              <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
                A clear path through the supporting gear.
              </h2>
              <p className="mt-5 max-w-xl leading-7 text-muted">
                We organize authentic third-party products into seven practical
                categories and preserve the details needed to compare them.
                {brandName} does not claim to manufacture the products it curates.
              </p>
            </Reveal>
            <div className="mt-10 border-t border-line">
              {values.map((value) => (
                <Reveal key={value.title}>
                  <div className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-6">
                    <span className="text-xs font-semibold text-ember">
                      {value.number}
                    </span>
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
          <h2 className="max-w-xl font-serif text-4xl leading-tight">
            Find the next piece for a better-organized kit.
          </h2>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-2 border border-white/50 px-6 text-sm font-semibold uppercase tracking-wider transition-colors hover:bg-white hover:text-ember"
          >
            Shop all gear <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
