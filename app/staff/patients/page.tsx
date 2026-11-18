'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Phone,
  Mail,
  Calendar,
  FileText,
  UserPlus,
  RefreshCw,
  Inbox,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/client';

interface PatientRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  totalVisits: number;
  lastVisit: string;
  createdAt: string;
}

export default function StaffPatientsPage() {
  const [patients, setPatients] = React.useState<PatientRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');

  const fetchPatients = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // 1. Fetch patients
      const { data: patientData, error: patErr } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false });

      if (patErr) throw patErr;

      // 2. Fetch appointments to calculate visits and last visit date
      const { data: apptData, error: apptErr } = await supabase
        .from('appointments')
        .select('id, patient_id, preferred_date, created_at');

      if (apptErr) throw apptErr;

      const apptsByPatient = new Map<string, Array<{ preferred_date: string; created_at: string }>>();
      (apptData || []).forEach((app) => {
        if (!app.patient_id) return;
        const list = apptsByPatient.get(app.patient_id) || [];
        list.push({ preferred_date: app.preferred_date, created_at: app.created_at });
        apptsByPatient.set(app.patient_id, list);
      });

      const mapped: PatientRecord[] = (patientData || []).map((p) => {
        const patientAppts = apptsByPatient.get(p.id) || [];
        const sorted = [...patientAppts].sort((a, b) =>
          (b.preferred_date || b.created_at || '').localeCompare(a.preferred_date || a.created_at || '')
        );
        const lastVisitDate = sorted[0]?.preferred_date || sorted[0]?.created_at?.split('T')[0] || 'No visits recorded';

        return {
          id: p.id,
          fullName: p.full_name || 'Unnamed Patient',
          phone: p.phone || 'No phone recorded',
          email: p.email || 'No email recorded',
          totalVisits: patientAppts.length,
          lastVisit: lastVisitDate,
          createdAt: p.created_at ? p.created_at.split('T')[0] : '',
        };
      });

      setPatients(mapped);
    } catch (err: unknown) {
      console.error('Failed to fetch patients:', err);
      setError('Could not retrieve patient records from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const filteredPatients = patients.filter(
    (p) =>
      p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search)
  );

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECE3D8]">
        <div>
          <Badge variant="gold" className="mb-2">
            Directory
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#0E0D0C]">
            Patient Directory
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Verified patient medical charts, contact info, and booking history in database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchPatients}
            disabled={loading}
            className="border-[#DDD0C1]"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 text-[#9B7F62] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button asChild variant="luxe" size="sm">
            <Link href="/main/book" target="_blank">
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />
              Register Patient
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

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-[#DDD0C1] shadow-xs">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <Input
            placeholder="Search patients by name, email, or contact number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-[#ECE3D8] text-xs"
          />
        </div>
      </div>

      {/* Patient Cards Grid */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-stone-500 gap-2 bg-white rounded-sm border border-[#DDD0C1]">
          <RefreshCw className="h-6 w-6 animate-spin text-[#9B7F62]" />
          <p className="text-xs">Loading patient database...</p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center p-6 bg-white rounded-sm border border-[#DDD0C1]">
          <div className="h-12 w-12 rounded-full bg-[#FAF8F5] border border-[#ECE3D8] flex items-center justify-center mb-3">
            <Inbox className="h-6 w-6 text-stone-400" />
          </div>
          <h3 className="font-serif text-sm font-semibold text-[#0E0D0C]">
            No Patient Records Found
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mt-1 mb-4 leading-relaxed">
            {patients.length === 0
              ? 'There are currently no patient records stored in the database. When patients book an appointment, their profile is automatically registered here.'
              : 'No patient records matched your search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className="p-5 bg-white rounded-sm border border-[#DDD0C1] shadow-xs flex flex-col justify-between hover:border-[#9B7F62] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#0E0D0C]">
                      {patient.fullName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-stone-600">
                      <Phone className="h-3.5 w-3.5 text-[#9B7F62]" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-stone-600">
                      <Mail className="h-3.5 w-3.5 text-[#9B7F62]" />
                      <span>{patient.email}</span>
                    </div>
                  </div>
                  <Badge variant="beige" className="text-[10px]">
                    {patient.totalVisits} {patient.totalVisits === 1 ? 'Visit' : 'Visits'}
                  </Badge>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#ECE3D8] flex items-center justify-between text-xs">
                <span className="text-stone-500">
                  Last visit: <strong className="text-[#0E0D0C] font-medium">{patient.lastVisit}</strong>
                </span>
                <span className="text-[11px] text-stone-400">
                  Joined {patient.createdAt}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
