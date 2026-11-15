'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/book', label: 'Book Appointment' },
    { href: '/booking-status', label: 'Booking Status' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#ECE3D8] bg-[#FAF8F5]/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link href="/" className="group flex flex-col items-start">
          <span className="font-serif text-xl tracking-[0.2em] font-medium text-[#0E0D0C] uppercase transition-colors group-hover:text-[#9B7F62]">
            Halipa Dental
          </span>
        </Link>

        {/* Center Navigation */}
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

        {/* Right CTA */}
        <div className="flex items-center gap-4">
          <Link
            href="/book"
            className="hidden sm:inline-flex items-center gap-2 rounded-sm bg-[#0E0D0C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF8F5] transition-all duration-200 hover:bg-[#1C1A18] hover:shadow-md active:scale-[0.99]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#CBB8A1]" />
            Reserve Visit
          </Link>
        </div>
      </div>
    </header>
  );
}

