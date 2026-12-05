import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, Clock, Award, Star } from 'lucide-react';
import { Footer } from '@/components/Footer';
import Testimonial from '@/components/Testimonial';
import Image from 'next/image';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Location from "@/components/Location"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">

      <main className="flex-1">
          <Hero />
          <Testimonial />
          <About />
          <Location />
      </main>

      <Footer />
    </div>
  );
}

