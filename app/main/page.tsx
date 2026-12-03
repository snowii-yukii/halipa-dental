import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, Clock, Award, Star } from 'lucide-react';
import { Footer } from '@/components/Footer';
import Testimonial from '@/components/Testimonial';
import Image from 'next/image';
import clinic from '@/assets/clinic.jpg'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">

      <main className="flex-1">
        {/* Hero Section */}
        <section className="min-h-[75vh] mx-auto max-w-7xl py-4 md:py-8 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#0E0D0C] font-normal max-w-4xl mx-auto leading-[1.1]">
              Halipa Dental Clinic
            </h1>

            <p className="mt-6 text-base sm:text-lg text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
              Experience serene, bespoke dental healthcare designed with your comfort in mind. From advanced smile design to precision cleanings.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
              <Link
                href="/main/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#0E0D0C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] hover:bg-[#1C1A18] active:scale-95 transition-all shadow-sm"
              >
                Book now
                <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
              </Link>
              <Link
                href="/main/services"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-sm border border-[#DDD0C1] bg-white px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0E0D0C] hover:bg-[#F5EFEB] active:scale-95 transition-all"
              >
                Explore Treatments
              </Link>
            </div>
          </div>

          <div className='relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DD0C1] shadow-md hover:scale-105 active:scale-95 transition-all duration-300'>
            <Image
              src={clinic}
              alt='Halipa Dental Clinic Interior'
              fill
              priority
              className="object-cover"
             />
          </div>
        </section>

        <section>
          <Testimonial />
        </section>
      </main>

      <Footer />
    </div>
  );
}

