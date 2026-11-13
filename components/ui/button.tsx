import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'luxe';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center whitespace-nowrap rounded-sm text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer';

    const variants = {
      default:
        'bg-[#0E0D0C] text-stone-100 hover:bg-stone-800 active:bg-stone-900 shadow-sm',
      secondary:
        'bg-[#F5EFEB] text-[#1C1A18] hover:bg-[#ECE3D8] border border-[#DDD0C1]',
      outline:
        'border border-[#CBB8A1] bg-transparent text-[#1C1A18] hover:bg-[#F5EFEB] hover:border-[#9B7F62]',
      ghost:
        'hover:bg-[#F5EFEB] text-[#1C1A18]',
      luxe:
        'bg-[#B89F82] text-white hover:bg-[#9B7F62] shadow-sm tracking-wide uppercase text-xs',
    };

    const sizes = {
      default: 'h-11 px-5 py-2.5',
      sm: 'h-9 px-3 text-xs',
      lg: 'h-12 px-8 text-base tracking-wide',
      icon: 'h-10 w-10',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

