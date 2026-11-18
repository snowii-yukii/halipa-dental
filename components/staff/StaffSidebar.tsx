'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Sparkles,
  Clock,
  CalendarPlus,
  Search,
  Globe,
  LogOut,
  ShieldCheck,
  ExternalLink,
  Clipboard,
} from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { createClient } from '@/lib/client';
import { cn } from '@/lib/utils';

const navItems = [
  {
    title: 'Dashboard',
    href: '/staff/dashboard',
    icon: LayoutDashboard,
    description: 'Overview & metrics',
  },
  {
    title: 'Appointments',
    href: '/staff/appointments',
    icon: Calendar,
    description: 'Bookings & queue',
  },
  {
    title: 'Patients',
    href: '/staff/patients',
    icon: Users,
    description: 'Patient directory',
  },
  {
    title: 'Services',
    href: '/staff/services',
    icon: Clipboard,
    description: 'Treatments & pricing',
  },
  {
    title: 'Schedule',
    href: '/staff/schedule',
    icon: Clock,
    description: 'Clinic hours & shifts',
  },
];

const patientPortalItems = [
  {
    title: 'New Booking Form',
    href: '/main/book',
    icon: CalendarPlus,
  },
  {
    title: 'Booking Status Lookup',
    href: '/main/booking-status',
    icon: Search,
  },
  {
    title: 'Public Website',
    href: '/main',
    icon: Globe,
  },
];

export function StaffSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [userEmail, setUserEmail] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    }
    loadUser();
  }, [supabase]);

  async function handleSignOut() {
    try {
      await supabase.auth.signOut();
      router.replace('/login');
      router.refresh();
    } catch (err) {
      console.error('Sign out failed:', err);
      router.replace('/login');
    }
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-[#ECE3D8] bg-[#FAF8F5] text-[#0E0D0C]"
    >
      {/* Brand & Portal Identity */}
      <SidebarHeader className="p-4 border-b border-[#ECE3D8] bg-[#FAF8F5]">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0E0D0C] text-[#FAF8F5] shadow-sm">
            <span className="font-serif text-base font-semibold tracking-wider text-[#CBB8A1]">
              HD
            </span>
          </div>
          <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="font-serif text-sm font-semibold tracking-[0.15em] text-[#0E0D0C] uppercase truncate">
              Halipa Dental
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#9B7F62]" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
                Staff Portal
              </span>
            </div>
          </div>
        </div>
      </SidebarHeader>

      {/* Main Navigation Content */}
      <SidebarContent className="px-2 py-4 space-y-4">
        {/* Operations Section */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.22em] text-[#7C644C] font-semibold px-3 mb-1">
            Clinical Operations
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/staff' &&
                    pathname.startsWith(item.href + '/'));

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        'group flex items-center gap-3 rounded-sm px-3 py-2.5 text-xs tracking-wider transition-all duration-200',
                        isActive
                          ? 'bg-[#ECE3D8] text-[#0E0D0C] font-semibold shadow-xs border-l-2 border-[#9B7F62]'
                          : 'text-stone-600 hover:bg-[#F5EFEB] hover:text-[#0E0D0C]'
                      )}
                    >
                      <item.icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors',
                          isActive
                            ? 'text-[#9B7F62]'
                            : 'text-stone-400 group-hover:text-[#0E0D0C]'
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Staff Account & Sign Out */}
      <SidebarFooter className="p-3 border-t border-[#ECE3D8] bg-[#FAF8F5]">
        <div className="flex flex-col gap-2">
          {/* User Profile Card */}
          <div className="flex items-center gap-3 px-2 py-2 rounded-sm bg-[#F5EFEB]/70 border border-[#ECE3D8] group-data-[collapsible=icon]:justify-center">
            <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
              <span className="text-[11px] text-stone-500 truncate">
                {userEmail || 'staff@halipadental.com'}
              </span>
            </div>
          </div>

          {/* Sign Out Button */}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleSignOut}
                tooltip="Sign Out"
                className="w-full flex items-center gap-2 rounded-sm px-3 py-2 text-xs tracking-wider text-stone-600 hover:text-rose-700 hover:bg-rose-50/80 transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0 text-stone-400 group-hover:text-rose-600 transition-colors" />
                <span className="truncate">Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
