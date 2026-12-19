import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'indigo' | 'cyan' | 'emerald' | 'amber';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    'border-zinc-200 bg-zinc-100/80 text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300',
  indigo:
    'border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
  cyan:
    'border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  emerald:
    'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  amber:
    'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
