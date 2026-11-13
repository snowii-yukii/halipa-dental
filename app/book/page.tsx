import { Suspense } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import BookingForm from './BookingForm';

function BookingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 animate-pulse">
      <div className="h-8 bg-stone-200 rounded w-64 mx-auto mb-4" />
      <div className="h-4 bg-stone-100 rounded w-96 mx-auto mb-12" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 h-96 bg-stone-100 rounded" />
        <div className="lg:col-span-4 h-80 bg-stone-100 rounded" />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<BookingSkeleton />}>
          <BookingForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
