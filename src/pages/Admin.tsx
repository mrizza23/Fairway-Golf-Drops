import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Save, Shield, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';
import { PackCategory, Prize } from '@/lib/types';

export function Admin() {
  const { profile, loading } = useApp();
  const [categories, setCategories] = useState<PackCategory[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [editing, setEditing] = useState<Prize | 'new' | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    const { data } = await supabase.from('pack_categories').select('*').order('sort_order');
    setCategories(data ?? []);
    if (data?.length && !selected) setSelected(data[0].id);
  }, [selected]);

  const loadPrizes = useCallback(async (categoryId: string) => {
    const { data } = await supabase
      .from('prizes')
      .select('*')
      .eq('category_id', categoryId)
      .order('retail_value', { ascending: false });
    setPrizes(data ?? []);
  }, []);

  useEffect(() => {
    if (profile?.is_admin) loadCategories();
  }, [profile?.is_admin, loadCategories]);

  useEffect(() => {
    if (selected) loadPrizes(selected);
  }, [selected, loadPrizes]);

  if (loading) return <div className="py-24 text-center text-fairway-400">Loading…</div>;
  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <Shield className="mx-auto h-12 w-12 text-fairway-500" />
        <h1 className="mt-4 font-display text-3xl font-semibold text-fairway-100">Admin access only</h1>
        <p className="mt-2 text-fairway-300">
          This area is restricted to the store owner. Sign in with the owner account to manage prize pools.
        </p>
        <Link to="/login" className="btn-outline mt-8">Sign in</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === selected);
  const totalRemaining = prizes.reduce((s, p) => s + p.remaining_qty, 0);

  async function savePrize(p: Prize) {
    setSaving(true);
    setMessage(null);
    const payload = {
      category_id: p.category_id,
      name: p.name,
      brand: p.brand,
      retail_value: p.retail_value,
      image_url: p.image_url,
      tier: p.tier,
      total_qty: p.total_qty,
      remaining_qty: p.remaining_qty,
    };
    const { error } = p.id
      ? await supabase.from('prizes').update(payload).eq('id', p.id)
      : await supabase.from('prizes').insert(payload);
    setSaving(false);
    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage('Saved.');
      setEditing(null);
      if (selected) loadPrizes(selected);
    }
  }

  async function deletePrize(p: Prize) {
    if (!confirm(`Delete "${p.name}" from the prize pool?`)) return;
    await supabase.from('prizes').delete().eq('id', p.id);
    if (selected) loadPrizes(selected);
  }

  async function restockAll() {
    setSaving(true);
    const { error } = await supabase.rpc('restock_category', { p_category_id: selected });
    setSaving(false);
    if (error) setMessage(`Error: ${error.message}`);
    else {
      setMessage('Pool restocked — remaining quantities reset to full.');
      if (selected) loadPrizes(selected);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <Shield className="h-8 w-8 text-gold-400" />
        <div>
          <h1 className="font-display text-4xl font-semibold text-fairway-100">Prize Pool Manager</h1>
          <p className="text-sm text-fairway-300">Configure packs, prizes, quantities, and inventory.</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => { setSelected(c.id); setEditing(null); setDirty(false); }}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              selected === c.id
                ? 'bg-gold-500 text-fairway-950'
                : 'border border-white/15 text-fairway-200 hover:bg-white/5'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {category && (
        <>
          <div className="card mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img src={category.card_image ?? ''} alt="" className="h-16 w-24 rounded-xl object-cover" />
              <div>
                <div className="font-display text-xl font-semibold text-fairway-100">{category.name}</div>
                <div className="text-sm text-fairway-300">
                  ${category.price.toFixed(2)} per pack · {totalRemaining} prizes remaining
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={restockAll} disabled={saving || !selected} className="btn-outline !px-4 !py-2 text-xs">
                Restock pool
              </button>
              <button onClick={() => setEditing('new')} className="btn-gold !px-4 !py-2 text-xs">
                <Plus className="h-4 w-4" /> Add prize
              </button>
            </div>
          </div>

          {message && (
            <div className="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-gold-200">
              {message}
            </div>
          )}

          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-fairway-400">
                <tr>
                  <th className="px-4 py-3">Prize</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Value</th>
                  <th className="px-4 py-3">Remaining / Total</th>
                  <th className="px-4 py-3">Drop rate</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {prizes.map((p) => {
                  const odds = totalRemaining > 0 ? (p.remaining_qty / totalRemaining) * 100 : 0;
                  return (
                    <tr key={p.id} className="bg-black/20 transition hover:bg-black/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url ?? ''} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          <div>
                            <div className="font-medium text-fairway-100">{p.name}</div>
                            <div className="text-xs text-fairway-400">{p.brand}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          p.tier === 'ultra' ? 'bg-gold-500/15 text-gold-300' : p.tier === 'premium' ? 'bg-sky-400/15 text-sky-300' : 'bg-white/10 text-fairway-300'
                        }`}>
                          {p.tier}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-fairway-100">${p.retail_value.toFixed(2)}</td>
                      <td className="px-4 py-3 text-fairway-300">{p.remaining_qty} / {p.total_qty}</td>
                      <td className="px-4 py-3 text-fairway-300">{odds.toFixed(1)}%</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setEditing(p)} className="rounded-lg p-2 text-fairway-300 hover:bg-white/10 hover:text-white" title="Edit">
                            <Save className="h-4 w-4" />
                          </button>
                          <button onClick={() => deletePrize(p)} className="rounded-lg p-2 text-red-400/70 hover:bg-red-500/10 hover:text-red-300" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {editing && category && (
        <PrizeEditor
          category={category}
          initial={editing === 'new' ? null : (editing as Prize)}
          busy={saving}
          onSave={savePrize}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function PrizeEditor({
  category, initial, busy, onSave, onClose,
}: {
  category: PackCategory;
  initial: Prize | null;
  busy: boolean;
  onSave: (p: Prize) => void;
  onClose: () => void;
}) {
  const [p, setP] = useState<Prize>(
    initial ?? {
      id: '',
      category_id: category.id,
      name: '',
      brand: '',
      retail_value: 0,
      image_url: '',
      tier: 'standard',
      total_qty: 10,
      remaining_qty: 10,
    }
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-fairway-950/90 p-4 backdrop-blur-md">
      <div className="card w-full max-w-lg animate-fade-up p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-fairway-100">
            {initial ? 'Edit prize' : 'New prize'}
          </h2>
          <button onClick={onClose} className="rounded-full p-2 text-fairway-300 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Prize name</label>
            <input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Pro V1 Dozen Box" />
          </div>
          <div>
            <label className="label">Brand</label>
            <input className="input" value={p.brand} onChange={(e) => setP({ ...p, brand: e.target.value })} placeholder="Titleist" />
          </div>
          <div>
            <label className="label">Retail value ($)</label>
            <input className="input" type="number" step="0.01" value={p.retail_value} onChange={(e) => setP({ ...p, retail_value: Number(e.target.value) })} />
          </div>
          <div className="col-span-2">
            <label className="label">Image URL</label>
            <input className="input" value={p.image_url ?? ''} onChange={(e) => setP({ ...p, image_url: e.target.value })} placeholder="https://…" />
          </div>
          <div>
            <label className="label">Reveal tier</label>
            <select className="input" value={p.tier} onChange={(e) => setP({ ...p, tier: e.target.value as Prize['tier'] })}>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="ultra">Ultra Rare</option>
            </select>
          </div>
          <div>
            <label className="label">Total quantity</label>
            <input className="input" type="number" value={p.total_qty} onChange={(e) => {
              const v = Number(e.target.value);
              setP({ ...p, total_qty: v, remaining_qty: initial ? p.remaining_qty : v });
            }} />
          </div>
          <div className="col-span-2">
            <label className="label">Remaining quantity</label>
            <input className="input" type="number" value={p.remaining_qty} onChange={(e) => setP({ ...p, remaining_qty: Number(e.target.value) })} />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
          <button
            onClick={() => onSave(p)}
            disabled={busy || !p.name || !p.brand}
            className="btn-gold flex-1"
          >
            {busy ? 'Saving…' : 'Save prize'}
          </button>
        </div>
      </div>
    </div>
  );
}
