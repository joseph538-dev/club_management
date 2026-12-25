import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const pad = (n) => String(n).padStart(2, '0');

function parseLocalValue(value) {
  if (!value || typeof value !== 'string') return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour24 = Number(match[4]);
  const minute = Number(match[5]);
  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { year, month, day, hour24, hour12, minute, period: isPM ? 'PM' : 'AM' };
}

function toLocalValue(year, month, day, hour12, minute, period) {
  let hour24 = hour12 % 12;
  if (period === 'PM') hour24 += 12;
  return `${year}-${pad(month + 1)}-${pad(day)}T${pad(hour24)}:${pad(minute)}`;
}

function formatDisplay(parsed) {
  if (!parsed) return '';
  return `${pad(parsed.month + 1)}/${pad(parsed.day)}/${parsed.year} ${pad(parsed.hour12)}:${pad(parsed.minute)} ${parsed.period}`;
}

export default function LiquidDateTimePicker({
  value = '',
  onChange,
  placeholder = 'mm/dd/yyyy --:-- --',
  required = false,
  className = '',
  buttonClassName = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const parsed = useMemo(() => parseLocalValue(value), [value]);
  const now = new Date();

  const [viewYear, setViewYear] = useState(parsed?.year ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? now.getMonth());

  // Sync calendar view when opened
  useEffect(() => {
    if (isOpen) {
      const base = parseLocalValue(value);
      const refDate = base ? new Date(base.year, base.month, base.day) : new Date();
      setViewYear(refDate.getFullYear());
      setViewMonth(refDate.getMonth());
    }
  }, [isOpen, value]);

  // Compute portal popover position safely inside viewport
  useEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const popWidth = 340;
      const popHeight = 310;
      let left = rect.left;
      if (left + popWidth > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - popWidth - 12);
      }
      if (left < 12) left = 12;

      let top = rect.bottom + 8;
      if (top + popHeight > window.innerHeight - 12) {
        const above = rect.top - popHeight - 8;
        top = above >= 12 ? above : Math.max(12, window.innerHeight - popHeight - 12);
      }
      setPosition({ top, left });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i -= 1) {
      const prevDate = new Date(viewYear, viewMonth - 1, daysInPrev - i);
      cells.push({
        year: prevDate.getFullYear(),
        month: prevDate.getMonth(),
        day: prevDate.getDate(),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ year: viewYear, month: viewMonth, day: d, inMonth: true });
    }
    let nextDay = 1;
    while (cells.length < 42) {
      const nextDate = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({
        year: nextDate.getFullYear(),
        month: nextDate.getMonth(),
        day: nextDate.getDate(),
        inMonth: false,
      });
      nextDay += 1;
    }
    return cells;
  }, [viewYear, viewMonth]);

  const activeTime = useMemo(() => {
    if (parsed) {
      return { hour12: parsed.hour12, minute: parsed.minute, period: parsed.period };
    }
    const d = new Date();
    const h24 = d.getHours();
    return {
      hour12: h24 % 12 === 0 ? 12 : h24 % 12,
      minute: d.getMinutes(),
      period: h24 >= 12 ? 'PM' : 'AM',
    };
  }, [parsed]);

  const emitChange = (nextVal) => {
    if (onChange) onChange(nextVal);
  };

  const selectDay = (cell) => {
    setViewYear(cell.year);
    setViewMonth(cell.month);
    emitChange(
      toLocalValue(
        cell.year,
        cell.month,
        cell.day,
        activeTime.hour12,
        activeTime.minute,
        activeTime.period,
      ),
    );
  };

  const updateTime = (patch) => {
    const baseYear = parsed?.year ?? viewYear;
    const baseMonth = parsed?.month ?? viewMonth;
    const baseDay = parsed?.day ?? now.getDate();
    const h12 = patch.hour12 ?? activeTime.hour12;
    const min = patch.minute ?? activeTime.minute;
    const per = patch.period ?? activeTime.period;
    emitChange(toLocalValue(baseYear, baseMonth, baseDay, h12, min, per));
  };

  const shiftMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const selectToday = () => {
    const d = new Date();
    const h24 = d.getHours();
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const per = h24 >= 12 ? 'PM' : 'AM';
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    emitChange(toLocalValue(d.getFullYear(), d.getMonth(), d.getDate(), h12, d.getMinutes(), per));
  };

  const isToday = (cell) =>
    cell.year === now.getFullYear() &&
    cell.month === now.getMonth() &&
    cell.day === now.getDate();

  const isSelectedDay = (cell) =>
    parsed &&
    cell.year === parsed.year &&
    cell.month === parsed.month &&
    cell.day === parsed.day;

  const popover = isOpen
    ? createPortal(
        <div
          ref={menuRef}
          style={{ top: `${position.top}px`, left: `${position.left}px` }}
          className="fixed z-[120] w-[340px] max-w-[calc(100vw-24px)] rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-[0_18px_48px_rgba(0,0,0,0.22)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#1a1d21]/95 dark:shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
        >
          <div className="flex gap-3">
            {/* Calendar Grid */}
            <div className="flex-1 min-w-0">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-amber-400/15 hover:text-amber-500 dark:text-slate-300"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-amber-400/15 hover:text-amber-500 dark:text-slate-300"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase text-slate-400">
                {DAY_LABELS.map((d) => (
                  <span key={d} className="py-0.5">{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center">
                {calendarDays.map((cell, idx) => {
                  const selected = isSelectedDay(cell);
                  const today = isToday(cell);
                  return (
                    <button
                      key={`${cell.year}-${cell.month}-${cell.day}-${idx}`}
                      type="button"
                      onClick={() => selectDay(cell)}
                      className={`flex h-7 w-full items-center justify-center rounded-lg text-[11px] font-bold transition-colors ${
                        selected
                          ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                          : today
                            ? 'ring-1 ring-amber-400/70 text-amber-600 dark:text-amber-300 hover:bg-amber-400/15'
                            : cell.inMonth
                              ? 'text-slate-800 hover:bg-amber-400/15 hover:text-amber-600 dark:text-slate-100 dark:hover:text-amber-300'
                              : 'text-slate-400/60 hover:bg-black/5 dark:text-slate-500/70 dark:hover:bg-white/5'
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Columns */}
            <div className="flex gap-1 border-l border-slate-200/80 pl-2.5 dark:border-white/10">
              <div className="flex h-[214px] w-9 flex-col gap-0.5 overflow-y-auto pr-0.5 custom-scrollbar">
                {HOURS_12.map((h) => {
                  const active = activeTime.hour12 === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => updateTime({ hour12: h })}
                      className={`shrink-0 rounded-lg py-1 text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'text-slate-700 hover:bg-amber-400/15 dark:text-slate-200'
                      }`}
                    >
                      {pad(h)}
                    </button>
                  );
                })}
              </div>

              <div className="flex h-[214px] w-9 flex-col gap-0.5 overflow-y-auto pr-0.5 custom-scrollbar">
                {MINUTES.map((m) => {
                  const active = activeTime.minute === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => updateTime({ minute: m })}
                      className={`shrink-0 rounded-lg py-1 text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'text-slate-700 hover:bg-amber-400/15 dark:text-slate-200'
                      }`}
                    >
                      {pad(m)}
                    </button>
                  );
                })}
              </div>

              <div className="flex h-[214px] w-9 flex-col gap-1">
                {['AM', 'PM'].map((per) => {
                  const active = activeTime.period === per;
                  return (
                    <button
                      key={per}
                      type="button"
                      onClick={() => updateTime({ period: per })}
                      className={`rounded-lg py-1.5 text-[10px] font-black transition-colors ${
                        active
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-700 hover:bg-amber-400/15 dark:text-slate-200'
                      }`}
                    >
                      {per}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/80 pt-2.5 dark:border-white/10">
            <button
              type="button"
              onClick={() => emitChange('')}
              className="rounded-lg px-2 py-1 text-[11px] font-bold text-slate-500 transition-colors hover:bg-black/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              Clear
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={selectToday}
                className="rounded-lg px-2 py-1 text-[11px] font-bold text-amber-600 transition-colors hover:bg-amber-400/15 dark:text-amber-400"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black text-slate-950 transition-colors hover:bg-amber-300"
              >
                Done
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <div className={`relative ${className}`}>
      {required && (
        <input
          type="text"
          value={value}
          onChange={() => {}}
          required
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      )}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-xs font-bold transition-all duration-200 cursor-pointer dark:bg-[#202328] ${buttonClassName} ${
          isOpen
            ? 'border-amber-400 ring-2 ring-amber-400/20 text-slate-900 dark:text-white'
            : 'border-slate-200 hover:border-amber-400/60 text-slate-900 dark:border-white/10 dark:text-white'
        }`}
      >
        <span className={parsed ? 'truncate' : 'truncate font-semibold text-slate-400 dark:text-slate-400'}>
          {parsed ? formatDisplay(parsed) : placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 transition-colors ${isOpen ? 'text-amber-400' : 'text-slate-400 dark:text-slate-300'}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>
      {popover}
    </div>
  );
}
