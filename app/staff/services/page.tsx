'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  RefreshCw,
  Inbox,
  AlertCircle,
  Edit3,
  X,
  Check,
  ShieldAlert,
  Ban,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/client';

export type AvailabilityStatus = 'active' | 'temporary_unavailable' | 'permanent_unavailable';

export interface ClinicService {
  id: string;
  name: string;
  duration_minutes: number | null;
  price: number | null;
  description: string | null;
  is_active: boolean;
  created_at?: string;
}

// Helpers to detect availability from is_active and description tags
function getServiceAvailability(service: ClinicService): AvailabilityStatus {
  if (service.is_active) {
    return 'active';
  }
  const desc = service.description || '';
  if (desc.includes('[Permanently Unavailable]')) {
    return 'permanent_unavailable';
  }
  return 'temporary_unavailable';
}

function cleanDescriptionText(desc: string | null): string {
  if (!desc) return '';
  return desc
    .replace(/^\[(Temporarily|Permanently) Unavailable\]\s*/i, '')
    .trim();
}

function prepareDescriptionWithTag(
  rawDesc: string,
  status: AvailabilityStatus
): string {
  const cleaned = rawDesc
    .replace(/^\[(Temporarily|Permanently) Unavailable\]\s*/i, '')
    .trim();

  if (status === 'temporary_unavailable') {
    return cleaned ? `[Temporarily Unavailable] ${cleaned}` : '[Temporarily Unavailable]';
  }
  if (status === 'permanent_unavailable') {
    return cleaned ? `[Permanently Unavailable] ${cleaned}` : '[Permanently Unavailable]';
  }
  return cleaned;
}

