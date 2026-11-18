'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Plus,
  User,
  RefreshCw,
  Inbox,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/client';

interface ScheduledAppointment {
  id: string;
  reference_number: string;
  patient_name: string;
  service_name: string;
  preferred_date: string;
  preferred_time: string;
  dentist_preference: string | null;
  status: string;
}

export default function StaffSchedulePage() {
  const [appointments, setAppointments] = React.useState<ScheduledAppointment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSchedule = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // 1. Fetch appointments ordered by schedule date
      const { data: apptData, error: apptErr } = await supabase
        .from('appointments')
        .select('*')
        .order('preferred_date', { ascending: true })
        .order('preferred_time', { ascending: true });

      if (apptErr) throw apptErr;

      // 2. Fetch patients
      const { data: patientData, error: patErr } = await supabase
        .from('patients')
        .select('id, full_name');

      if (patErr) throw patErr;

      const patientMap = new Map((patientData || []).map((p) => [p.id, p.full_name]));

      const mapped: ScheduledAppointment[] = (apptData || []).map((app) => ({
        id: app.id,
        reference_number: app.reference_number || 'N/A',
        patient_name: patientMap.get(app.patient_id) || 'Unknown Patient',
        service_name: app.service_name_snapshot || 'General Dentistry',
        preferred_date: app.preferred_date || 'Unspecified',
        preferred_time: app.preferred_time || 'Flexible',
        dentist_preference: app.dentist_preference || 'Any Available Clinician',
        status: app.status || 'pending',
      }));

      setAppointments(mapped);
    } catch (err: unknown) {
      console.error('Failed to fetch schedule:', err);
      setError('Could not retrieve appointment schedule from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  // Group appointments by date
  const groupedSchedule = React.useMemo(() => {
    const map = new Map<string, ScheduledAppointment[]>();
    appointments.forEach((item) => {
      const list = map.get(item.preferred_date) || [];
      list.push(item);
      map.set(item.preferred_date, list);
    });
    return Array.from(map.entries());
  }, [appointments]);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
        <div>
          <Badge variant="gold" className="mb-2">
            Operations
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#0E0D0C]">
            Clinic Appointment Schedule
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Booked patient time slots, attending dentists, and daily clinic calendar.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSchedule}
            disabled={loading}
            className="border-[#DDD0C1]"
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

      {/* Schedule Table / Groupings */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-stone-500 gap-2 bg-white rounded-sm border border-[#DDD0C1]">
          <RefreshCw className="h-6 w-6 animate-spin text-[#9B7F62]" />
          <p className="text-xs">Loading clinic schedule from database...</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center p-6 bg-white rounded-sm border border-[#DDD0C1]">
          <div className="h-12 w-12 rounded-full bg-[#FAF8F5] border border-[#ECE3D8] flex items-center justify-center mb-3">
            <Inbox className="h-6 w-6 text-stone-400" />
          </div>
          <h3 className="font-serif text-sm font-semibold text-[#0E0D0C]">
            No Scheduled Appointments in Database
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mt-1 mb-4 leading-relaxed">
            There are currently no appointments booked in the database. When patients schedule a consultation, their dates and time slots will populate this calendar.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSchedule.map(([date, items]) => (
            <div
              key={date}
              className="rounded-sm border border-[#DDD0C1] bg-white overflow-hidden shadow-xs"
            >
              <div className="bg-[#FAF8F5] px-4 py-3 border-b border-[#ECE3D8] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#9B7F62]" />
                  <span className="font-serif text-sm font-semibold text-[#0E0D0C]">
                    {date}
                  </span>
                </div>
                <Badge variant="beige" className="text-[10px]">
                  {items.length} {items.length === 1 ? 'Booking' : 'Bookings'}
                </Badge>
              </div>

              <div className="divide-y divide-[#ECE3D8]">
                {items.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F5]/60 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="flex h-10 w-24 shrink-0 items-center justify-center rounded-sm bg-[#F5EFEB] text-[#0E0D0C] text-xs font-mono font-medium border border-[#DDD0C1]">
                        {appt.preferred_time || 'TBD'}
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-[#0E0D0C]">
                          {appt.patient_name}
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          {appt.service_name} · <span className="font-mono text-[#0E0D0C]">{appt.reference_number}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5 text-stone-600">
                        <User className="h-3.5 w-3.5 text-[#9B7F62]" />
                        <span>{appt.dentist_preference}</span>
                      </div>
                      <Badge
                        variant={appt.status.toLowerCase() === 'confirmed' ? 'gold' : 'beige'}
                        className="text-[10px] uppercase tracking-wider font-semibold"
                      >
                        {appt.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
