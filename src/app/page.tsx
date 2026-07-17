'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { api } from '@/lib/api/client';
import { categories } from '@/lib/data/products';
import { Product } from '@/lib/api/types';
import { ProductCard } from '@/components/ProductCard';
import { Reveal } from '@/components/Reveal';
import { productImage } from '@/lib/data/placeholder';

const testimonials = [
  { name: 'Jordan M.', text: 'The Line Wraps Pro ended 20 years of bird’s nests. Beautifully made.' },
  { name: 'Sasha K.', text: 'Tackle Tote swallows my whole kit and still looks sharp at the lodge.' },
  { name: 'Eli R.', text: 'Finally gear that matches how serious I take the water.' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const heroImg = productImage('Life on the Water', '#1A1D1A');

  useEffect(() => {
    api
      .getProducts({ sort: 'rating' })
      .then((list) => {
        setFeatured(list.slice(0, 6));
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-bone">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-serif text-5xl leading-tight md:text-6xl">
              Gear for the <span className="text-ember">Serious Angler</span>
            </h1>
            <p className="mt-5 max-w-md text-muted">
              Premium storage, organization & tools built for life on the water.
              Designed in Colorado, made to last a lifetime of seasons.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
              >
                Shop Collection
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-ink px-6 py-3 transition-colors hover:bg-ink hover:text-bone"
              >
                Our Story
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImg}
              alt="Life on the water"
              className="w-full rounded-2xl shadow-lg"
            />
            <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-ember/30 blur-xl" />
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="font-serif text-3xl">Shop by category</h2>
          <p className="mt-2 text-muted">Seven systems for a tighter kit.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.05}>
              <Link
                href={`/shop?cat=${c.slug}`}
                className="group relative block overflow-hidden rounded-xl border border-line"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={productImage(c.name, i % 2 ? '#4A5D4E' : '#1A1D1A')}
                  alt={c.name}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/80 to-transparent p-4">
                  <div className="font-serif text-lg text-bone">{c.name}</div>
                  <div className="text-xs text-bone/70">{c.tagline}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="font-serif text-3xl">Featured gear</h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-xl border border-line bg-white"
                />
              ))
            : featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Story band */}
      <section className="bg-ink text-bone">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <Reveal>
            <h2 className="font-serif text-4xl">Built for the water.</h2>
            <p className="mt-4 max-w-md text-bone/70">
              Driftline started on a cold Colorado tailwater with a simple
              frustration: gear that wasn’t worthy of the passion. We make the
              storage, organization, and tools we always wanted — and nothing
              else.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-block rounded-full border border-bone px-6 py-3 transition-colors hover:bg-bone hover:text-ink"
            >
              Read our story
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={productImage('Crafted in Colorado', '#4A5D4E')}
              alt="Crafted in Colorado"
              className="w-full rounded-2xl"
            />
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="font-serif text-3xl">From the water</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.05}>
              <div className="h-full rounded-xl border border-line bg-white p-6">
                <div className="text-ember">“</div>
                <p className="text-sm text-ink/80">{t.text}</p>
                <div className="mt-4 text-sm font-semibold">— {t.name}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <Reveal>
          <div className="rounded-2xl border border-line bg-bone p-8 text-center">
            <h2 className="font-serif text-3xl">Join the drift</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">
              Early drops, field notes, and 10% off your first order.
            </p>
            <form
              className="mx-auto mt-5 flex max-w-md gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="you@email.com"
                className="flex-1 rounded-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
              />
              <button className="rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber">
                Subscribe
              </button>
            </form>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
