import type { Metadata } from 'next';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { StaffSidebar } from '@/components/staff/StaffSidebar';
import { StaffHeader } from '@/components/staff/StaffHeader';

export const metadata: Metadata = {
  title: 'Staff Portal | Halipa Dental Clinic',
  description: 'Halipa Dental Clinic staff management and clinical administration portal',
};

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#FAF8F5] text-[#0E0D0C]">
        <StaffSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0 bg-[#FAF8F5]">
          <StaffHeader />
          <div className="flex-1 w-full bg-[#FAF8F5]">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
