'use client';

import * as React from 'react';
import { Clock, Sun, Sunset, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimePickerProps {
  value: string;
  onChange: (time: string) => void;
  className?: string;
}

export function TimePicker({ value, onChange, className }: TimePickerProps) {
  const timeSlots = [
    {
      group: 'Morning',
      icon: Sun,
      slots: ['09:00 AM', '10:00 AM', '11:15 AM'],
    },
    {
      group: 'Afternoon',
      icon: Sunset,
      slots: ['01:30 PM', '02:45 PM', '04:00 PM'],
    },
    {
      group: 'Evening',
      icon: Moon,
      slots: ['05:15 PM', '06:00 PM'],
    },
  ];

  return (
    <div className={cn('rounded-sm border border-[#DDD0C1] bg-white p-4 shadow-sm', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[#ECE3D8] mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#9B7F62]" />
          <span className="text-xs uppercase tracking-wider text-stone-500 font-medium">
            Preferred Time Slot
          </span>
        </div>
        {value ? (
          <span className="text-xs font-semibold text-[#0E0D0C] bg-[#FAF8F5] px-2.5 py-1 rounded-sm border border-[#ECE3D8]">
            {value}
          </span>
        ) : (
          <span className="text-xs text-stone-400 italic">Select time</span>
        )}
      </div>

      <div className="space-y-4">
        {timeSlots.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div key={section.group} className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                <SectionIcon className="h-3.5 w-3.5 text-[#9B7F62]" />
                <span>{section.group}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {section.slots.map((slot) => {
                  const isSelected = value === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onChange(slot)}
                      className={cn(
                        'h-9 rounded-sm text-xs font-medium border transition-all duration-150 flex items-center justify-center cursor-pointer',
                        isSelected
                          ? 'bg-[#0E0D0C] text-[#FAF8F5] border-[#0E0D0C] shadow-sm font-semibold'
                          : 'bg-[#FAF8F5] text-stone-700 border-[#ECE3D8] hover:border-[#DDD0C1] hover:bg-[#F5EFEB]'
                      )}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

