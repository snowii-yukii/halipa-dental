import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-11 w-full rounded-sm border border-[#DDD0C1] bg-white px-3.5 py-2 text-sm text-[#1C1A18] placeholder:text-stone-400 focus:border-[#0E0D0C] focus:bg-[#FAF8F5] focus:outline-none focus:ring-1 focus:ring-[#0E0D0C] transition-colors disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

