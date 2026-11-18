'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  Inbox,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/client';

interface ClinicService {
  id: string;
  name: string;
  duration_minutes: number | null;
  price: number | null;
  description: string | null;
  is_active: boolean;
  created_at?: string;
}

export default function StaffServicesPage() {
  const [services, setServices] = React.useState<ClinicService[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchServices = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: sErr } = await supabase
        .from('services')
        .select('*')
        .order('name', { ascending: true });

      if (sErr) throw sErr;

      setServices(data || []);
    } catch (err: unknown) {
      console.error('Failed to fetch services:', err);
      setError('Could not retrieve services catalog from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
        <div>
          <Badge variant="gold" className="mb-2">
            Clinical Catalog
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#0E0D0C]">
            Treatments &amp; Services
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Dental procedures and treatments retrieved directly from the database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchServices}
            disabled={loading}
            className="border-[#DDD0C1]"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 text-[#9B7F62] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button asChild variant="outline" size="sm" className="border-[#DDD0C1]">
            <Link href="/main/services" target="_blank">
              View Public Page
            </Link>
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-sm bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <p>{error}</p>
        </div>
      )}

      {/* Services Grid */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-stone-500 gap-2 bg-white rounded-sm border border-[#DDD0C1]">
          <RefreshCw className="h-6 w-6 animate-spin text-[#9B7F62]" />
          <p className="text-xs">Loading services from database...</p>
        </div>
      ) : services.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center p-6 bg-white rounded-sm border border-[#DDD0C1]">
          <div className="h-12 w-12 rounded-full bg-[#FAF8F5] border border-[#ECE3D8] flex items-center justify-center mb-3">
            <Inbox className="h-6 w-6 text-stone-400" />
          </div>
          <h3 className="font-serif text-sm font-semibold text-[#0E0D0C]">
            No Services Found in Database
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mt-1 leading-relaxed">
            There are currently no dental service records active in the database.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service) => {
            const formattedPrice =
              service.price !== null && !isNaN(Number(service.price))
                ? `₱${Number(service.price).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : 'Consultation required';

            return (
              <div
                key={service.id}
                className="rounded-sm border border-[#DDD0C1] bg-white p-5 shadow-xs flex flex-col justify-between hover:border-[#9B7F62] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7C644C] bg-[#F5EFEB] px-2 py-0.5 rounded-xs border border-[#ECE3D8]">
                      Database Record
                    </span>
                    <span className="text-xs font-semibold text-[#0E0D0C]">
                      {formattedPrice}
                    </span>
                  </div>

                  <h3 className="font-serif text-base font-semibold text-[#0E0D0C]">
                    {service.name}
                  </h3>
                  <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                    {service.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#ECE3D8] flex items-center justify-between text-xs text-stone-500">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#9B7F62]" />
                    <span>
                      {service.duration_minutes
                        ? `~${service.duration_minutes} mins`
                        : 'Duration variable'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {service.is_active ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-400">
                        <XCircle className="h-3.5 w-3.5" />
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
