import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'beige' | 'outline' | 'gold';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-[#0E0D0C] text-stone-100',
    beige: 'bg-[#F5EFEB] text-[#7C644C] border border-[#DDD0C1]',
    outline: 'border border-stone-300 text-stone-700 bg-white/80',
    gold: 'bg-[#FAF8F5] text-[#9B7F62] border border-[#CBB8A1]',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

