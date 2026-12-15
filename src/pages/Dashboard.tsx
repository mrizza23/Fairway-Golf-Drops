import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet, Plus, Package, Trophy, TrendingUp, Truck, ChevronRight, Upload, X, Sparkles,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';
import { WonPrize, Purchase, Transaction, PackCategory, ShipmentStatus } from '@/lib/types';

const shipmentLabel: Record<ShipmentStatus, string> = {
  pending: 'Ready to redeem',
  processing: 'Preparing shipment',
  shipped: 'Shipped',
  delivered: 'Delivered',
};

const shipmentColor: Record<ShipmentStatus, string> = {
  pending: 'bg-gold-500/15 text-gold-300',
  processing: 'bg-sky-400/15 text-sky-300',
  shipped: 'bg-violet-400/15 text-violet-300',
  delivered: 'bg-emerald-400/15 text-emerald-300',
};

export function Dashboard() {
  const { session, profile, refreshProfile } = useApp();
  const [tab, setTab] = useState<'overview' | 'packs' | 'collection' | 'orders' | 'settings'>('overview');
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [prizes, setPrizes] = useState<WonPrize[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Record<string, PackCategory>>({});
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!session?.user) return;
    const [p, w, t, c] = await Promise.all([
      supabase.from('purchases').select('*, pack_categories(*)').order('created_at', { ascending: false }),
      supabase.from('won_prizes').select('*').order('created_at', { ascending: false }),
      supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('pack_categories').select('*'),
    ]);
    setPurchases((p.data ?? []) as Purchase[]);
    setPrizes((w.data ?? []) as WonPrize[]);
    setTransactions((t.data ?? []) as Transaction[]);
    const map: Record<string, PackCategory> = {};
    for (const cat of (c.data ?? []) as PackCategory[]) map[cat.id] = cat;
    setCategories(map);
    setLoaded(true);
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user && !loaded) load();
  }, [session, loaded, load]);

  if (!session) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold text-fairway-100">Members only</h1>
        <p className="mt-3 text-fairway-300">Sign in to view your dashboard, collection, and orders.</p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/login" className="btn-gold">Sign in</Link>
          <Link to="/signup" className="btn-outline">Create account</Link>
        </div>
      </div>
    );
  }

  const unopened = purchases.filter((p) => p.status === 'unopened');
  const collectionValue = prizes.reduce((s, p) => s + p.retail_value, 0);
  const recentWins = prizes.slice(0, 4);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'packs', label: 'My Packs' },
    { id: 'collection', label: 'Collection' },
    { id: 'orders', label: 'Shipments' },
    { id: 'settings', label: 'Settings' },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-fairway-100">
            {profile?.username ? `Welcome, ${profile.username}` : 'Dashboard'}
          </h1>
          <p className="mt-1 text-fairway-300">Your collection, packs, and shipments at a glance.</p>
        </div>
        {unopened.length > 0 && (
          <button onClick={() => setTab('packs')} className="btn-gold self-start">
            <Sparkles className="h-4 w-4" />
            {unopened.length} pack{unopened.length > 1 ? 's' : ''} ready to open
          </button>
        )}
      </div>

      {/* STAT CARDS */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Balance" value={`$${profile?.balance.toFixed(2) ?? '—'}`} gold />
        <StatCard icon={Package} label="Packs opened" value={String(purchases.filter(p => p.status === 'opened').length)} />
        <StatCard icon={Trophy} label="Prizes won" value={String(prizes.length)} />
        <StatCard icon={TrendingUp} label="Collection value" value={`$${collectionValue.toFixed(0)}`} />
      </div>

      {/* TABS */}
      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-white/10 pb-px">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap px-5 py-3 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'border-b-2 border-gold-400 text-gold-300'
                : 'text-fairway-300 hover:text-fairway-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'overview' && (
          <OverviewTab
            prizes={prizes}
            recentWins={recentWins}
            transactions={transactions}
            onAddFunds={async () => { await refreshProfile(); load(); }}
          />
        )}
        {tab === 'packs' && (
          <PacksTab purchases={purchases} categories={categories} onOpened={load} />
        )}
        {tab === 'collection' && <CollectionTab prizes={prizes} />}
        {tab === 'orders' && <OrdersTab prizes={prizes} onChanged={load} />}
        {tab === 'settings' && <SettingsTab onChanged={refreshProfile} />}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, gold }: { icon: typeof Wallet; label: string; value: string; gold?: boolean }) {
  return (
    <div className={`card p-5 ${gold ? 'border-gold-500/30 bg-gold-500/5' : ''}`}>
      <Icon className={`h-5 w-5 ${gold ? 'text-gold-400' : 'text-fairway-300'}`} />
      <div className="mt-3 text-2xl font-bold text-fairway-100">{value}</div>
      <div className="text-xs uppercase tracking-wider text-fairway-400">{label}</div>
    </div>
  );
}

