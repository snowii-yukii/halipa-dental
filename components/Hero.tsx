import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Star } from "lucide-react"
import clinic from '@/assets/clinic.jpg'
import { Badge } from "./ui/badge"

export default function Hero() {

    return (
        <section className="min-h-[75vh] mx-auto max-w-7xl py-4 md:py-8 px-4 sm:px-6 lg:px-8 grid grid-cols-1 items-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 fade flex flex-col">

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-center text-[#0E0D0C] font-normal max-w-4xl mx-auto leading-[1.1]">
              Halipa Dental Clinic
            </h1>

            <p className="mt-6 text-base sm:text-lg text-stone-600 font-light max-w-2xl mx-auto leading-relaxed text-center">
              Experience serene, bespoke dental healthcare designed with your comfort in mind. From advanced smile design to precision cleanings.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/main/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#0E0D0C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] hover:bg-[#1C1A18] active:scale-95 transition-all shadow-sm"
              >
                Book now
                <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
              </Link>
              <div className="flex items-center gap-1.5">
                4.9 <Star className="h-4 w-4 fill-amber-400 text-amber-400"/> Google Maps
              </div>
            </div>
          </div>
        </section>
    )
}