import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Shield, LogIn, Wallet, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { useApp } from '@/context/AppContext';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/store', label: 'Store' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/live', label: 'Live Events' },
];

export function Header() {
  const { session, profile, signOut } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium tracking-wide transition-colors duration-200 ${
      isActive ? 'text-gold-400' : 'text-fairway-200 hover:text-white'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-fairway-950/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/30'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkCls}>
              {item.label}
            </NavLink>
          ))}
          {profile?.is_admin && (
            <NavLink to="/admin" className={linkCls}>
              <Shield className="mr-1 inline w-4 h-4" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {session && profile ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-2">
                <Wallet className="w-4 h-4 text-gold-400" />
                <span className="text-sm font-semibold text-gold-300">
                  ${profile.balance.toFixed(2)}
                </span>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-fairway-100 transition hover:bg-white/10"
              >
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-fairway-600 to-fairway-800 text-xs font-bold text-gold-300">
                    {profile.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[120px] truncate">{profile.username}</span>
              </button>
              <button
                onClick={() => signOut()}
                title="Sign out"
                className="rounded-full p-2 text-fairway-300 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-fairway-200 transition hover:text-white"
              >
                Sign in
              </Link>
              <Link to="/signup" className="btn-gold !px-5 !py-2.5 text-xs">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-fairway-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-fairway-950/95 px-4 pb-6 pt-2 backdrop-blur-xl md:hidden animate-fade-in">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-medium ${
                    isActive ? 'bg-white/10 text-gold-400' : 'text-fairway-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {profile?.is_admin && (
              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-fairway-200"
              >
                <Shield className="mr-2 inline w-4 h-4" />Admin
              </NavLink>
            )}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            {session && profile ? (
              <>
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                  <span className="text-sm text-fairway-300">{profile.username}</span>
                  <span className="text-sm font-semibold text-gold-300">
                    ${profile.balance.toFixed(2)}
                  </span>
                </div>
                <button onClick={() => signOut()} className="btn-outline w-full">
                  <LogOut className="h-4 w-4" />Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-outline w-full">
                  <LogIn className="h-4 w-4" />Sign in
                </Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="btn-gold w-full">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-fairway-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <Logo size="sm" />
            <p className="mt-3 max-w-xs text-sm text-fairway-300">
              {`The premium way to open, collect, and play.`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-sm">
            <Link to="/store" className="text-fairway-300 transition hover:text-gold-400">Store</Link>
            <Link to="/live" className="text-fairway-300 transition hover:text-gold-400">Live Events</Link>
            <Link to="/dashboard" className="text-fairway-300 transition hover:text-gold-400">Dashboard</Link>
          </div>
        </div>
        <div className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-fairway-500">
          © {new Date().getFullYear()} Fairway Drops. All prizes are subject to availability. Play responsibly.
        </div>
      </div>
    </footer>
  );
}
