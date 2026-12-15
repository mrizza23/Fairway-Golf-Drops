import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';
import { Logo } from '@/components/Logo';
import { Flag } from 'lucide-react';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const isSignup = mode === 'signup';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { refreshProfile } = useApp();
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          await supabase.rpc('get_profile');
          const safe = username.trim().slice(0, 24).toLowerCase().replace(/[^a-z0-9_]/g, '') || 'golfer';
          await supabase
            .from('profiles')
            .update({ username: `${safe}_${data.user.id.slice(0, 4)}` })
            .eq('id', data.user.id);
          await refreshProfile();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate('/store');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(
        msg.includes('Invalid login')
          ? 'Incorrect email or password.'
          : msg.includes('already registered')
          ? 'That email already has an account — try signing in.'
          : msg
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-fairway-950">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'url(https://images.pexels.com/photos/8332582/pexels-photo-8332582.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-fairway-950/70 via-fairway-950/90 to-fairway-950" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <Link to="/" className="mx-auto mb-8">
          <Logo size="lg" />
        </Link>
        <div className="card animate-fade-up p-8">
          <h1 className="font-display text-3xl font-semibold text-fairway-100">
            {isSignup ? 'Join the club' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-fairway-300">
            {isSignup
              ? 'Create your account and get a $250 welcome balance — plus a free Golf Ball Drop.'
              : 'Sign in to open packs, view your collection, and manage your account.'}
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label className="label">Username</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="scratchgolfer42"
                  required
                  minLength={3}
                />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
            <button type="submit" disabled={busy} className="btn-gold w-full">
              {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-fairway-300">
            {isSignup ? (
              <>
                Already a member?{' '}
                <Link to="/login" className="font-semibold text-gold-400 hover:underline">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New here?{' '}
                <Link to="/signup" className="font-semibold text-gold-400 hover:underline">
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-fairway-500">
          New members receive a $250 demo balance. No real payment required yet.
        </p>
      </div>
    </div>
  );
}
