'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CalendarPlus, Globe, ChevronRight } from 'lucide-react';

const routeTitles: Record<string, string> = {
  '/staff/dashboard': 'Dashboard',
  '/staff/appointments': 'Appointments',
  '/staff/patients': 'Patient Directory',
  '/staff/services': 'Services Catalog',
  '/staff/schedule': 'Clinic Schedule',
};

export function StaffHeader() {
  const pathname = usePathname();
  const currentTitle = routeTitles[pathname] || 'Staff Portal';

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-[#ECE3D8] bg-[#FAF8F5]/95 px-4 sm:px-6 backdrop-blur-sm transition-all">
      {/* Left: Trigger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-[#0E0D0C] hover:bg-[#ECE3D8] rounded-sm transition-colors cursor-pointer" />
        <Separator orientation="vertical" className="h-5 bg-[#ECE3D8]" />

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
          <Link
            href="/staff/dashboard"
            className="text-stone-500 hover:text-[#0E0D0C] transition-colors uppercase tracking-[0.15em] font-medium"
          >
            Staff Portal
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
          <span className="font-semibold text-[#0E0D0C] tracking-wide">
            {currentTitle}
          </span>
        </nav>
      </div>

      {/* Right: Clinic Status & Quick Actions */}
      <div className="flex items-center gap-3">

        {/* Quick New Appointment Link */}
        <Link
          href="/main/book"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#0E0D0C] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-[#FAF8F5] transition-all hover:bg-[#1C1A18] hover:shadow-xs active:scale-[0.99]"
        >
          <CalendarPlus className="h-3.5 w-3.5 text-[#CBB8A1]" />
          <span className="hidden md:inline">Patient Booking</span>
        </Link>
      </div>
    </header>
  );
}
