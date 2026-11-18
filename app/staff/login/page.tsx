'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export default function StaffLoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError('Invalid email or password. Please verify your credentials.');
        setLoading(false);
        return;
      }

      router.replace('/staff/dashboard');
      router.refresh();
    } catch (err: unknown) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  }

  return (
    <>
    <Navbar />
    <main className="flex flex-col justify-between bg-[#FAF8F5] text-[#0E0D0C]">
      <div className="flex justify-center px-4 sm:px-6 py-28">
        <div className="w-full max-w-md bg-white border border-[#DDD0C1] rounded-sm p-8 sm:p-10 shadow-sm">
          {/* Brand & Portal Header */}
          <div className="text-center mb-8">
            <Badge variant="gold" className="mb-3 px-3 py-1">
              Staff & Clinician Portal
            </Badge>

            <Link href="/" className="group block mb-10">
              <h1 className="font-serif text-2xl sm:text-3xl tracking-[0.15em] font-medium text-[#0E0D0C] uppercase transition-colors group-hover:text-[#9B7F62]">
                Halipa Dental
              </h1>
            </Link>

            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <div className="flex items-start gap-3 p-3.5 rounded-sm bg-rose-50/80 border border-rose-200 text-rose-900 text-xs">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <div>
                <div className='flex items-center justify-between'>
                  <Label htmlFor="staff-email">Staff Email Address</Label>
                </div>
                <div className="relative">
                  <Input
                    id="staff-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    placeholder="doctor@halipadental.com"
                    className="pl-10"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="staff-password" className="mb-0">
                    Password
                  </Label>
                </div>
                <div className="relative">
                  <Input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    className="pl-10 pr-10"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-3 p-0.5 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full h-12 text-xs uppercase tracking-[0.2em] font-semibold bg-[#0E0D0C] text-[#FAF8F5] hover:bg-[#1C1A18] cursor-pointer shadow-sm transition-all"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Authenticating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign in
                    <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </main>
    <Footer />
    </>
  );
}
