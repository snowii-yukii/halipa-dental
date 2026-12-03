import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, Clock, Award, Star } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import Page from "@/app/main/page"

export default function Home() {
  return (
    <>
      <Navbar />
      <Page />
    </>
    
  );
}

