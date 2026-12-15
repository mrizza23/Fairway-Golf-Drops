import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Sparkles, PartyPopper, ArrowRight, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PackCategory, OpenPackResult, Purchase } from '@/lib/types';
import { useApp } from '@/context/AppContext';

type Stage = 'confirm' | 'sealed' | 'shaking' | 'burst' | 'revealed' | 'error';

export function PurchaseFlow({
  category,
  onClose,
}: {
  category: PackCategory;
  onClose: () => void;
}) {
  const { profile, refreshProfile } = useApp();
  const [stage, setStage] = useState<Stage>('confirm');
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [result, setResult] = useState<OpenPackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [particles, setParticles] = useState<number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      timers.current.forEach(clearTimeout);
    };
  }, []);

  async function buyPack() {
    setError(null);
    const { data, error } = await supabase.rpc('purchase_pack', {
      p_category_id: category.id,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setPurchase(data as Purchase);
    setStage('sealed');
    refreshProfile();
  }

  async function openPack() {
    if (!purchase) return;
    setStage('shaking');
    const { data, error } = await supabase.rpc('open_pack', {
      p_purchase_id: purchase.id,
    });
    if (error) {
      setError(error.message);
      setStage('error');
      return;
    }
    // Let the shake animation play before the burst
    timers.current.push(
      setTimeout(() => {
        setResult(data as OpenPackResult);
        setParticles(Array.from({ length: 24 }, (_, i) => i));
        setStage('burst');
        timers.current.push(
          setTimeout(() => setStage('revealed'), 700)
        );
      }, 900)
    );
  }

  const tier = result?.tier ?? 'standard';
  const isUltra = tier === 'ultra';
  const isPremium = tier === 'premium';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-fairway-950/95 p-4 backdrop-blur-md animate-fade-in">
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
        aria-label="Close"
      >
        <X className="h-5 w-5" />
      </button>

      {/* ============ CONFIRM ============ */}
      {stage === 'confirm' && (
        <div className="card w-full max-w-md animate-fade-up p-8 text-center">
          <img
            src={category.card_image ?? ''}
            alt=""
            className="mx-auto h-40 w-full rounded-2xl object-cover"
          />
          <h2 className="mt-6 font-display text-3xl font-semibold text-fairway-100">
            {category.name}
          </h2>
          <p className="mt-1 text-sm text-fairway-300">{category.tagline}</p>
          <div className="mt-6 flex items-center justify-between rounded-2xl bg-black/30 px-5 py-4">
            <span className="text-sm text-fairway-300">Your balance</span>
            <span className="font-semibold text-fairway-100">
              ${(profile?.balance ?? 0).toFixed(2)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-gold-500/10 px-5 py-4">
            <span className="text-sm text-gold-300">Pack price</span>
            <span className="font-display text-xl font-bold text-gold-300">
              ${category.price.toFixed(2)}
            </span>
          </div>
          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-left text-sm text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}{' '}
              {error.includes('Insufficient') && (
                <Link to="/dashboard" onClick={onClose} className="font-semibold underline">
                  Add funds
                </Link>
              )}
            </div>
          )}
          <button
            onClick={buyPack}
            disabled={!!profile && profile.balance < category.price}
            className="btn-gold mt-6 w-full text-base"
          >
            Purchase Pack — ${category.price.toFixed(2)}
          </button>
          <p className="mt-4 text-xs text-fairway-500">
            Prize allocated securely server-side at the moment of opening.
          </p>
        </div>
      )}

      {/* ============ SEALED / SHAKING / BURST ============ */}
      {(stage === 'sealed' || stage === 'shaking' || stage === 'burst') && (
        <div className="relative flex flex-col items-center">
          <h2
            className={`font-display text-3xl font-semibold text-fairway-100 transition-all duration-500 ${
              stage === 'sealed' ? 'animate-fade-up' : 'opacity-0'
            }`}
          >
            {category.name}
          </h2>
          <p
            className={`mt-2 text-sm uppercase tracking-widest text-gold-400 transition-all duration-300 ${
              stage === 'sealed' ? 'animate-fade-in delay-300' : 'opacity-0'
            }`}
          >
            Tap the pack to open
          </p>

          <div className="relative mt-10 flex items-center justify-center">
            {/* Glow halo */}
            <div
              className={`absolute h-64 w-64 rounded-full transition-opacity duration-700 ${
                stage === 'burst' ? 'opacity-100' : 'opacity-60'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(201,168,76,0.35) 0%, rgba(201,168,76,0.05) 60%, transparent 70%)',
                animation: stage !== 'sealed' ? 'packGlow 1.2s ease-in-out infinite' : undefined,
              }}
            />
            {/* Particles on burst */}
            {stage === 'burst' &&
              particles.map((i) => {
                const angle = (i / 24) * Math.PI * 2;
                return (
                  <div
                    key={i}
                    className="absolute h-2 w-2 rounded-full"
                    style={{
                      background: i % 3 === 0 ? '#E5CE8C' : i % 3 === 1 ? '#C9A84C' : '#F5F3EB',
                      animation: 'particleRise 0.9s ease-out forwards',
                      transform: `rotate(${angle}rad) translateY(-80px)`,
                      animationDelay: `${(i % 6) * 40}ms`,
                      boxShadow: '0 0 12px rgba(201,168,76,0.8)',
                    }}
                  />
                );
              })}
            <button
              onClick={stage === 'sealed' ? openPack : undefined}
              disabled={stage !== 'sealed'}
              className={`relative z-10 h-72 w-56 rounded-3xl border-2 overflow-hidden transition-all duration-300 ${
                stage === 'sealed'
                  ? 'border-gold-500/40 cursor-pointer hover:scale-[1.03] hover:border-gold-400'
                  : stage === 'shaking'
                  ? 'border-gold-400'
                  : 'border-gold-300'
              }`}
              style={{
                animation:
                  stage === 'shaking'
                    ? 'packShake 0.5s ease-in-out infinite'
                    : stage === 'burst'
                    ? 'packBurst 0.7s ease-out forwards'
                    : 'float 4s ease-in-out infinite',
                boxShadow: '0 0 60px rgba(201,168,76,0.25)',
              }}
            >
              <img
                src={category.card_image ?? ''}
                alt="Sealed mystery pack"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-fairway-950 via-fairway-950/40 to-fairway-950/20" />
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-gold-400 to-transparent animate-shimmer" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <Sparkles className="h-10 w-10 text-gold-300" />
                <span className="mt-3 font-display text-2xl font-bold text-white">Mystery Pack</span>
                <span className="mt-1 text-xs uppercase tracking-[0.3em] text-gold-300">
                  Level {category.level}
                </span>
              </div>
            </button>
          </div>

          {stage === 'sealed' && (
            <p className="mt-10 max-w-xs text-center text-sm text-fairway-400">
              Prize allocation is locked the moment you tap — server-verified, fair, and final.
            </p>
          )}
        </div>
      )}

      {/* ============ REVEALED ============ */}
      {stage === 'revealed' && result && (
        <div className="relative flex w-full max-w-lg flex-col items-center px-2 text-center">
          {/* Spinning rings for ultra */}
          {isUltra && (
            <>
              <div
                className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-gold-500/30"
                style={{ animation: 'ringSpin 12s linear infinite' }}
              />
              <div
                className="pointer-events-none absolute h-[520px] w-[520px] rounded-full border border-gold-500/20"
                style={{ animation: 'ringSpin 18s linear infinite reverse' }}
              />
            </>
          )}

          <div
            className="absolute h-72 w-72 rounded-full"
            style={{
              background: isUltra
                ? 'radial-gradient(circle, rgba(201,168,76,0.5) 0%, transparent 70%)'
                : isPremium
                ? 'radial-gradient(circle, rgba(56,189,248,0.35) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(92,122,101,0.3) 0%, transparent 70%)',
              animation: 'packGlow 2s ease-in-out infinite',
            }}
          />

          <span
            className={`relative z-10 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] backdrop-blur ${
              isUltra
                ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                : isPremium
                ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                : 'border-white/20 bg-white/10 text-fairway-100'
            }`}
            style={{ animation: 'revealPop 0.5s cubic-bezier(0.22,1,0.36,1) both' }}
          >
            {isUltra ? '★ Ultra Rare Pull ★' : isPremium ? 'Premium Pull' : 'Standard Pull'}
          </span>

          <div
            className="relative z-10 mt-8 overflow-hidden rounded-3xl border-2 shadow-2xl"
            style={{
              borderColor: isUltra ? 'rgba(201,168,76,0.7)' : 'rgba(255,255,255,0.15)',
              animation: 'revealPop 0.7s cubic-bezier(0.22,1,0.36,1) both',
              boxShadow: isUltra
                ? '0 0 80px rgba(201,168,76,0.4), 0 30px 60px rgba(0,0,0,0.6)'
                : '0 30px 60px rgba(0,0,0,0.6)',
            }}
          >
            <img
              src={result.image_url ?? ''}
              alt={result.name}
              className="h-64 w-full object-cover sm:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          </div>

          <div
            className="relative z-10 mt-6 animate-fade-up delay-200"
            style={{ animationDelay: '250ms' }}
          >
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-gold-400">
              {result.brand}
            </div>
            <h2 className="mt-2 font-display text-4xl font-semibold text-white">{result.name}</h2>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold-500/15 px-5 py-2">
              <span className="text-xs uppercase tracking-wider text-gold-300">Retail value</span>
              <span className="font-display text-2xl font-bold text-gold-300">
                ${result.retail_value.toFixed(2)}
              </span>
            </div>
          </div>

          <div
            className="relative z-10 mt-8 flex flex-col gap-3 animate-fade-up"
            style={{ animationDelay: '450ms' }}
          >
            <Link to="/dashboard" onClick={onClose} className="btn-gold min-w-[240px]">
              <PartyPopper className="h-4 w-4" />
              View in Collection
            </Link>
            <button onClick={onClose} className="btn-outline min-w-[240px]">
              Keep Opening <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ============ ERROR ============ */}
      {stage === 'error' && (
        <div className="card w-full max-w-md animate-fade-up p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-fairway-100">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-fairway-300">{error}</p>
          <div className="mt-6 flex gap-3">
            <button onClick={() => setStage('confirm')} className="btn-outline flex-1">
              Try again
            </button>
            <button onClick={onClose} className="btn-gold flex-1">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
