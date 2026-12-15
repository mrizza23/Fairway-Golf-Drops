import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Sparkles, ShieldCheck, Truck, Radio, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PackCategory, Promotion } from '@/lib/types';
import { useApp } from '@/context/AppContext';

const HERO_IMG = 'https://images.pexels.com/photos/8332582/pexels-photo-8332582.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export function Home() {
  const { session } = useApp();
  const [categories, setCategories] = useState<PackCategory[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    supabase
      .from('pack_categories')
      .select('*')
      .eq('active', true)
      .order('sort_order')
      .then(({ data }) => setCategories(data ?? []));
    supabase
      .from('promotions')
      .select('*')
      .eq('active', true)
      .then(({ data }) => setPromotions(data ?? []));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMG})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-fairway-950/60 via-fairway-950/80 to-fairway-950" />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pt-28 lg:pb-32">
          <div className="max-w-2xl">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              Premium Golf Mystery Packs
            </div>
            <h1 className="animate-fade-up delay-100 mt-6 font-display text-5xl font-semibold leading-[1.1] text-fairway-100 sm:text-6xl lg:text-7xl">
              Every pack hides a
              <span className="text-gold-gradient"> hole-in-one.</span>
            </h1>
            <p className="animate-fade-up delay-200 mt-6 max-w-lg text-lg leading-relaxed text-fairway-200">
              Open premium golf mystery packs filled with tour-grade balls, apparel, footwear,
              clubs, and once-in-a-lifetime golf experiences — from $14.99.
            </p>
            <div className="animate-fade-up delay-300 mt-10 flex flex-wrap gap-4">
              <Link to="/store" className="btn-gold text-base">
                Shop Mystery Packs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/live" className="btn-outline text-base">
                <Radio className="h-4 w-4" /> Live Events
              </Link>
            </div>
            {!session && (
              <p className="animate-fade-up delay-500 mt-6 text-sm text-fairway-300">
                New members get a <span className="font-semibold text-gold-300">$250 welcome balance</span> — no card required.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-white/5 bg-fairway-900/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Verified Allocation', desc: 'Prizes drawn server-side with published odds.' },
            { icon: Truck, title: 'Ships To Your Door', desc: 'Every physical prize ships free, tracked and insured.' },
            { icon: Sparkles, title: 'Tour-Grade Only', desc: 'Titleist, TaylorMade, FootJoy, PING — no filler.' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <div className="rounded-2xl bg-gold-500/10 p-3">
                <f.icon className="h-6 w-6 text-gold-400" />
              </div>
              <div>
                <h3 className="font-semibold text-fairway-100">{f.title}</h3>
                <p className="mt-1 text-sm text-fairway-300">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold text-fairway-100">
              The <span className="text-gold-gradient">Drops</span>
            </h2>
            <p className="mt-2 text-fairway-300">Five tiers. One swing away from a steal.</p>
          </div>
          <Link to="/store" className="hidden items-center gap-1 text-sm font-semibold text-gold-400 hover:underline sm:flex">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 3).map((c, i) => (
            <CategoryCard key={c.id} c={c} i={i} />
          ))}
        </div>
        {categories.length > 3 && (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(3).map((c, i) => (
              <CategoryCard key={c.id} c={c} i={i} />
            ))}
          </div>
        )}
      </section>

      {/* PROMOTIONS */}
      {promotions.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
          <h2 className="font-display text-3xl font-semibold text-fairway-100">Live Promotions</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {promotions.map((p) => (
              <div key={p.id} className="card p-6 transition hover:border-gold-500/40">
                {p.badge && (
                  <span className="inline-block rounded-full bg-gold-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-300">
                    {p.badge}
                  </span>
                )}
                <h3 className="mt-3 font-semibold text-fairway-100">{p.title}</h3>
                <p className="mt-1 text-sm text-fairway-300">{p.description}</p>
                {p.code && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-dashed border-gold-500/40 px-3 py-1.5 text-xs font-bold tracking-widest text-gold-300">
                    {p.code}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function CategoryCard({ c, i = 0 }: { c: PackCategory; i?: number }) {
  return (
    <Link
      to={`/store/${c.slug}`}
      className="card animate-fade-up group overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-2xl hover:shadow-gold-500/5"
      style={{ animationDelay: `${i * 80}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={c.card_image ?? ''}
          alt={c.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-fairway-950 via-fairway-950/30 to-transparent" />
        <div className="absolute left-4 top-4 rounded-full bg-fairway-950/80 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold-300 backdrop-blur">
          Level {c.level}
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold text-white">{c.name}</h3>
            <p className="text-sm text-fairway-200">{c.tagline}</p>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wider text-fairway-300">from</div>
            <div className="font-display text-2xl font-bold text-gold-300">
              ${c.price.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-sm font-medium text-fairway-200">{c.name}</span>
        <span className="flex items-center gap-1 text-sm font-semibold text-gold-400 transition-transform duration-300 group-hover:translate-x-1">
          Open one <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
