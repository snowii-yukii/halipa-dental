import Link from 'next/link';
import { Sparkles, Clock, ArrowRight, ShieldCheck, Check, Star, Heart } from 'lucide-react';
import { createPublicClient } from '@/lib/public';
import { Badge } from '@/components/ui/badge';

interface DentalService {
  id: string | number;
  name: string;
  description: string;
  category?: string;
  duration?: string;
  price_guide?: string;
  highlights?: string[];
  is_active?: boolean;
}

export default async function ServicesPage() {
  let services: DentalService[] = [];

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true);

    if (!error && data && data.length > 0) {
      services = data.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description || '',
        category: item.category || 'General Care',
        duration: item.duration || '45-60 mins',
        price_guide: item.price_guide || 'Consultation Required',
        highlights: item.highlights || ['Premium Care', 'Dedicated Specialist'],
      }));
    }
  } catch (err) {
    console.warn('Supabase services fetch error (falling back to curated list):', err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#0E0D0C] font-normal leading-tight">
          Halipa Treatments
        </h1>
        <p className="mt-4 text-base text-stone-600 font-light leading-relaxed">
          We ensure that every patient’s visit is unforgettable because of the compassionate and calm atmosphere we give. We will always be honest with you about the care required, giving you as many options for treatment as we can.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
        {services.map((service) => (
          <div
            key={service.id}
            className="group flex flex-col justify-between rounded-sm border border-[#DDD0C1] bg-white p-6 sm:p-8 shadow-sm transition-all duration-300 hover:border-[#0E0D0C] hover:shadow-md hover:-translate-y-0.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7F62]">
                  {service.category || 'Clinical Care'}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-stone-400">
                  <Clock className="h-3 w-3 text-[#CBB8A1]" />
                  {service.duration || '45-60 mins'}
                </span>
              </div>

              <h3 className="font-serif text-xl font-medium text-[#0E0D0C] group-hover:text-[#9B7F62] transition-colors leading-snug">
                {service.name}
              </h3>

              <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed">
                {service.description}
              </p>

              {service.highlights && service.highlights.length > 0 && (
                <div className="mt-6 pt-4 border-t border-[#ECE3D8] space-y-2">
                  {service.highlights.map((point, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-stone-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9B7F62]" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-[#ECE3D8] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-400 block font-semibold">
                  Investment
                </span>
                <span className="text-xs font-semibold text-[#0E0D0C]">
                  {service.price_guide || 'Custom Consultation'}
                </span>
              </div>

              <Link
                href={`/book?service=${encodeURIComponent(service.name)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0E0D0C] group-hover:text-[#9B7F62] transition-colors"
              >
                <span>Reserve</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Booking CTA Banner */}
      <div className="bg-[#FAF8F5] border border-[#DDD0C1] rounded-sm p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-sm">
        <span className="text-xs uppercase tracking-[0.2em] text-[#9B7F62] font-semibold block mb-2">
          Your Smile Deserves the Best
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl text-[#0E0D0C] mb-4">
          Ready to Begin Your Care?
        </h2>
        <p className="text-sm text-stone-600 max-w-xl mx-auto mb-8 font-light">
          Book an appointment online in minutes. Select your preferred date, time, and specialist.
        </p>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-sm bg-[#0E0D0C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] hover:bg-[#1C1A18] transition-all shadow-sm"
        >
          Book Your Appointment
          <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
        </Link>
      </div>
    </div>
  );
}
