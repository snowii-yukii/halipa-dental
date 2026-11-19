'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  Inbox,
  Check,
  XCircle,
  ShieldAlert,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/client';

interface AppointmentRow {
  id: string;
  reference_number: string;
  patient_name: string;
  patient_phone: string;
  patient_email: string;
  service_name_snapshot: string;
  preferred_date: string;
  preferred_time: string;
  dentist_preference: string | null;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function StaffAppointmentsPage() {
  const [appointments, setAppointments] = React.useState<AppointmentRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [search, setSearch] = React.useState('');

  const fetchAppointments = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // 1. Query appointments
      const { data: apptData, error: apptErr } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (apptErr) throw apptErr;

      // 2. Query patients
      const { data: patientData, error: patErr } = await supabase
        .from('patients')
        .select('id, full_name, phone, email');

      if (patErr) throw patErr;

      const patientMap = new Map((patientData || []).map((p) => [p.id, p]));

      const mapped: AppointmentRow[] = (apptData || []).map((app) => {
        const patient = patientMap.get(app.patient_id);
        return {
          id: app.id,
          reference_number: app.reference_number || 'N/A',
          patient_name: patient?.full_name || 'Walk-in / Unknown',
          patient_phone: patient?.phone || '-',
          patient_email: patient?.email || '-',
          service_name_snapshot: app.service_name_snapshot || 'Consultation',
          preferred_date: app.preferred_date || 'TBD',
          preferred_time: app.preferred_time || '',
          dentist_preference: app.dentist_preference,
          notes: app.notes,
          status: app.status || 'pending',
          created_at: app.created_at || '',
        };
      });

      setAppointments(mapped);
    } catch (err: unknown) {
      console.error('Failed to fetch appointments:', err);
      setError('Could not retrieve appointments from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  async function handleUpdateStatus(id: string, newStatus: string) {
    setUpdatingId(id);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await fetch('/api/appointments/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          status: newStatus,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to update appointment in database.');
      }

      // Successfully updated in the database
      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
      );
      setActionSuccess(`Appointment status successfully updated to "${newStatus}" in the database.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Database update failed.';
      console.error('Status update failed:', err);
      setActionError(msg);
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredAppointments = appointments.filter((app) => {
    const matchesFilter =
      filter === 'all' ? true : app.status.toLowerCase() === filter.toLowerCase();
    const matchesSearch =
      app.patient_name.toLowerCase().includes(search.toLowerCase()) ||
      app.reference_number.toLowerCase().includes(search.toLowerCase()) ||
      app.service_name_snapshot.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
        <div>
          <Badge variant="gold" className="mb-2">
            Clinical Records
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#0E0D0C]">
            Appointments Queue
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Confirm patient visits and update treatment statuses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAppointments}
            disabled={loading}
            className="border-[#DDD0C1]"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 text-[#9B7F62] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button asChild variant="luxe" size="sm">
            <Link href="/main/book" target="_blank">
              <Plus className="h-3.5 w-3.5 mr-1" />
              New Appointment
            </Link>
          </Button>
        </div>
      </div>

      {/* Success Notification */}
      {actionSuccess && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
          <button
            onClick={() => setActionSuccess(null)}
            className="text-emerald-700 hover:text-emerald-900 font-medium cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* RLS / Permission Error Alert */}
      {actionError && (
        <div className="p-4 rounded-sm bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-semibold text-rose-900">Database Update Blocked by Row Level Security</h4>
              <p className="text-rose-800 leading-relaxed">{actionError}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-xs border border-rose-200 text-stone-700 space-y-2">
            <p className="font-medium text-[11px] text-stone-900">
              To allow staff to update appointments in Supabase, run this in your Supabase SQL Editor:
            </p>
            <pre className="p-2.5 bg-stone-900 text-stone-100 rounded text-[11px] font-mono overflow-x-auto selection:bg-stone-700">
{`GRANT UPDATE ON TABLE public.appointments TO anon, authenticated;

CREATE POLICY "Allow update for appointments"
ON public.appointments
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);`}
            </pre>
            <p className="text-[11px] text-stone-500">
              Or add your <code className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded">SUPABASE_SERVICE_ROLE_KEY</code> to <code className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded">.env.local</code> to allow server-side administration.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-sm bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <p>{error}</p>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-sm border border-[#DDD0C1] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <Input
            placeholder="Search by patient name, reference number, or treatment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-[#ECE3D8] text-xs"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium uppercase tracking-[0.15em] rounded-sm transition-all cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-[#0E0D0C] text-[#FAF8F5]'
                  : 'bg-[#F5EFEB] text-stone-600 hover:text-[#0E0D0C]'
              }`}
            >
              {tab === 'all' ? `All (${appointments.length})` : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments Table */}
      <div className="rounded-sm border border-[#DDD0C1] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#ECE3D8] text-[10px] uppercase tracking-[0.2em] font-medium text-[#7C644C]">
              <tr>
                <th className="py-3.5 px-4">Ref #</th>
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Treatment</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE3D8]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="h-5 w-5 animate-spin text-[#9B7F62]" />
                      <span>Loading database appointments...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <Inbox className="h-8 w-8 text-stone-300" />
                      <p className="font-serif text-sm font-semibold text-[#0E0D0C]">
                        No Appointments Found
                      </p>
                      <p className="text-xs text-stone-500">
                        {appointments.length === 0
                          ? 'There are no appointment records in the database yet.'
                          : 'No appointments match your current filter or search criteria.'}
                      </p>
                      {appointments.length === 0 && (
                        <Button asChild variant="outline" size="sm" className="mt-2 border-[#DDD0C1]">
                          <Link href="/main/book" target="_blank">
                            <Plus className="h-3.5 w-3.5 mr-1" />
                            Book Appointment
                          </Link>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                    <td className="py-4 px-4 font-mono font-medium text-[#0E0D0C]">
                      {app.reference_number}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#0E0D0C]">
                        {app.patient_name}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {app.patient_phone} {app.patient_email !== '-' ? `· ${app.patient_email}` : ''}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-stone-700 font-medium">
                        {app.service_name_snapshot}
                      </div>
                      {app.dentist_preference && (
                        <div className="text-[11px] text-[#9B7F62]">
                          Prefers: {app.dentist_preference}
                        </div>
                      )}
                      {app.notes && (
                        <div className="text-[11px] text-stone-400 italic max-w-xs truncate">
                          &ldquo;{app.notes}&rdquo;
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-[#0E0D0C] font-medium">
                        {app.preferred_date}
                      </div>
                      <div className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3 text-[#9B7F62]" />
                        {app.preferred_time || 'Flexible'}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge
                        variant={
                          app.status.toLowerCase() === 'confirmed'
                            ? 'gold'
                            : app.status.toLowerCase() === 'completed'
                            ? 'default'
                            : 'beige'
                        }
                        className="text-[10px] uppercase tracking-wider font-semibold"
                      >
                        {app.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        {/* Status Select dropdown */}
                        <select
                          disabled={updatingId === app.id}
                          value={app.status.toLowerCase()}
                          onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                          className="h-7 px-2 text-xs bg-white border border-[#DDD0C1] rounded-sm text-[#0E0D0C] focus:outline-none focus:border-[#9B7F62] cursor-pointer disabled:opacity-50"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {/* Quick Action Button */}
                        {app.status.toLowerCase() === 'pending' && (
                          <Button
                            variant="luxe"
                            size="sm"
                            disabled={updatingId === app.id}
                            onClick={() => handleUpdateStatus(app.id, 'confirmed')}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            {updatingId === app.id ? (
                              <RefreshCw className="h-3 w-3 animate-spin" />
                            ) : (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                Confirm
                              </>
                            )}
                          </Button>
                        )}
                        {app.status.toLowerCase() === 'confirmed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingId === app.id}
                            onClick={() => handleUpdateStatus(app.id, 'completed')}
                            className="h-7 px-2.5 text-[11px] border-[#DDD0C1]"
                          >
                            {updatingId === app.id ? (
                              <RefreshCw className="h-3 w-3 animate-spin" />
                            ) : (
                              'Complete'
                            )}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
