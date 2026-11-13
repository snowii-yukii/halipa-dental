'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  value: string; // ISO date string YYYY-MM-DD
  onChange: (date: string) => void;
  className?: string;
}

export function DatePicker({ value, onChange, className }: DatePickerProps) {
  const [currentMonthDate, setCurrentMonthDate] = React.useState(() => {
    if (value) {
      const [year, month] = value.split('-').map(Number);
      return new Date(year, month - 1, 1);
    }
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // Days in month calculation
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const formatToISO = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  const formattedSelected = React.useMemo(() => {
    if (!value) return null;
    const [y, m, d] = value.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [value]);

  return (
    <div className={cn('rounded-sm border border-[#DDD0C1] bg-white p-4 shadow-sm', className)}>
      {/* Top Header: Selected Date Readout */}
      <div className="flex items-center justify-between pb-3 border-b border-[#ECE3D8] mb-3">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#9B7F62]" />
          <span className="text-xs uppercase tracking-wider text-stone-500 font-medium">
            Preferred Date
          </span>
        </div>
        {formattedSelected ? (
          <span className="text-xs font-semibold text-[#0E0D0C] bg-[#FAF8F5] px-2.5 py-1 rounded-sm border border-[#ECE3D8]">
            {formattedSelected}
          </span>
        ) : (
          <span className="text-xs text-stone-400 italic">Select a date</span>
        )}
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between px-1 mb-3">
        <h3 className="font-serif text-sm tracking-wide font-medium text-[#0E0D0C]">
          {monthNames[month]} {year}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1 rounded-sm hover:bg-[#FAF8F5] text-stone-600 hover:text-black transition-colors cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1 rounded-sm hover:bg-[#FAF8F5] text-stone-600 hover:text-black transition-colors cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Day Labels */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {daysOfWeek.map((day) => (
          <span
            key={day}
            className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 py-1"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Leading empty or prev month days */}
        {Array.from({ length: firstDayOfMonth }).map((_, index) => {
          const prevDay = daysInPrevMonth - firstDayOfMonth + index + 1;
          return (
            <div
              key={`prev-${index}`}
              className="h-8 flex items-center justify-center text-xs text-stone-300 font-light"
            >
              {prevDay}
            </div>
          );
        })}

        {/* Days of current month */}
        {Array.from({ length: daysInCurrentMonth }).map((_, index) => {
          const dayNumber = index + 1;
          const dayDate = new Date(year, month, dayNumber);
          const isPast = dayDate < today;
          const isSunday = dayDate.getDay() === 0;
          const dayISO = formatToISO(year, month, dayNumber);
          const isSelected = value === dayISO;
          const isToday =
            dayDate.getFullYear() === today.getFullYear() &&
            dayDate.getMonth() === today.getMonth() &&
            dayDate.getDate() === today.getDate();

          return (
            <button
              key={`day-${dayNumber}`}
              type="button"
              disabled={isPast}
              onClick={() => onChange(dayISO)}
              className={cn(
                'h-8 w-full rounded-sm text-xs font-medium transition-all duration-150 flex items-center justify-center relative cursor-pointer',
                isSelected
                  ? 'bg-[#0E0D0C] text-[#FAF8F5] shadow-sm font-semibold'
                  : isPast
                  ? 'text-stone-300 cursor-not-allowed'
                  : 'text-stone-800 hover:bg-[#F5EFEB] hover:text-black',
                isToday && !isSelected && 'border border-[#CBB8A1] font-semibold text-[#9B7F62]'
              )}
            >
              {dayNumber}
              {isSunday && !isPast && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#CBB8A1]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

