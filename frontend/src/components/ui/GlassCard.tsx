import { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'light' | 'dark' | 'colored';
}

export function GlassCard({ children, className, onClick, variant = 'light' }: GlassCardProps) {
  // Reference vibe: solid white surface, soft hairline border, large rounding,
  // gentle shadow that lifts on hover. No glassmorphism.
  const baseStyles =
    'rounded-3xl border transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5';

  const variants = {
    light: 'bg-white border-black/5',
    dark: 'bg-gray-900 text-white border-white/10',
    colored: 'bg-[#EDEDED] border-black/5',
  };

  return (
    <div
      onClick={onClick}
      className={twMerge(
        baseStyles,
        variants[variant],
        onClick && 'cursor-pointer active:scale-[0.98]',
        className,
      )}
    >
      {children}
    </div>
  );
}