/* ---------------- OVERVIEW ---------------- */
function OverviewTab({
  prizes, recentWins, transactions, onAddFunds,
}: {
  prizes: WonPrize[];
  recentWins: WonPrize[];
  transactions: Transaction[];
  onAddFunds: () => Promise<void>;
}) {
  const [amount, setAmount] = useState(100);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addFunds() {
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.rpc('add_funds', { p_amount: amount });
    setBusy(false);
    if (error) setError(error.message);
    else onAddFunds();
  }

  const best = prizes.reduce((b, p) => (p.retail_value > (b?.retail_value ?? 0) ? p : b), null as WonPrize | null);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Recent wins */}
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-fairway-100">Recent wins</h2>
          {recentWins.length === 0 ? (
            <EmptyHint text="No wins yet — your first pack is one click away." cta="Open a pack" to="/store" />
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentWins.map((w) => (
                <div key={w.id} className="flex items-center gap-3 rounded-2xl bg-black/30 p-3">
                  <img src={w.image_url ?? ''} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-fairway-100">{w.name}</div>
                    <div className="text-xs text-gold-400">{w.brand}</div>
                  </div>
                  <div className="text-sm font-bold text-gold-300">${w.retail_value.toFixed(0)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wallet */}
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-fairway-100">Add funds</h2>
          <p className="mt-1 text-sm text-fairway-300">Demo wallet — no real payment processed.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[50, 100, 250, 500].map((a) => (
              <button
                key={a}
                onClick={() => setAmount(a)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  amount === a
                    ? 'bg-gold-500 text-fairway-950'
                    : 'border border-white/15 text-fairway-200 hover:bg-white/5'
                }`}
              >
                ${a}
              </button>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
          <button onClick={addFunds} disabled={busy} className="btn-gold mt-4 w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Deposit ${amount}
          </button>

          {transactions.length > 0 && (
            <div className="mt-6 border-t border-white/10 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-fairway-400">Recent activity</h3>
              <div className="mt-3 space-y-2">
                {transactions.slice(0, 6).map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-sm">
                    <span className="text-fairway-300">{t.description}</span>
                    <span className={t.amount >= 0 ? 'font-semibold text-emerald-300' : 'font-semibold text-fairway-200'}>
                      {t.amount >= 0 ? '+' : ''}${t.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Best pull */}
        {best && (
          <div className="card overflow-hidden">
            <div className="relative aspect-video">
              <img src={best.image_url ?? ''} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-fairway-950 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <div className="text-xs font-bold uppercase tracking-widest text-gold-400">Best pull</div>
                <div className="font-display text-xl font-semibold text-white">{best.name}</div>
                <div className="text-sm text-gold-300">${best.retail_value.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}
        {/* Promo hint */}
        <div className="card border-gold-500/25 bg-gradient-to-b from-gold-500/10 to-transparent p-6">
          <Sparkles className="h-6 w-6 text-gold-400" />
          <h3 className="mt-3 font-semibold text-fairway-100">Welcome bonus</h3>
          <p className="mt-1 text-sm text-fairway-300">
            New members get a free Golf Ball Drop with their first deposit. Use code WELCOME.
          </p>
          <Link to="/store" className="btn-outline mt-4 w-full">Browse packs</Link>
        </div>
      </div>
    </div>
  );
}

/* ---------------- PACKS ---------------- */
function PacksTab({
  purchases, categories, onOpened,
}: {
  purchases: Purchase[];
  categories: Record<string, PackCategory>;
  onOpened: () => void;
}) {
  const [opening, setOpening] = useState<Purchase | null>(null);
  const unopened = purchases.filter((p) => p.status === 'unopened');
  const opened = purchases.filter((p) => p.status === 'opened');

  return (
    <div>
      {unopened.length > 0 && (
        <>
          <h2 className="font-display text-2xl font-semibold text-fairway-100">Ready to open</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {unopened.map((p) => {
              const cat = categories[p.category_id];
              return (
                <div key={p.id} className="card overflow-hidden">
                  <div className="relative aspect-[4/3]">
                    <img src={cat?.card_image ?? ''} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-fairway-950 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="h-8 w-8 text-gold-300" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="font-semibold text-fairway-100">{cat?.name ?? 'Mystery Pack'}</div>
                    <button onClick={() => setOpening(p)} className="btn-gold mt-3 w-full !py-2.5 text-xs">
                      Open Pack
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <h2 className="mt-10 font-display text-2xl font-semibold text-fairway-100">Opening history</h2>
      {opened.length === 0 ? (
        <EmptyHint text="You haven't opened any packs yet." cta="Buy your first pack" to="/store" />
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase tracking-wider text-fairway-400">
              <tr>
                <th className="px-4 py-3">Pack</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Opened</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {opened.map((p) => (
                <tr key={p.id} className="bg-black/20">
                  <td className="px-4 py-3 text-fairway-100">{categories[p.category_id]?.name ?? 'Pack'}</td>
                  <td className="px-4 py-3 text-fairway-300">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-fairway-300">
                    {p.opened_at ? new Date(p.opened_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {opening && (
        <PackOpenerModal purchase={opening} category={categories[opening.category_id]} onClose={() => { setOpening(null); onOpened(); }} />
      )}
    </div>
  );
}

function PackOpenerModal({
  purchase, category, onClose,
}: {
  purchase: Purchase;
  category?: PackCategory;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<'sealed' | 'shaking' | 'burst' | 'revealed' | 'error'>('sealed');
  const [result, setResult] = useState<import('@/lib/types').OpenPackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setStage('shaking');
    const { data, error } = await supabase.rpc('open_pack', { p_purchase_id: purchase.id });
    if (error) {
      setError(error.message);
      setStage('error');
      return;
    }
    setTimeout(() => {
      setResult(data as import('@/lib/types').OpenPackResult);
      setStage('burst');
      setTimeout(() => setStage('revealed'), 700);
    }, 900);
  }

  const isUltra = result?.tier === 'ultra';
  const isPremium = result?.tier === 'premium';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-fairway-950/95 p-4 backdrop-blur-md">
      <button onClick={onClose} className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20" aria-label="Close">
        <X className="h-5 w-5" />
      </button>

      {(stage === 'sealed' || stage === 'shaking' || stage === 'burst') && (
        <div className="flex flex-col items-center">
          <button
            onClick={stage === 'sealed' ? open : undefined}
            className="relative h-72 w-56 overflow-hidden rounded-3xl border-2 border-gold-500/40"
            style={{
              animation: stage === 'shaking' ? 'packShake 0.5s infinite' : stage === 'burst' ? 'packBurst 0.7s forwards' : 'float 4s infinite',
              boxShadow: '0 0 60px rgba(201,168,76,0.25)',
            }}
          >
            <img src={category?.card_image ?? ''} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-fairway-950 via-fairway-950/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Sparkles className="h-10 w-10 text-gold-300" />
              <span className="mt-3 font-display text-2xl font-bold text-white">Tap to open</span>
            </div>
          </button>
        </div>
      )}

      {stage === 'revealed' && result && (
        <div className="flex w-full max-w-lg flex-col items-center text-center">
          <span className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] ${isUltra ? 'border-gold-400 bg-gold-500/20 text-gold-200' : isPremium ? 'border-sky-400/50 bg-sky-400/15 text-sky-200' : 'border-white/20 bg-white/10 text-fairway-100'}`} style={{ animation: 'revealPop 0.5s both' }}>
            {isUltra ? '★ Ultra Rare Pull ★' : isPremium ? 'Premium Pull' : 'Standard Pull'}
          </span>
          <img
            src={result.image_url ?? ''}
            alt={result.name}
            className="mt-8 h-64 w-full rounded-3xl border-2 border-gold-500/40 object-cover"
            style={{ animation: 'revealPop 0.7s both', boxShadow: '0 0 80px rgba(201,168,76,0.3)' }}
          />
          <div className="mt-6 animate-fade-up">
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-gold-400">{result.brand}</div>
            <h2 className="mt-2 font-display text-4xl font-semibold text-white">{result.name}</h2>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold-500/15 px-5 py-2">
              <span className="text-xs uppercase tracking-wider text-gold-300">Retail value</span>
              <span className="font-display text-2xl font-bold text-gold-300">${result.retail_value.toFixed(2)}</span>
            </div>
          </div>
          <button onClick={onClose} className="btn-gold mt-8 min-w-[240px]">Done</button>
        </div>
      )}

      {stage === 'error' && (
        <div className="card max-w-md p-8 text-center">
          <p className="text-red-300">{error}</p>
          <button onClick={onClose} className="btn-gold mt-6">Close</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- COLLECTION ---------------- */
function CollectionTab({ prizes }: { prizes: WonPrize[] }) {
  const total = prizes.reduce((s, p) => s + p.retail_value, 0);
  if (prizes.length === 0) {
    return <EmptyHint text="Your collection is empty — open a pack to win your first prize." cta="Open a pack" to="/store" />;
  }
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-fairway-300">
          {prizes.length} prize{prizes.length !== 1 && 's'} · est. retail value{' '}
          <span className="font-semibold text-gold-300">${total.toFixed(2)}</span>
        </p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {prizes.map((p) => (
          <div key={p.id} className="card group overflow-hidden transition hover:border-gold-500/40">
            <div className="relative aspect-square">
              <img src={p.image_url ?? ''} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-fairway-950/90 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gold-300 backdrop-blur">
                {p.tier === 'ultra' ? 'Ultra' : p.tier === 'premium' ? 'Premium' : 'Standard'}
              </span>
            </div>
            <div className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">{p.brand}</div>
              <h3 className="mt-0.5 truncate font-semibold text-fairway-100">{p.name}</h3>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-display text-lg font-bold text-fairway-100">${p.retail_value.toFixed(2)}</span>
                <span className="text-xs text-fairway-400">{new Date(p.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- ORDERS ---------------- */
function OrdersTab({ prizes, onChanged }: { prizes: WonPrize[]; onChanged: () => void }) {
  const [error, setError] = useState<string | null>(null);

  async function redeem(p: WonPrize) {
    setError(null);
    const { error } = await supabase.rpc('redeem_prize', { p_won_prize_id: p.id });
    if (error) setError(error.message);
    else onChanged();
  }

  const physical = prizes.filter((p) => p.shipment_status !== 'delivered');
  if (physical.length === 0 && prizes.length === 0) {
    return <EmptyHint text="No shipments yet — win a prize and redeem it here." cta="Open a pack" to="/store" />;
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}
      {prizes.map((p) => (
        <div key={p.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <img src={p.image_url ?? ''} alt="" className="h-20 w-20 rounded-2xl object-cover" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">{p.brand}</div>
            <h3 className="truncate font-semibold text-fairway-100">{p.name}</h3>
            <div className="mt-1 flex items-center gap-2 text-xs text-fairway-400">
              <Truck className="h-3.5 w-3.5" />
              {shipmentLabel[p.shipment_status]}
              {p.tracking_number && <span>· {p.tracking_number}</span>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${shipmentColor[p.shipment_status]}`}>
              {shipmentLabel[p.shipment_status]}
            </span>
            {p.shipment_status === 'pending' && (
              <button onClick={() => redeem(p)} className="btn-gold !px-4 !py-2 text-xs">
                Redeem
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- SETTINGS ---------------- */
function SettingsTab({ onChanged }: { onChanged: () => Promise<void> }) {
  const { profile } = useApp();
  const [username, setUsername] = useState(profile?.username ?? '');
  const [shipping, setShipping] = useState({
    name: profile?.shipping_name ?? '',
    line1: profile?.shipping_line1 ?? '',
    line2: profile?.shipping_line2 ?? '',
    city: profile?.shipping_city ?? '',
    state: profile?.shipping_state ?? '',
    zip: profile?.shipping_zip ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function save() {
    setSaving(true);
    setSaved(false);
    const { error } = await supabase
      .from('profiles')
      .update({
        username,
        shipping_name: shipping.name,
        shipping_line1: shipping.line1,
        shipping_line2: shipping.line2,
        shipping_city: shipping.city,
        shipping_state: shipping.state,
        shipping_zip: shipping.zip,
      })
      .eq('id', profile!.id);
    setSaving(false);
    if (!error) {
      setSaved(true);
      onChanged();
    }
  }

  async function uploadAvatar(file: File) {
    if (!profile) return;
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${profile.id}/avatar.${ext}`;
    await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    await supabase.from('profiles').update({ avatar_url: `${data.publicUrl}?t=${Date.now()}` }).eq('id', profile.id);
    setUploading(false);
    onChanged();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card p-6">
        <h2 className="font-display text-2xl font-semibold text-fairway-100">Profile</h2>
        <div className="mt-4 flex items-center gap-4">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-fairway-600 to-fairway-800 font-display text-2xl text-gold-300">
              {(profile?.username ?? '?').slice(0, 2).toUpperCase()}
            </div>
          )}
          <label className="btn-outline cursor-pointer !px-4 !py-2 text-xs">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading…' : 'Upload photo'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])}
            />
          </label>
        </div>
        <div className="mt-6">
          <label className="label">Username</label>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-2xl font-semibold text-fairway-100">Shipping address</h2>
        <p className="mt-1 text-sm text-fairway-300">Required before redeeming physical prizes.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Full name</label>
            <input className="input" value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label">Address line 1</label>
            <input className="input" value={shipping.line1} onChange={(e) => setShipping({ ...shipping, line1: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label">Address line 2 <span className="normal-case text-fairway-500">(optional)</span></label>
            <input className="input" value={shipping.line2} onChange={(e) => setShipping({ ...shipping, line2: e.target.value })} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
          </div>
          <div>
            <label className="label">State</label>
            <input className="input" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} />
          </div>
          <div>
            <label className="label">ZIP</label>
            <input className="input" value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <button onClick={save} disabled={saving} className="btn-gold w-full sm:w-auto">
          {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}

function EmptyHint({ text, cta, to }: { text: string; cta: string; to: string }) {
  return (
    <div className="card mt-4 flex flex-col items-center p-10 text-center">
      <Package className="h-10 w-10 text-fairway-500" />
      <p className="mt-4 text-fairway-300">{text}</p>
      <Link to={to} className="btn-outline mt-6">
        {cta} <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
