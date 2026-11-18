'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  User,
  Phone,
  Mail,
  FileText,
  HeartHandshake,
  Check,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DatePicker } from '@/components/booking/DatePicker';
import { TimePicker } from '@/components/booking/TimePicker';
import { createClient } from '@/lib/client';
import { cn } from '@/lib/utils';

interface DatabaseService {
  id: string;
  name: string;
  description?: string;
  duration_minutes?: number;
  price?: number;
  is_active?: boolean;
}

export default function BookingForm() {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service');

  // Form states
  const [fullName, setFullName] = React.useState('');
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [emailAddress, setEmailAddress] = React.useState('');
  const [selectedServices, setSelectedServices] = React.useState<string[]>([]);
  const [selectedDate, setSelectedDate] = React.useState('');
  const [selectedTime, setSelectedTime] = React.useState('');
  const [dentistPreference, setDentistPreference] = React.useState('Any Available Specialist');
  const [patientNotes, setPatientNotes] = React.useState('');
  const [dbServices, setDbServices] = React.useState<DatabaseService[]>([]);
  const [isLoadingServices, setIsLoadingServices] = React.useState(true);

  // Load actual active services from Supabase
  React.useEffect(() => {
    async function fetchDbServices() {
      setIsLoadingServices(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('name', { ascending: true });

        if (!error && data && data.length > 0) {
          setDbServices(data);
        }
      } catch (err) {
        console.warn('Could not load services from the database:', err);
      } finally {
        setIsLoadingServices(false);
      }
    }
    fetchDbServices();
  }, []);

  // Status states
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [bookingConfirmed, setBookingConfirmed] = React.useState(false);
  const [bookingRefNumber, setBookingRefNumber] = React.useState('');
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  // Initialize preselected service from URL query params once services load
  React.useEffect(() => {
    if (preselectedService && dbServices.length > 0) {
      const match = dbServices.find(
        (s) => s.name.toLowerCase() === preselectedService.toLowerCase()
      );
      if (match) {
        setSelectedServices([match.name]);
      } else {
        setSelectedServices([preselectedService]);
      }
    }
  }, [preselectedService, dbServices]);

  // Set default preferred date to tomorrow
  React.useEffect(() => {
    if (!selectedDate) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      setSelectedDate(`${yyyy}-${mm}-${dd}`);
    }
    if (!selectedTime) {
      setSelectedTime('10:00 AM');
    }
  }, [selectedDate, selectedTime]);

  const toggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (selectedServices.length === 0) {
      setSubmitError('Please select at least one treatment or consultation service.');
      return;
    }
    if (!selectedDate) {
      setSubmitError('Please select your preferred appointment date.');
      return;
    }
    if (!selectedTime) {
      setSubmitError('Please choose your preferred time slot.');
      return;
    }

    setIsSubmitting(true);

    const refCode = `HLP-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const supabase = createClient();
      
      // 1. Create patient record
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .insert({
          full_name: fullName,
          phone: phoneNumber,
          email: emailAddress,
        })
        .select('id')
        .single();

      if (patientError) {
        throw patientError;
      }

      // 2. Resolve service from DB
      const matchedService =
        dbServices.find((s) => selectedServices.includes(s.name)) ||
        dbServices[0];

      if (!matchedService) {
        throw new Error('Service details not found. Please refresh and select a treatment.');
      }

      // 3. Compute starts_at and ends_at ISO timestamps
      const [year, month, day] = selectedDate.split('-').map(Number);
      const [timePart, modifier] = selectedTime.split(' ');
      const [initialHours, minutes] = timePart.split(':').map(Number);
      let hours = initialHours;

      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      const startDate = new Date(year, month - 1, day, hours, minutes, 0);
      const startsAtISO = startDate.toISOString();
      const durationMin = matchedService.duration_minutes || 60;
      const endDate = new Date(startDate.getTime() + durationMin * 60000);
      const endsAtISO = endDate.toISOString();

      const combinedNotes =
        selectedServices.length > 1
          ? `Selected Treatments: ${selectedServices.join(', ')}${patientNotes ? `\n\nPatient Notes: ${patientNotes}` : ''}`
          : patientNotes || null;

      // 4. Create appointment with all required table columns
      const { error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          patient_id: patient.id,
          service_id: matchedService.id,
          reference_number: refCode,
          service_name_snapshot: matchedService.name,
          duration_minutes_snapshot: durationMin,
          price_snapshot: matchedService.price ?? null,
          starts_at: startsAtISO,
          ends_at: endsAtISO,
          dentist_preference: dentistPreference,
          preferred_date: selectedDate,
          preferred_time: selectedTime,
          notes: combinedNotes,
          status: 'pending',
        });

      if (appointmentError) {
        throw appointmentError;
      }

      // Only show success if both inserts succeed
      setBookingRefNumber(refCode);
      setBookingConfirmed(true);

    } catch (err: unknown) {
      console.error('Booking failed:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unable to submit your booking. Please try again.';
      setSubmitError(errorMessage);
      alert(`Unable to submit your booking: ${errorMessage}`);

    } finally {
        setIsSubmitting(false);
    }
  }

  const resetForm = () => {
    setFullName('');
    setPhoneNumber('');
    setEmailAddress('');
    setSelectedServices([]);
    setPatientNotes('');
    setBookingConfirmed(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#0E0D0C] font-normal">
          Appointments
        </h1>
        <p className="mt-3 text-sm sm:text-base text-stone-600 font-light leading-relaxed">
          Reserve your private consultation at Halipa Dental. Enjoy dedicated attention, state-of-the-art diagnostics, and our signature serene ambiance.
        </p>
      </div>

      {bookingConfirmed ? (
        /* Confirmation Screen */
        <div className="max-w-2xl mx-auto bg-white border border-[#DDD0C1] rounded-sm p-8 sm:p-12 shadow-sm text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF8F5] border border-[#CBB8A1] text-[#9B7F62] mb-6">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="text-xs uppercase tracking-[0.25em] text-[#9B7F62] font-semibold block mb-2">
            Reservation Received
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#0E0D0C] mb-4">
            Thank You, {fullName || 'Valued Patient'}
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto mb-8 font-light">
            Our receptionist has received your appointment request and is preparing your private suite. A confirmation summary has been logged with reference:
          </p>

          <div className="bg-[#FAF8F5] border border-[#ECE3D8] rounded-sm p-6 mb-8 text-left space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-[#ECE3D8]">
              <span className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
                Reference Code
              </span>
              <span className="font-mono text-sm font-bold text-[#0E0D0C] bg-white px-2.5 py-1 rounded border border-[#DDD0C1]">
                {bookingRefNumber}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs pt-1">
              <div>
                <span className="text-stone-400 block font-medium uppercase tracking-wider text-[10px]">
                  Scheduled Date & Time
                </span>
                <span className="text-stone-800 font-semibold mt-0.5 block">
                  {selectedDate} at {selectedTime}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block font-medium uppercase tracking-wider text-[10px]">
                  Assigned Care
                </span>
                <span className="text-stone-800 font-semibold mt-0.5 block">
                  {dentistPreference}
                </span>
              </div>
            </div>
            <div className="pt-2">
              <span className="text-stone-400 block font-medium uppercase tracking-wider text-[10px]">
                Treatments Selected
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {selectedServices.map((svc) => (
                  <Badge key={svc} variant="beige" className="text-[11px]">
                    {svc}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/booking-status?name=${encodeURIComponent(fullName)}`}
              className="inline-flex items-center justify-center rounded-sm bg-[#0E0D0C] text-[#FAF8F5] px-6 py-2.5 text-xs tracking-wider uppercase font-semibold hover:bg-[#1C1A18] transition-colors"
            >
              Track Booking Status
            </Link>
            <Button
              variant="outline"
              onClick={resetForm}
              className="px-6 py-2.5 text-xs tracking-wider uppercase font-semibold"
            >
              Book Another Session
            </Button>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="px-6 py-2.5 text-xs tracking-wider uppercase font-semibold"
            >
              Print Confirmation
            </Button>
          </div>
        </div>
      ) : (
        /* 2-Column Booking Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Form */}
          <div className="lg:col-span-8 bg-white border border-[#DDD0C1] rounded-sm p-6 sm:p-8 lg:p-10 shadow-sm">
            <form onSubmit={handleBookingSubmit} className="space-y-10">
              {submitError && (
                <div className="flex items-center gap-3 p-4 rounded-sm bg-amber-50/60 border border-amber-200 text-amber-900 text-xs">
                  <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
                  <p>{submitError}</p>
                </div>
              )}

              {/* Step 1: Select Treatments */}
              <div className="space-y-4">
                <div className="border-b border-[#ECE3D8] pb-3">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#9B7F62] font-semibold block mb-1">
                    Step 1 of 3
                  </span>
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-base sm:text-lg font-medium text-[#0E0D0C]">
                      Treatment (Select all that apply)
                      <span className="text-[#9B7F62] font-bold ml-1">*</span>
                    </h2>
                    <span className="text-xs text-stone-500 font-medium">
                      {selectedServices.length} selected
                    </span>
                  </div>
                </div>

                {/* Simplified Clean Treatment Checklist from Database */}
                <div className="space-y-1 rounded-sm border border-[#ECE3D8] bg-white divide-y divide-[#ECE3D8]/60 p-2 sm:p-3">
                  {isLoadingServices ? (
                    <div className="py-6 text-center text-xs text-stone-400">
                      Loading treatments...
                    </div>
                  ) : dbServices.length === 0 ? (
                    <div className="py-6 text-center text-xs text-stone-500">
                      No treatments currently available.
                    </div>
                  ) : (
                    dbServices.map((treatment) => {
                      const isChecked = selectedServices.includes(treatment.name);
                      return (
                        <div
                          key={treatment.id}
                          onClick={() => toggleService(treatment.name)}
                          className={cn(
                            'flex items-center gap-3.5 px-3 py-3 rounded-sm cursor-pointer transition-colors select-none group',
                            isChecked ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/60'
                          )}
                        >
                          {/* Checkbox Icon matching screenshot style */}
                          <div
                            className={cn(
                              'h-4.5 w-4.5 shrink-0 rounded-[3px] border transition-all flex items-center justify-center',
                              isChecked
                                ? 'bg-[#0E0D0C] border-[#0E0D0C] text-white shadow-xs'
                                : 'border-stone-400 bg-white group-hover:border-[#0E0D0C]'
                            )}
                          >
                            {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>

                          {/* Title & 1-line Description with Duration */}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[#0E0D0C] group-hover:text-black leading-tight">
                              {treatment.name}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Step 2: Date & Time Selectors */}
              <div className="space-y-4">
                <div className="border-b border-[#ECE3D8] pb-3">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#9B7F62] font-semibold block">
                    Step 2 of 3
                  </span>
                  <h2 className="font-serif text-lg text-[#0E0D0C] font-medium">
                    Date & Preferred Schedule
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                  <div>
                    <Label>Preferred Date</Label>
                    <DatePicker
                      value={selectedDate}
                      onChange={(date) => setSelectedDate(date)}
                    />
                  </div>
                  <div>
                    <Label>Preferred Time Slot</Label>
                    <TimePicker
                      value={selectedTime}
                      onChange={(time) => setSelectedTime(time)}
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Patient Information */}
              <div className="space-y-4">
                <div className="border-b border-[#ECE3D8] pb-3">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#9B7F62] font-semibold block">
                    Step 3 of 3
                  </span>
                  <h2 className="font-serif text-lg text-[#0E0D0C] font-medium">
                    Personal Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="sm:col-span-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <div className="relative">
                      <Input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        placeholder="e.g. Eleanor Vance"
                        className="pl-9"
                      />
                      <User className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Input
                        id="phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        placeholder="+63 900 000 0000"
                        className="pl-9"
                      />
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        required
                        placeholder="eleanor@example.com"
                        className="pl-9"
                      />
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
                    </div>
                  </div>
                  
                  <div className="sm:col-span-2">
                    <Label htmlFor="dentist">Specialist / Doctor Preference</Label>
                    <select
                      id="dentist"
                      value={dentistPreference}
                      onChange={(e) => setDentistPreference(e.target.value)}
                      className="flex h-11 w-full rounded-sm border border-[#DDD0C1] bg-white px-3.5 py-2 text-sm text-[#1C1A18] focus:border-[#0E0D0C] focus:bg-[#FAF8F5] focus:outline-none focus:ring-1 focus:ring-[#0E0D0C] transition-colors"
                    >
                      <option value="Any Available Specialist">
                        Any Available Specialist (Recommended for earliest appointment)
                      </option>
                      <option value="Dr. Halipa - Lead Cosmetic & Aesthetic Dentist">
                        Dr. Halipa — Lead Cosmetic & Smile Artistry
                      </option>
                      <option value="Dr. S. Vance - Implantology & Restorative Surgery">
                        Dr. S. Vance — Implantology & Restorative Surgery
                      </option>
                      <option value="Dr. C. Cruz - Pediatric & Orthodontic Specialist">
                        Dr. C. Cruz — Orthodontics & Clear Aligners
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="notes">Notes or Medical Inquiries (Optional)</Label>
                    <div className="relative">
                      <textarea
                        id="notes"
                        rows={3}
                        value={patientNotes}
                        onChange={(e) => setPatientNotes(e.target.value)}
                        placeholder="Please share any existing dental concerns, tooth sensitivity, or special accommodations needed..."
                        className="flex w-full rounded-sm border border-[#DDD0C1] bg-white p-3 text-sm text-[#1C1A18] placeholder:text-stone-400 focus:border-[#0E0D0C] focus:bg-[#FAF8F5] focus:outline-none focus:ring-1 focus:ring-[#0E0D0C] transition-colors resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 border-t border-[#ECE3D8] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-stone-500">

                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-10 py-3 text-xs tracking-[0.2em] font-semibold uppercase bg-[#0E0D0C] text-[#FAF8F5] hover:bg-[#1C1A18] cursor-pointer"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Confirming...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Confirm Reservation
                      <ArrowRight className="h-3.5 w-3.5 text-[#CBB8A1]" />
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Right Column: Live Booking Summary & Concierge Guarantee */}
          <div className="lg:col-span-4 space-y-6">
            {/* Live Appointment Summary Card */}
            <div className="bg-[#FAF8F5] border border-[#DDD0C1] rounded-sm p-6 shadow-sm sticky top-28">
              <div className="flex items-center justify-between pb-3 border-b border-[#ECE3D8] mb-4">
                <span className="text-xs uppercase tracking-[0.2em] text-[#9B7F62] font-semibold">
                  Reservation Summary
                </span>
                <Sparkles className="h-4 w-4 text-[#CBB8A1]" />
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block">
                    Patient
                  </span>
                  <p className="text-sm font-semibold text-[#0E0D0C] mt-0.5">
                    {fullName || 'Guest Patient'}
                  </p>
                  {(phoneNumber || emailAddress) && (
                    <p className="text-stone-500 text-[11px] mt-0.5">
                      {[phoneNumber, emailAddress].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#ECE3D8]">
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block">
                    Schedule & Time
                  </span>
                  <p className="text-sm font-semibold text-[#0E0D0C] mt-0.5">
                    {selectedDate ? selectedDate : 'Date Pending'}
                  </p>
                  <p className="text-stone-600 text-[11px]">
                    {selectedTime ? `Slot: ${selectedTime}` : 'Time Slot Pending'}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#ECE3D8]">
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block">
                    Care Specialist
                  </span>
                  <p className="text-xs font-medium text-stone-800 mt-0.5">
                    {dentistPreference}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#ECE3D8]">
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-1">
                    Selected Treatments
                  </span>
                  {selectedServices.length > 0 ? (
                    <ul className="space-y-1.5">
                      {selectedServices.map((svc) => (
                        <li
                          key={svc}
                          className="flex items-start gap-1.5 text-xs text-stone-800 font-medium"
                        >
                          <Check className="h-3.5 w-3.5 text-[#9B7F62] shrink-0 mt-0.5" />
                          <span>{svc}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-stone-400 italic">No treatments selected yet</p>
                  )}
                </div>

                <div className="mt-4 p-3 bg-white rounded-sm border border-[#ECE3D8] text-[11px] text-stone-500">
                  <p>
                    Need immediate assistance or rescheduled booking? Contact our concierge at{' '}
                    <strong className="text-stone-800">+63 967 543 4304</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
