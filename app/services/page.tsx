import { Suspense } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import ServicesPage from './ServicesPage';

function ServicesSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 animate-pulse">
      <div className="h-8 bg-stone-200 rounded w-64 mx-auto mb-4" />
      <div className="h-4 bg-stone-100 rounded w-96 mx-auto mb-12" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-64 bg-stone-100 rounded" />
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ServicesSkeleton />}>
          <ServicesPage />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