export default function StaffServicesPage() {
  const [services, setServices] = React.useState<ClinicService[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [selectedServiceForEdit, setSelectedServiceForEdit] =
    React.useState<ClinicService | null>(null);

  // Form states for Add Service
  const [addName, setAddName] = React.useState('');
  const [addPrice, setAddPrice] = React.useState('');
  const [addDuration, setAddDuration] = React.useState('60');
  const [addDescription, setAddDescription] = React.useState('');
  const [addStatus, setAddStatus] = React.useState<AvailabilityStatus>('active');
  const [isSubmittingAdd, setIsSubmittingAdd] = React.useState(false);

  // Form states for Update Service
  const [editName, setEditName] = React.useState('');
  const [editPrice, setEditPrice] = React.useState('');
  const [editDuration, setEditDuration] = React.useState('60');
  const [editDescription, setEditDescription] = React.useState('');
  const [editStatus, setEditStatus] = React.useState<AvailabilityStatus>('active');
  const [isSubmittingUpdate, setIsSubmittingUpdate] = React.useState(false);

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

  // Open Update Modal
  const openUpdateModal = (service: ClinicService) => {
    setSelectedServiceForEdit(service);
    setEditName(service.name);
    setEditPrice(service.price !== null ? String(service.price) : '');
    setEditDuration(
      service.duration_minutes !== null ? String(service.duration_minutes) : '60'
    );
    setEditDescription(cleanDescriptionText(service.description));
    setEditStatus(getServiceAvailability(service));
    setActionError(null);
  };

  // Close Update Modal
  const closeUpdateModal = () => {
    setSelectedServiceForEdit(null);
    setIsSubmittingUpdate(false);
  };

  // Close Add Modal & Reset
  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setAddName('');
    setAddPrice('');
    setAddDuration('60');
    setAddDescription('');
    setAddStatus('active');
    setIsSubmittingAdd(false);
  };

  // Handle Create Service
  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) {
      alert('Please enter a service name.');
      return;
    }

    setIsSubmittingAdd(true);
    setActionError(null);
    setActionSuccess(null);

    const is_active = addStatus === 'active';
    const finalDescription = prepareDescriptionWithTag(addDescription, addStatus);

    try {
      const res = await fetch('/api/services/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addName.trim(),
          description: finalDescription,
          duration_minutes: addDuration ? Number(addDuration) : 60,
          price: addPrice ? Number(addPrice) : null,
          is_active,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to create service in database.');
      }

      setActionSuccess(`Service "${addName.trim()}" successfully created.`);
      closeAddModal();
      fetchServices();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create service.';
      console.error('Create service error:', err);
      setActionError(msg);
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  // Handle Update Service
  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceForEdit) return;
    if (!editName.trim()) {
      alert('Please enter a service name.');
      return;
    }

    setIsSubmittingUpdate(true);
    setActionError(null);
    setActionSuccess(null);

    const is_active = editStatus === 'active';
    const finalDescription = prepareDescriptionWithTag(editDescription, editStatus);

    try {
      const res = await fetch('/api/services/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedServiceForEdit.id,
          name: editName.trim(),
          description: finalDescription,
          duration_minutes: editDuration ? Number(editDuration) : null,
          price: editPrice ? Number(editPrice) : null,
          is_active,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to update service in database.');
      }

      setActionSuccess(
        `Service "${editName.trim()}" updated successfully to ${
          editStatus === 'active'
            ? 'Active'
            : editStatus === 'temporary_unavailable'
            ? 'Temporarily Unavailable'
            : 'Permanently Unavailable'
        }.`
      );

      closeUpdateModal();
      fetchServices();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update service.';
      console.error('Update service error:', err);
      setActionError(msg);
    } finally {
      setIsSubmittingUpdate(false);
    }
  };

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
            <RefreshCw
              className={`h-3.5 w-3.5 mr-1.5 text-[#9B7F62] ${
                loading ? 'animate-spin' : ''
              }`}
            />
            Refresh
          </Button>
          {/* Replaced View Public Page button with Add Service button */}
          <Button
            variant="luxe"
            size="sm"
            onClick={() => {
              setActionError(null);
              setIsAddModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Add Service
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
              <h4 className="font-semibold text-rose-900">
                Database Write Blocked by Row Level Security
              </h4>
              <p className="text-rose-800 leading-relaxed">{actionError}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-xs border border-rose-200 text-stone-700 space-y-2">
            <p className="font-medium text-[11px] text-stone-900">
              To allow staff to add and update services in Supabase, run this in your Supabase SQL Editor:
            </p>
            <pre className="p-2.5 bg-stone-900 text-stone-100 rounded text-[11px] font-mono overflow-x-auto selection:bg-stone-700">
{`GRANT ALL ON TABLE public.services TO anon, authenticated;

CREATE POLICY "Allow all operations for services"
ON public.services
FOR ALL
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
          <p className="text-xs text-stone-500 max-w-sm mt-1 mb-4 leading-relaxed">
            There are currently no dental service records active in the database. Click &ldquo;Add Service&rdquo; above to register your first treatment.
          </p>
          <Button
            variant="luxe"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Add First Service
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service) => {
            const availability = getServiceAvailability(service);
            const cleanDesc = cleanDescriptionText(service.description);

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
                className={`rounded-sm border bg-white p-5 shadow-xs flex flex-col justify-between transition-colors ${
                  availability === 'active'
                    ? 'border-[#DDD0C1] hover:border-[#9B7F62]'
                    : availability === 'temporary_unavailable'
                    ? 'border-amber-200 bg-amber-50/20'
                    : 'border-stone-300 bg-stone-50/50 opacity-80'
                }`}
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
                    {cleanDesc || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#ECE3D8] space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#9B7F62]" />
                      <span>
                        {service.duration_minutes
                          ? `~${service.duration_minutes} mins`
                          : 'Duration variable'}
                      </span>
                    </div>

                    {/* Availability Status Badge */}
                    <div>
                      {availability === 'active' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Active
                        </span>
                      )}
                      {availability === 'temporary_unavailable' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-xs border border-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                          Temp. Unavailable
                        </span>
                      )}
                      {availability === 'permanent_unavailable' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded-xs border border-stone-300">
                          <Ban className="h-3.5 w-3.5 text-stone-500" />
                          Discontinued
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Update Service Button */}
                  <div className="flex items-center justify-end pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openUpdateModal(service)}
                      className="w-full text-xs h-8 border-[#DDD0C1] hover:border-[#9B7F62] hover:bg-[#F5EFEB] flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#9B7F62]" />
                      Update Service
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== ADD SERVICE MODAL ==================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border border-[#DDD0C1] rounded-sm p-6 sm:p-8 shadow-xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#ECE3D8] pb-4">
              <div>
                <Badge variant="gold" className="mb-1 text-[10px]">
                  New Catalog Entry
                </Badge>
                <h2 className="font-serif text-xl font-medium text-[#0E0D0C]">
                  Add Dental Service
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Register a new treatment for clinical staff and patient booking.
                </p>
              </div>
              <button
                onClick={closeAddModal}
                disabled={isSubmittingAdd}
                className="p-1 rounded-sm text-stone-400 hover:text-[#0E0D0C] hover:bg-[#F5EFEB] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateService} className="space-y-4 text-xs">
              <div>
                <Label htmlFor="add-name" className="text-xs">
                  Treatment / Service Name *
                </Label>
                <Input
                  id="add-name"
                  required
                  placeholder="e.g. Dental Veneers & Smile Design"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="mt-1.5 h-10 border-[#ECE3D8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="add-price" className="text-xs">
                    Price (PHP)
                  </Label>
                  <Input
                    id="add-price"
                    type="number"
                    min="0"
                    step="50"
                    placeholder="e.g. 2500"
                    value={addPrice}
                    onChange={(e) => setAddPrice(e.target.value)}
                    className="mt-1.5 h-10 border-[#ECE3D8]"
                  />
                </div>

                <div>
                  <Label htmlFor="add-duration" className="text-xs">
                    Estimated Duration (Mins)
                  </Label>
                  <Input
                    id="add-duration"
                    type="number"
                    min="15"
                    step="15"
                    placeholder="60"
                    value={addDuration}
                    onChange={(e) => setAddDuration(e.target.value)}
                    className="mt-1.5 h-10 border-[#ECE3D8]"
                  />
                </div>
              </div>

              {/* Availability Status Selector */}
              <div className="space-y-2">
                <Label className="text-xs">Initial Availability Status</Label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAddStatus('active')}
                    className={`p-2.5 rounded-sm border text-left cursor-pointer transition-all ${
                      addStatus === 'active'
                        ? 'border-[#9B7F62] bg-[#F5EFEB] text-[#0E0D0C] font-semibold ring-1 ring-[#9B7F62]'
                        : 'border-[#ECE3D8] hover:bg-[#FAF8F5] text-stone-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Active</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-normal mt-0.5">
                      Available for bookings
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddStatus('temporary_unavailable')}
                    className={`p-2.5 rounded-sm border text-left cursor-pointer transition-all ${
                      addStatus === 'temporary_unavailable'
                        ? 'border-amber-400 bg-amber-50/60 text-amber-950 font-semibold ring-1 ring-amber-400'
                        : 'border-[#ECE3D8] hover:bg-[#FAF8F5] text-stone-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span>Temp. Unavailable</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-normal mt-0.5">
                      Short-term hold
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddStatus('permanent_unavailable')}
                    className={`p-2.5 rounded-sm border text-left cursor-pointer transition-all ${
                      addStatus === 'permanent_unavailable'
                        ? 'border-stone-400 bg-stone-100 text-stone-900 font-semibold ring-1 ring-stone-400'
                        : 'border-[#ECE3D8] hover:bg-[#FAF8F5] text-stone-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <Ban className="h-3.5 w-3.5 text-stone-600 shrink-0" />
                      <span>Discontinued</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-normal mt-0.5">
                      Permanently closed
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="add-description" className="text-xs">
                  Description &amp; Procedure Notes
                </Label>
                <textarea
                  id="add-description"
                  rows={3}
                  placeholder="Detail treatment benefits, clinical scope, materials used, etc."
                  value={addDescription}
                  onChange={(e) => setAddDescription(e.target.value)}
                  className="w-full mt-1.5 p-3 text-xs bg-white border border-[#ECE3D8] rounded-sm text-[#0E0D0C] focus:outline-none focus:border-[#9B7F62] leading-relaxed resize-none"
                />
              </div>

              <div className="pt-4 border-t border-[#ECE3D8] flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeAddModal}
                  disabled={isSubmittingAdd}
                  className="border-[#DDD0C1]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="luxe"
                  size="sm"
                  disabled={isSubmittingAdd}
                >
                  {isSubmittingAdd ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Service'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== UPDATE SERVICE MODAL ==================== */}
      {selectedServiceForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border border-[#DDD0C1] rounded-sm p-6 sm:p-8 shadow-xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#ECE3D8] pb-4">
              <div>
                <Badge variant="gold" className="mb-1 text-[10px]">
                  Manage Catalog
                </Badge>
                <h2 className="font-serif text-xl font-medium text-[#0E0D0C]">
                  Update Service &amp; Availability
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Modify procedure availability, duration, and clinical details.
                </p>
              </div>
              <button
                onClick={closeUpdateModal}
                disabled={isSubmittingUpdate}
                className="p-1 rounded-sm text-stone-400 hover:text-[#0E0D0C] hover:bg-[#F5EFEB] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateService} className="space-y-5 text-xs">
              {/* PRIMARY REQUIREMENT: AVAILABILITY STATUS CONTROLS */}
              <div className="p-4 bg-[#FAF8F5] rounded-sm border border-[#ECE3D8] space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-[#0E0D0C]">
                    Service Availability Status
                  </Label>
                  <span className="text-[11px] text-[#7C644C]">
                    Controls online &amp; staff booking
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Option 1: Active */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-all ${
                      editStatus === 'active'
                        ? 'border-[#9B7F62] bg-white ring-1 ring-[#9B7F62]'
                        : 'border-[#ECE3D8] bg-white/60 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="availability"
                      value="active"
                      checked={editStatus === 'active'}
                      onChange={() => setEditStatus('active')}
                      className="mt-0.5 text-[#9B7F62] focus:ring-[#9B7F62]"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-semibold text-[#0E0D0C]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Active / Available</span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        Service is fully active and listed for patient appointment booking.
                      </p>
                    </div>
                  </label>

                  {/* Option 2: Temporarily Unavailable */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-all ${
                      editStatus === 'temporary_unavailable'
                        ? 'border-amber-400 bg-amber-50/40 ring-1 ring-amber-400'
                        : 'border-[#ECE3D8] bg-white/60 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="availability"
                      value="temporary_unavailable"
                      checked={editStatus === 'temporary_unavailable'}
                      onChange={() => setEditStatus('temporary_unavailable')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        <span>Temporarily Unavailable</span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        Temporarily disabled (e.g. equipment maintenance or specialist away). Hidden from patient booking.
                      </p>
                    </div>
                  </label>

                  {/* Option 3: Permanently Unavailable */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-all ${
                      editStatus === 'permanent_unavailable'
                        ? 'border-stone-400 bg-stone-100/70 ring-1 ring-stone-400'
                        : 'border-[#ECE3D8] bg-white/60 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="availability"
                      value="permanent_unavailable"
                      checked={editStatus === 'permanent_unavailable'}
                      onChange={() => setEditStatus('permanent_unavailable')}
                      className="mt-0.5 text-stone-600 focus:ring-stone-400"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                        <Ban className="h-3.5 w-3.5 text-stone-500" />
                        <span>Permanently Unavailable / Discontinued</span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        Permanently discontinued service. Retained in clinic records but unavailable for all new bookings.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Service Details */}
              <div className="space-y-3">
                <div>
                  <Label htmlFor="edit-name" className="text-xs">
                    Treatment Name *
                  </Label>
                  <Input
                    id="edit-name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 h-10 border-[#ECE3D8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-price" className="text-xs">
                      Price (PHP)
                    </Label>
                    <Input
                      id="edit-price"
                      type="number"
                      min="0"
                      step="50"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="mt-1 h-10 border-[#ECE3D8]"
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-duration" className="text-xs">
                      Duration (Mins)
                    </Label>
                    <Input
                      id="edit-duration"
                      type="number"
                      min="15"
                      step="15"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      className="mt-1 h-10 border-[#ECE3D8]"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="edit-description" className="text-xs">
                    Description
                  </Label>
                  <textarea
                    id="edit-description"
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full mt-1 p-3 text-xs bg-white border border-[#ECE3D8] rounded-sm text-[#0E0D0C] focus:outline-none focus:border-[#9B7F62] leading-relaxed resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECE3D8] flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeUpdateModal}
                  disabled={isSubmittingUpdate}
                  className="border-[#DDD0C1]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="luxe"
                  size="sm"
                  disabled={isSubmittingUpdate}
                >
                  {isSubmittingUpdate ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
