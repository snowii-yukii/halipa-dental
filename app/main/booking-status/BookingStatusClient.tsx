'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Clock3,
  XCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Printer,
  CalendarPlus,
  RefreshCw,
  FileText
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/client';
import { cn } from '@/lib/utils';

interface AppointmentRecord {
  id: string;
  patient_id: string;
  service_id?: string;
  reference_number: string;
  service_name_snapshot: string;
  duration_minutes_snapshot?: number;
  price_snapshot?: number;
  starts_at?: string;
  ends_at?: string;
  preferred_date?: string;
  preferred_time?: string;
  dentist_preference?: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | string;
  created_at?: string;
  patient?: {
    id: string;
    full_name: string;
    phone: string;
    email: string;
  };
}

export default function BookingStatusClient() {
  const searchParams = useSearchParams();
  const initialName = searchParams.get('name') || '';
  const initialRef = searchParams.get('ref') || '';

  const [searchQuery, setSearchQuery] = React.useState(initialName || initialRef);
  const [isSearching, setIsSearching] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [appointments, setAppointments] = React.useState<AppointmentRecord[]>([]);
  const [searchError, setSearchError] = React.useState<string | null>(null);

  // Execute search by patient name (or reference number)
  const handleSearch = React.useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const supabase = createClient();

      // Step 1: Find patients matching the query name
      const { data: matchedPatients, error: patientErr } = await supabase
        .from('patients')
        .select('id, full_name, phone, email')
        .ilike('full_name', `%${trimmed}%`);

      if (patientErr) {
        console.warn('Patient query warning:', patientErr.message);
      }

      const patientIds = matchedPatients ? matchedPatients.map((p) => p.id) : [];

      // Step 2: Query appointments for those patient IDs OR matching reference number
      let apptQuery = supabase.from('appointments').select('*');

      if (patientIds.length > 0) {
        apptQuery = apptQuery.or(
          `patient_id.in.(${patientIds.join(',')}),reference_number.ilike.%${trimmed}%`
        );
      } else {
        apptQuery = apptQuery.ilike('reference_number', `%${trimmed}%`);
      }

      const { data: apptData, error: apptErr } = await apptQuery.order('created_at', {
        ascending: false,
      });

      if (apptErr) {
        throw apptErr;
      }

      // Map patient info to each appointment
      const enriched: AppointmentRecord[] = (apptData || []).map((appt) => {
        const foundPatient = matchedPatients?.find((p) => p.id === appt.patient_id);
        return {
          ...appt,
          patient: foundPatient,
        };
      });

      setAppointments(enriched);
    } catch (err: unknown) {
      console.error('Status search error:', err);
      const msg = err instanceof Error ? err.message : 'Unable to retrieve status. Please try again.';
      setSearchError(msg);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Trigger search on mount if initial query param provided
  React.useEffect(() => {
    if (initialName || initialRef) {
      handleSearch(initialName || initialRef);
    }
  }, [initialName, initialRef, handleSearch]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  // Generate .ics calendar event
  const downloadCalendarEvent = (appt: AppointmentRecord) => {
    const startStr = appt.starts_at || new Date().toISOString();
    const endStr = appt.ends_at || new Date(Date.now() + 60 * 60000).toISOString();

    const formatCalDate = (iso: string) =>
      iso.replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Halipa Dental//Appointment Booking//EN',
      'BEGIN:VEVENT',
      `UID:${appt.reference_number}@halipadental.com`,
      `DTSTAMP:${formatCalDate(new Date().toISOString())}`,
      `DTSTART:${formatCalDate(startStr)}`,
      `DTEND:${formatCalDate(endStr)}`,
      `SUMMARY:Halipa Dental - ${appt.service_name_snapshot}`,
      `DESCRIPTION:Appointment Reference: ${appt.reference_number}\\nSpecialist: ${appt.dentist_preference || 'Specialist Assigned'}\\nStatus: ${appt.status}`,
      'LOCATION:Suite 400, Halipa Medical Plaza',
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `HalipaDental_${appt.reference_number}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: string) => {
    const normalized = (status || 'pending').toLowerCase();
    switch (normalized) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Confirmed Visit
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-stone-600" />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200">
            <XCircle className="h-3.5 w-3.5 text-rose-600" />
            Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#F5EFEB] text-[#7C644C] border border-[#DDD0C1]">
            <Clock3 className="h-3.5 w-3.5 text-[#9B7F62]" />
            Pending Review
          </span>
        );
    }
  };

  const getTimelineStep = (status: string) => {
    const s = (status || 'pending').toLowerCase();
    if (s === 'completed') return 4;
    if (s === 'confirmed') return 3;
    if (s === 'cancelled') return 0;
    return 2; // pending review
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="gold" className="mb-3 px-3 py-1">
          Concierge Verification
        </Badge>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#0E0D0C] font-normal">
          Check Booking Status
        </h1>
        <p className="mt-3 text-sm sm:text-base text-stone-600 font-light leading-relaxed">
          Search with your full name to view live reservation updates, assigned specialists, and consultation schedules.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="max-w-xl mx-auto mb-12">
        <form onSubmit={onSubmit} className="relative flex items-center shadow-sm">
          <div className="relative flex-1">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter your full name (e.g. Eleanor Vance)..."
              className="h-13 pl-11 pr-4 bg-white border-[#DDD0C1] text-sm text-[#0E0D0C] placeholder:text-stone-400 focus:border-[#0E0D0C] rounded-sm"
              required
            />
            <Search className="absolute left-3.5 top-4 h-4.5 w-4.5 text-stone-400" />
          </div>
          <Button
            type="submit"
            disabled={isSearching}
            className="h-13 px-6 sm:px-8 text-xs uppercase tracking-[0.15em] font-semibold bg-[#0E0D0C] text-[#FAF8F5] hover:bg-[#1C1A18] ml-2 shrink-0 cursor-pointer"
          >
            {isSearching ? (
              <RefreshCw className="h-4 w-4 animate-spin text-[#CBB8A1]" />
            ) : (
              'Search'
            )}
          </Button>
        </form>

        <p className="mt-2.5 text-center text-xs text-stone-400">
          Tip: You can search by your full name or reference code (e.g. <span className="font-mono text-stone-600">HLP-XXXX</span>)
        </p>
      </div>

      {/* Search Error Notice */}
      {searchError && (
        <div className="max-w-2xl mx-auto mb-8 p-4 bg-amber-50/80 border border-amber-200 rounded-sm flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to complete search</p>
            <p className="text-amber-800 font-light mt-0.5">{searchError}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isSearching && (
        <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
          <div className="h-40 bg-stone-100 rounded-sm border border-stone-200" />
          <div className="h-40 bg-stone-100 rounded-sm border border-stone-200" />
        </div>
      )}

      {/* Results Section */}
      {!isSearching && hasSearched && appointments.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-center justify-between pb-3 border-b border-[#ECE3D8]">
            <span className="text-xs uppercase tracking-[0.2em] text-[#9B7F62] font-semibold">
              Found {appointments.length} Reservation{appointments.length > 1 ? 's' : ''}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSearch(searchQuery)}
              className="text-xs h-8"
            >
              <RefreshCw className="h-3 w-3 mr-1 text-[#9B7F62]" /> Refresh
            </Button>
          </div>

          {appointments.map((appt) => {
            const step = getTimelineStep(appt.status);
            const formattedPrice =
              appt.price_snapshot && !isNaN(Number(appt.price_snapshot))
                ? Number(appt.price_snapshot).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : null;

            return (
              <div
                key={appt.id || appt.reference_number}
                className="bg-white border border-[#DDD0C1] rounded-sm p-6 sm:p-8 shadow-sm transition-all hover:border-[#0E0D0C]"
              >
                {/* Top Bar: Status & Reference */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
                  <div className="flex items-center gap-3">
                    {getStatusBadge(appt.status)}
                    <span className="text-xs text-stone-400 font-light">
                      Ref: <strong className="font-mono text-stone-800">{appt.reference_number}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadCalendarEvent(appt)}
                      className="h-8 text-xs uppercase tracking-wider"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 mr-1.5 text-[#9B7F62]" />
                      Add to Calendar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.print()}
                      className="h-8 text-xs uppercase tracking-wider text-stone-600"
                    >
                      <Printer className="h-3.5 w-3.5 mr-1" />
                      Print
                    </Button>
                  </div>
                </div>

                {/* Visual Booking Timeline */}
                {appt.status.toLowerCase() !== 'cancelled' && (
                  <div className="py-6 border-b border-[#ECE3D8]">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 block mb-4">
                      Reservation Progress
                    </span>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="space-y-1.5">
                        <div
                          className={cn(
                            'h-1.5 rounded-full',
                            step >= 1 ? 'bg-[#0E0D0C]' : 'bg-stone-200'
                          )}
                        />
                        <span className="text-[11px] font-medium text-stone-700 block">
                          1. Requested
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div
                          className={cn(
                            'h-1.5 rounded-full',
                            step >= 2 ? 'bg-[#0E0D0C]' : 'bg-stone-200'
                          )}
                        />
                        <span className="text-[11px] font-medium text-stone-700 block">
                          2. Verification
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div
                          className={cn(
                            'h-1.5 rounded-full',
                            step >= 3 ? 'bg-[#0E0D0C]' : 'bg-stone-200'
                          )}
                        />
                        <span className="text-[11px] font-medium text-stone-700 block">
                          3. Confirmed
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div
                          className={cn(
                            'h-1.5 rounded-full',
                            step >= 4 ? 'bg-[#0E0D0C]' : 'bg-stone-200'
                          )}
                        />
                        <span className="text-[11px] font-medium text-stone-700 block">
                          4. Visit Ready
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 text-xs">
                  {/* Left: Treatment & Timing */}
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                        Treatment / Procedure
                      </span>
                      <h3 className="font-serif text-lg font-medium text-[#0E0D0C] mt-0.5">
                        {appt.service_name_snapshot}
                      </h3>
                      {appt.duration_minutes_snapshot && (
                        <p className="text-stone-500 text-[11px] mt-0.5 flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#9B7F62]" />
                          Estimated duration: ~{appt.duration_minutes_snapshot} mins
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                        Scheduled Schedule
                      </span>
                      <p className="text-sm font-semibold text-[#0E0D0C] mt-0.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#9B7F62]" />
                        {appt.preferred_date ||
                          (appt.starts_at ? appt.starts_at.split('T')[0] : 'Scheduled')}
                        {' • '}
                        {appt.preferred_time ||
                          (appt.starts_at
                            ? new Date(appt.starts_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Time Pending')}
                      </p>
                    </div>

                    {appt.dentist_preference && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                          Assigned Care Specialist
                        </span>
                        <p className="text-stone-800 font-medium mt-0.5">
                          {appt.dentist_preference}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right: Patient & Payment Snapshot */}
                  <div className="space-y-4 bg-[#FAF8F5] p-4 rounded-sm border border-[#ECE3D8]">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                        Patient Information
                      </span>
                      <p className="text-sm font-semibold text-[#0E0D0C] mt-0.5">
                        {appt.patient?.full_name || searchQuery}
                      </p>
                      {appt.patient?.phone && (
                        <p className="text-stone-600 text-[11px] mt-0.5 flex items-center gap-1.5">
                          <Phone className="h-3 w-3 text-[#9B7F62]" /> {appt.patient.phone}
                        </p>
                      )}
                      {appt.patient?.email && (
                        <p className="text-stone-600 text-[11px] flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-[#9B7F62]" /> {appt.patient.email}
                        </p>
                      )}
                    </div>

                    {formattedPrice && (
                      <div className="pt-3 border-t border-[#ECE3D8]">
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                          Treatment Rate Guide
                        </span>
                        <span className="text-base font-bold text-[#0E0D0C]">
                          ₱{formattedPrice}
                        </span>
                      </div>
                    )}

                    {appt.notes && (
                      <div className="pt-3 border-t border-[#ECE3D8]">
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                          Notes / Requests
                        </span>
                        <p className="text-stone-600 font-light mt-0.5 whitespace-pre-line text-[11px]">
                          {appt.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer concierge note */}
                <div className="mt-6 pt-4 border-t border-[#ECE3D8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-500">
                  <span className="text-stone-400 text-[11px] ml-auto">
                    To reschedule, call concierge: <strong className="text-stone-700">+1 (555) 728-1920</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Not Found State */}
      {!isSearching && hasSearched && appointments.length === 0 && (
        <div className="max-w-xl mx-auto text-center bg-white border border-[#DDD0C1] rounded-sm p-8 sm:p-12 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] border border-[#DDD0C1] text-stone-400 mb-5">
            <User className="h-6 w-6 text-stone-500" />
          </div>
          <h3 className="font-serif text-xl sm:text-2xl text-[#0E0D0C] mb-2">
            No Records Found
          </h3>
          <p className="text-sm text-stone-600 font-light mb-6">
            We couldn’t find an active reservation for <strong className="font-medium text-[#0E0D0C]">"{searchQuery}"</strong>. Please check your spelling or contact our reception.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Button
              variant="default"
              onClick={() => setSearchQuery('')}
              className="text-xs uppercase tracking-wider font-semibold"
            >
              Try Another Name
            </Button>
            <Link
              href="/book"
              className="inline-flex items-center justify-center rounded-sm border border-[#DDD0C1] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0E0D0C] hover:bg-[#F5EFEB] transition-all"
            >
              Book an Appointment
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
