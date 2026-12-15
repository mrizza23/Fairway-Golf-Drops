import { Flag } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const text =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl';
  const icon =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  return (
    <div className="flex items-center gap-3">
      <div className={`${icon} rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/20`}>
        <Flag className="w-1/2 h-1/2 text-fairway-950" strokeWidth={2.2} />
      </div>
      <div className="leading-none">
        <span className={`font-display font-semibold ${text} text-fairway-100`}>
          {BRAND.name.split(' ')[0]}
        </span>{' '}
        <span className={`font-display ${text} text-gold-gradient`}>
          {BRAND.name.split(' ').slice(1).join(' ')}
        </span>
      </div>
    </div>
  );
}
