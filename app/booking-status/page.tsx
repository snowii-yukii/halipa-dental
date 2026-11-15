import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import BookingStatusClient from './BookingStatusClient';

export const metadata: Metadata = {
  title: 'Booking Status | Halipa Dental',
  description: 'Search and view your Halipa Dental appointment reservation status.',
};

function StatusSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 animate-pulse text-center">
      <div className="h-8 bg-stone-200 rounded w-64 mx-auto mb-4" />
      <div className="h-4 bg-stone-100 rounded w-96 mx-auto mb-10" />
      <div className="h-12 bg-stone-100 rounded-sm max-w-xl mx-auto mb-8" />
      <div className="h-64 bg-stone-100 rounded-sm" />
    </div>
  );
}

export default function BookingStatusPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<StatusSkeleton />}>
          <BookingStatusClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
