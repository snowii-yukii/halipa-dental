'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Menu, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinks = [
    { href: '/main', label: 'Home' },
    { href: '/main/services', label: 'Services' },
    { href: '/main/book', label: 'Book' },
    { href: '/main/booking-status', label: 'Booking Status' },
  ];

  // Auto-close mobile menu on route change
  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#ECE3D8] bg-[#FAF8F5]/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link href="/main" className="group flex flex-col items-start">
          <span className="font-serif text-xl tracking-[0.2em] font-medium text-[#0E0D0C] uppercase transition-colors group-hover:text-[#9B7F62]">
            Halipa
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-xs uppercase tracking-[0.2em] transition-all duration-200 py-1 relative',
                  isActive
                    ? 'text-[#0E0D0C] font-semibold'
                    : 'text-stone-500 hover:text-[#0E0D0C]'
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#9B7F62]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA (Desktop) + Hamburger (Mobile) */}
        <div className="flex items-center gap-3">
          <Link
            href="/main/book"
            className="hidden sm:inline-flex items-center gap-2 rounded-sm bg-[#0E0D0C] px-5 py-2.5 text-xs font-semibold font-serif uppercase tracking-[0.15em] text-[#FAF8F5] active:scale-95 transition-all duration-300 hover:bg-[#1C1A18] hover:shadow-md active:scale-[0.99]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#CBB8A1]" />
            Reserve Visit
          </Link>

          {/* Hamburger Button for Small Screens */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-sm border border-[#DDD0C1] bg-white text-[#0E0D0C] hover:bg-[#F5EFEB] hover:border-[#9B7F62] transition-colors focus:outline-none focus:ring-1 focus:ring-[#0E0D0C] cursor-pointer"
          >
            {isOpen ? (
              <X className="h-5 w-5 text-[#0E0D0C]" />
            ) : (
              <Menu className="h-5 w-5 text-[#0E0D0C]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Menu */}
      {isOpen && (
        <div className="md:hidden absolute border-t border-[#ECE3D8] bg-[#FAF8F5] px-6 py-6 shadow-lg animate-in fade-in-50 slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between px-3 py-3 rounded-sm text-xs uppercase tracking-[0.2em] transition-colors',
                    isActive
                      ? 'bg-white text-[#0E0D0C] font-semibold border-l-2 border-[#9B7F62] shadow-xs'
                      : 'text-stone-600 hover:bg-[#F5EFEB] hover:text-[#0E0D0C]'
                  )}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="text-[10px] text-[#9B7F62] font-semibold tracking-normal lowercase">
                      current
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Bottom Action */}
          <div className="mt-6 pt-5 border-t border-[#ECE3D8] flex flex-col gap-3">
            <Link
              href="/main/book"
              onClick={() => setIsOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0E0D0C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] hover:bg-[#1C1A18] transition-colors shadow-sm"
            >
              <Calendar className="h-3.5 w-3.5 text-[#CBB8A1]" />
              Reserve Visit
              <ArrowRight className="h-3.5 w-3.5 ml-auto text-[#CBB8A1]" />
            </Link>

            <div className="text-center pt-2">
              <span className="text-[11px] text-stone-400 tracking-wider uppercase font-medium">
                Halipa Dental Concierge • Mon–Sat 9AM–6PM
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}