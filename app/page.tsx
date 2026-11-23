import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, Clock, Award, Star } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/ui/badge';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 lg:py-32 border-b border-[#ECE3D8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="gold" className="mb-6 px-4 py-1.5 text-xs">
              Halipa Dental • Professionalism & Comprehensive Care
            </Badge>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#0E0D0C] font-normal max-w-4xl mx-auto leading-[1.1]">
              General Dentist, Orthodontics, Aesthetic Dentistry
            </h1>

            <p className="mt-6 text-base sm:text-lg text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
              Experience serene, bespoke dental healthcare designed with your comfort in mind. From advanced smile design to precision cleanings.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/main/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#0E0D0C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] hover:bg-[#1C1A18] transition-all shadow-sm"
              >
                Reserve Your Visit
                <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
              </Link>
              <Link
                href="/main/services"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-sm border border-[#DDD0C1] bg-white px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0E0D0C] hover:bg-[#F5EFEB] transition-all"
              >
                Explore Treatments
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

