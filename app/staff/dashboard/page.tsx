'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Users,
  Sparkles,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Inbox,
  Clipboard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/client';

interface AppointmentRecord {
  id: string;
  reference_number: string;
  service_name_snapshot: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
  dentist_preference?: string | null;
  patient_id?: string;
  patient_name?: string;
}

export default function StaffDashboardPage() {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [totalAppointments, setTotalAppointments] = React.useState(0);
  const [totalPatients, setTotalPatients] = React.useState(0);
  const [totalServices, setTotalServices] = React.useState(0);
  const [pendingCount, setPendingCount] = React.useState(0);
  const [recentAppointments, setRecentAppointments] = React.useState<AppointmentRecord[]>([]);

  const fetchDashboardData = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // 1. Fetch appointments
      const { data: apptData, error: apptErr } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (apptErr) throw apptErr;

      // 2. Fetch patients
      const { data: patientData, error: patErr } = await supabase
        .from('patients')
        .select('id, full_name, phone, email');

      if (patErr) throw patErr;

      // 3. Fetch active services count
      const { count: sCount, error: sErr } = await supabase
        .from('services')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      if (sErr) throw sErr;

      const patientMap = new Map((patientData || []).map((p) => [p.id, p.full_name]));

      const enrichedAppointments: AppointmentRecord[] = (apptData || []).map((app) => ({
        id: app.id,
        reference_number: app.reference_number || 'N/A',
        service_name_snapshot: app.service_name_snapshot || 'General Dentistry',
        preferred_date: app.preferred_date || 'Not specified',
        preferred_time: app.preferred_time || '',
        status: app.status || 'pending',
        dentist_preference: app.dentist_preference,
        patient_id: app.patient_id,
        patient_name: patientMap.get(app.patient_id) || 'Unknown Patient',
      }));

      setTotalAppointments(enrichedAppointments.length);
      setTotalPatients(patientData ? patientData.length : 0);
      setTotalServices(sCount ?? 0);
      setPendingCount(
        enrichedAppointments.filter((a) => a.status.toLowerCase() === 'pending').length
      );
      setRecentAppointments(enrichedAppointments.slice(0, 5));
    } catch (err: unknown) {
      console.error('Failed to load dashboard data:', err);
      setError('Unable to retrieve database records. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
        <div>
          <Badge variant="gold" className="mb-2">
            Operations Center
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#0E0D0C]">
            Clinic Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Real-time database metrics, bookings queue, and patient activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            disabled={loading}
            className="border-[#DDD0C1] hover:border-[#9B7F62]"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 text-[#9B7F62] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-sm bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <p>{error}</p>
        </div>
      )}

      {/* Metric Cards - Computed from Live Database */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="rounded-sm border border-[#DDD0C1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
              Total Appointments
            </span>
            <div className="p-2 rounded-sm bg-[#F5EFEB] text-[#9B7F62]">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-[#0E0D0C]">
              {loading ? '-' : totalAppointments}
            </span>
            <span className="text-xs text-stone-500 font-medium">in database</span>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            {pendingCount} pending confirmation
          </p>
        </div>

        <div className="rounded-sm border border-[#DDD0C1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
              Registered Patients
            </span>
            <div className="p-2 rounded-sm bg-[#F5EFEB] text-[#9B7F62]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-[#0E0D0C]">
              {loading ? '-' : totalPatients}
            </span>
            <span className="text-xs text-stone-500 font-medium">records</span>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            Verified patients
          </p>
        </div>

        <div className="rounded-sm border border-[#DDD0C1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
              Active Services
            </span>
            <div className="p-2 rounded-sm bg-[#F5EFEB] text-[#9B7F62]">
              <Clipboard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-[#0E0D0C]">
              {loading ? '-' : totalServices}
            </span>
            <span className="text-xs text-[#9B7F62] font-medium">treatments</span>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            Live catalog
          </p>
        </div>

        <div className="rounded-sm border border-[#DDD0C1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
              Review Queue
            </span>
            <div className="p-2 rounded-sm bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-[#0E0D0C]">
              {loading ? '-' : pendingCount}
            </span>
            <span className="text-xs text-amber-700 font-medium">action needed</span>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            Awaiting staff confirmation
          </p>
        </div>
      </div>

      {/* Main Grid: Recent Appointments + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Real Appointments from DB */}
        <div className="lg:col-span-2 rounded-sm border border-[#DDD0C1] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#ECE3D8]">
            <div>
              <h2 className="font-serif text-lg font-medium text-[#0E0D0C]">
                Recent Appointments
              </h2>
              <p className="text-xs text-stone-500">
                Latest bookings
              </p>
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-xs text-[#7C644C] hover:text-[#0E0D0C]"
            >
              <Link href="/staff/appointments">
                View All <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-stone-400 gap-2">
              <RefreshCw className="h-6 w-6 animate-spin text-[#9B7F62]" />
              <p className="text-xs">Loading appointments from database...</p>
            </div>
          ) : recentAppointments.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center px-4">
              <div className="h-12 w-12 rounded-full bg-[#FAF8F5] border border-[#ECE3D8] flex items-center justify-center mb-3">
                <Inbox className="h-6 w-6 text-stone-400" />
              </div>
              <h3 className="font-serif text-sm font-semibold text-[#0E0D0C]">
                No Appointments in Database
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mt-1 mb-4 leading-relaxed">
                There are currently no appointment records stored in the database. When patients submit bookings through the portal, they will automatically appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECE3D8]">
              {recentAppointments.map((app) => (
                <div
                  key={app.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF8F5]/60 px-2 rounded-xs transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#F5EFEB] text-[#0E0D0C] text-[11px] font-mono border border-[#DDD0C1]">
                      {app.reference_number.slice(-4)}
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-[#0E0D0C]">
                        {app.patient_name}
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        {app.service_name_snapshot} {app.dentist_preference ? `· ${app.dentist_preference}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right text-[11px]">
                      <div className="font-medium text-[#0E0D0C]">{app.preferred_date}</div>
                      <div className="text-stone-500">{app.preferred_time}</div>
                    </div>
                    <Badge
                      variant={app.status.toLowerCase() === 'confirmed' ? 'gold' : 'beige'}
                      className="text-[10px] uppercase tracking-wider font-semibold"
                    >
                      {app.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Quick Navigation & Clinic Status */}
        <div className="space-y-6">
          <div className="rounded-sm border border-[#DDD0C1] bg-white p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-lg font-medium text-[#0E0D0C]">
              Staff Quick Actions
            </h2>
            <div className="space-y-2">
              <Link
                href="/staff/appointments"
                className="flex items-center justify-between p-3 rounded-sm bg-[#FAF8F5] border border-[#ECE3D8] hover:border-[#9B7F62] hover:bg-[#F5EFEB] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-[#9B7F62]" />
                  <span className="text-xs font-medium text-[#0E0D0C]">
                    Manage Appointments
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-[#0E0D0C]" />
              </Link>

              <Link
                href="/staff/patients"
                className="flex items-center justify-between p-3 rounded-sm bg-[#FAF8F5] border border-[#ECE3D8] hover:border-[#9B7F62] hover:bg-[#F5EFEB] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-[#9B7F62]" />
                  <span className="text-xs font-medium text-[#0E0D0C]">
                    Lookup Patient Record
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-[#0E0D0C]" />
              </Link>

              <Link
                href="/staff/services"
                className="flex items-center justify-between p-3 rounded-sm bg-[#FAF8F5] border border-[#ECE3D8] hover:border-[#9B7F62] hover:bg-[#F5EFEB] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Clipboard className="h-4 w-4 text-[#9B7F62]" />
                  <span className="text-xs font-medium text-[#0E0D0C]">
                    Service &amp; Price List
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-[#0E0D0C]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
