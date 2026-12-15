import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Info, Lock, Sparkles, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PackCategory, Prize } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { CategoryCard } from './Home';
import { PurchaseFlow } from '@/components/PurchaseFlow';

const tierStyles: Record<string, string> = {
  ultra: 'border-gold-500/50 bg-gold-500/10 text-gold-300',
  premium: 'border-sky-400/40 bg-sky-400/10 text-sky-300',
  standard: 'border-white/15 bg-white/5 text-fairway-200',
};

export function Store() {
  const [categories, setCategories] = useState<PackCategory[]>([]);
  const [prizeCounts, setPrizeCounts] = useState<Record<string, { remaining: number; total: number; min: number; max: number }>>({});

  useEffect(() => {
    supabase
      .from('pack_categories')
      .select('*')
      .eq('active', true)
      .order('sort_order')
      .then(({ data }) => setCategories(data ?? []));
    supabase.from('prizes').select('category_id, remaining_qty, total_qty, retail_value').then(({ data }) => {
      const agg: typeof prizeCounts = {};
      for (const p of data ?? []) {
        const cur = agg[p.category_id] ?? { remaining: 0, total: 0, min: Infinity, max: 0 };
        cur.remaining += p.remaining_qty;
        cur.total += p.total_qty;
        cur.min = Math.min(cur.min, p.retail_value);
        cur.max = Math.max(cur.max, p.retail_value);
        agg[p.category_id] = cur;
      }
      setPrizeCounts(agg);
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-5xl font-semibold text-fairway-100">
          The <span className="text-gold-gradient">Store</span>
        </h1>
        <p className="mt-3 max-w-xl text-fairway-300">
          Five tiers of mystery packs. Every prize is allocated server-side with published odds —
          pick your level and open it live.
        </p>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => {
          const agg = prizeCounts[c.id];
          return (
            <div key={c.id}>
              <CategoryCard c={c} i={i} />
              {agg && (
                <div className="mt-2 flex items-center justify-between px-2 text-xs text-fairway-400">
                  <span>{agg.remaining.toLocaleString()} prizes left in pool</span>
                  <span>${agg.min.toFixed(0)}–${agg.max.toFixed(0)} value range</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { session, profile } = useApp();
  const [category, setCategory] = useState<PackCategory | null>(null);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [showOpen, setShowOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    supabase
      .from('pack_categories')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        setCategory(data);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    if (!category) return;
    supabase
      .from('prizes')
      .select('*')
      .eq('category_id', category.id)
      .order('retail_value', { ascending: false })
      .then(({ data }) => setPrizes(data ?? []));
  }, [category?.id]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-fairway-400">Loading…</div>;
  }
  if (!category) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <p className="text-fairway-300">Pack not found.</p>
        <Link to="/store" className="btn-outline mt-6">Back to store</Link>
      </div>
    );
  }

  const totalRemaining = prizes.reduce((s, p) => s + p.remaining_qty, 0);
  const totalPool = prizes.reduce((s, p) => s + p.total_qty, 0);
  const ev = prizes.reduce((s, p) => s + (p.retail_value * p.remaining_qty) / (totalRemaining || 1), 0);
  const sorted = [...prizes].sort((a, b) => b.retail_value - a.retail_value);

  return (
    <div className="pb-24">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${category.hero_image ?? ''})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-fairway-950/70 via-fairway-950/85 to-fairway-950" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <Link to="/store" className="text-sm text-fairway-300 transition hover:text-gold-400">
            ← All drops
          </Link>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold-300">
                Level {category.level}
              </span>
              <h1 className="mt-4 font-display text-5xl font-semibold text-fairway-100 sm:text-6xl">
                {category.name}
              </h1>
              <p className="mt-2 font-display text-xl text-gold-300 italic">{category.tagline}</p>
              <p className="mt-4 leading-relaxed text-fairway-200">{category.description}</p>
            </div>
            <div className="card w-full max-w-sm p-6 lg:w-auto">
              <div className="flex items-baseline justify-between">
                <span className="text-sm uppercase tracking-wider text-fairway-300">Pack price</span>
                <span className="font-display text-4xl font-bold text-gold-300">
                  ${category.price.toFixed(2)}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-fairway-200">
                  <span>Prizes in pool</span>
                  <span className="font-semibold text-fairway-100">{totalRemaining.toLocaleString()} left</span>
                </div>
                <div className="flex justify-between text-fairway-200">
                  <span>Top prize value</span>
                  <span className="font-semibold text-gold-300">
                    ${sorted[0] ? sorted[0].retail_value.toFixed(2) : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-fairway-200">
                  <span>Avg. prize value</span>
                  <span className="font-semibold text-fairway-100">${ev.toFixed(2)}</span>
                </div>
              </div>
              {session ? (
                <button onClick={() => setShowOpen(true)} className="btn-gold mt-6 w-full">
                  <Sparkles className="h-4 w-4" />
                  Buy & Open Pack
                </button>
              ) : (
                <Link to="/signup" className="btn-gold mt-6 w-full">
                  <Lock className="h-4 w-4" />
                  Sign up to open
                </Link>
              )}
              {session && profile && profile.balance < category.price && (
                <p className="mt-3 text-center text-xs text-red-300">
                  Balance too low — add funds in your dashboard.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ODDS TABLE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-center gap-3">
          <Trophy className="h-6 w-6 text-gold-400" />
          <h2 className="font-display text-3xl font-semibold text-fairway-100">
            Prize Pool & Odds
          </h2>
        </div>
        <p className="mt-2 flex items-center gap-2 text-sm text-fairway-300">
          <Info className="h-4 w-4" />
          Odds are computed live from remaining inventory and verified server-side at allocation.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((p) => {
            const odds = totalRemaining > 0 ? (p.remaining_qty / totalRemaining) * 100 : 0;
            const soldOut = p.remaining_qty === 0;
            return (
              <div
                key={p.id}
                className={`card group overflow-hidden transition ${soldOut ? 'opacity-50' : 'hover:border-gold-500/40'}`}
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={p.image_url ?? ''}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-fairway-950/90 to-transparent" />
                  <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest backdrop-blur ${tierStyles[p.tier]}`}>
                    {p.tier === 'ultra' ? 'Ultra Rare' : p.tier === 'premium' ? 'Premium' : 'Standard'}
                  </span>
                  {soldOut && (
                    <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-red-300">
                      Claimed
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">{p.brand}</div>
                      <h3 className="mt-0.5 font-semibold text-fairway-100">{p.name}</h3>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-lg font-bold text-fairway-100">
                        ${p.retail_value.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-fairway-300">
                      <span>Drop rate</span>
                      <span className="font-semibold text-fairway-100">
                        {odds < 0.01 && odds > 0 ? '<0.01' : odds.toFixed(2)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          p.tier === 'ultra'
                            ? 'bg-gradient-to-r from-gold-600 to-gold-300'
                            : p.tier === 'premium'
                            ? 'bg-sky-400'
                            : 'bg-fairway-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(2, odds))}%` }}
                      />
                    </div>
                    <div className="mt-2 text-[11px] text-fairway-400">
                      {p.remaining_qty} of {p.total_qty} remaining
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {showOpen && category && (
        <PurchaseFlow category={category} onClose={() => setShowOpen(false)} />
      )}
    </div>
  );
}
