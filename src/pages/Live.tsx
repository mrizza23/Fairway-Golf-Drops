import { Radio, CalendarClock, Bell } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const upcoming = [
  {
    title: 'Friday Night Club Drops — Live',
    when: 'Fridays 8PM ET',
    desc: 'Watch every Ultimate and Club Drop opened live, with host commentary and instant replays of ultra-rare pulls.',
  },
  {
    title: 'Weekend Ball Blowout',
    when: 'Saturdays 12PM ET',
    desc: 'Back-to-back Golf Ball Drop openings with bonus sleeves added to the pool for the live audience only.',
  },
  {
    title: 'The Masters Weekend Special',
    when: 'April · Dates TBA',
    desc: 'A limited-edition prize pool celebrating the season\'s first major, including exclusive Augusta-style experiences.',
  },
];

export function Live() {
  const { session } = useApp();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-300">
          <Radio className="h-3.5 w-3.5" />
          Coming Soon
        </div>
        <h1 className="mt-6 font-display text-5xl font-semibold text-fairway-100 sm:text-6xl">
          Live pack openings, <span className="text-gold-gradient">front-row seats.</span>
        </h1>
        <p className="mt-5 text-lg text-fairway-300">
          Join scheduled live events where hosts open packs in real time — chat with other
          collectors, see every pull as it happens, and grab event-exclusive prize pools.
        </p>
        {!session && (
          <div className="mt-8 flex justify-center gap-4">
            <a href="/signup" className="btn-gold">Get early access</a>
            <a href="/store" className="btn-outline">Shop packs now</a>
          </div>
        )}
      </div>

      <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4">
        {upcoming.map((e) => (
          <div key={e.title} className="card flex flex-col gap-4 p-6 transition hover:border-gold-500/40 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold-500/10">
              <CalendarClock className="h-6 w-6 text-gold-400" />
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-fairway-100">{e.title}</h2>
              <p className="mt-0.5 text-sm font-medium text-gold-400">{e.when}</p>
              <p className="mt-2 text-sm text-fairway-300">{e.desc}</p>
            </div>
            <button className="btn-outline !px-4 !py-2 text-xs">
              <Bell className="h-4 w-4" /> Remind me
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
