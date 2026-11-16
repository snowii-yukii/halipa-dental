import Link from 'next/link';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full border-t border-[#ECE3D8] bg-[#0E0D0C] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-2">
            <span className="font-serif text-2xl tracking-[0.2em] font-medium text-[#FAF8F5] uppercase block">
              Halipa Dental
            </span>
            <p className="text-xs uppercase tracking-[0.25em] text-[#CBB8A1]">
              Elevating Modern Oral Health & Smile Artistry
            </p>
            <p className="max-w-md text-sm text-stone-400 font-light leading-relaxed">
              Experience personalized, calm, and dental care designed around comfort, professionalism, and aesthetic excellence.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CBB8A1]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300 font-light">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Our Treatments
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-white transition-colors">
                  Book Consultation
                </Link>
              </li>
              <li>
                <Link href="/booking-status" className="hover:text-white transition-colors">
                  Check Booking Status
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours & Contact */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CBB8A1]">
              Concierge Hours
            </h4>
            <div className="space-y-2 text-xs text-stone-400">
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#CBB8A1]" />
                Mon - Sat: 9:00 AM - 6:00 PM
              </p>
              <p className="text-stone-500 pl-5.5">Sunday: By Special Appointment</p>
              <p className="flex items-center gap-2 pt-2">
                <Phone className="h-3.5 w-3.5 text-[#CBB8A1]" />
                +63 967 543 4304
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#CBB8A1]" />
                Door 1, 2nd Floor, Barrios Building, Quezon St, New Pandan, Panabo, 8105 Davao del Norte
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500">
          <p>© 2026 Halipa Dental. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <span className="hover:text-stone-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-stone-400 cursor-pointer">Terms of Service</span>
            <Link href="/staff/login">
                <span className="hover:text-stone-400 cursor-pointer">Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
