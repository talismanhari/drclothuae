import { useMemo, useState } from "react";
import { TIME_WINDOWS } from "@/lib/services";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_DAYS_AHEAD = 14;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

type DayCell = { date: Date; inMonth: boolean; disabled: boolean };

function buildMonthGrid(viewMonth: Date, today: Date, maxDate: Date): DayCell[] {
  const firstOfMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - firstOfMonth.getDay());

  const cells: DayCell[] = [];
  for (let i = 0; i < 42; i++) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + i);
    cells.push({
      date,
      inMonth: date.getMonth() === viewMonth.getMonth(),
      disabled: date < today || date > maxDate,
    });
  }
  return cells;
}

type DatePickerProps = {
  selectedDate: Date | null;
  selectedWindow: string | null;
  onSelectDate: (date: Date) => void;
  onSelectWindow: (window: string) => void;
};

export default function DatePicker({ selectedDate, selectedWindow, onSelectDate, onSelectWindow }: DatePickerProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const maxDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + MAX_DAYS_AHEAD);
    return d;
  }, [today]);

  const [viewMonth, setViewMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const cells = useMemo(() => buildMonthGrid(viewMonth, today, maxDate), [viewMonth, today, maxDate]);

  const canGoPrev = viewMonth.getFullYear() > today.getFullYear() || viewMonth.getMonth() > today.getMonth();
  const canGoNext = viewMonth.getFullYear() < maxDate.getFullYear() || viewMonth.getMonth() < maxDate.getMonth();

  const monthLabel = viewMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="border border-[#1B365D]/15 bg-white rounded-2xl overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {/* Calendar */}
        <div className="flex-1 p-4 sm:border-r border-[#1B365D]/10">
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canGoPrev}
              onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              className="w-9 h-9 flex items-center justify-center rounded-full text-[#1B365D] disabled:opacity-25 disabled:cursor-not-allowed hover:bg-[#1B365D]/06 transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <span className="font-jakarta text-[13px] font-semibold text-[#1B365D] tracking-wide">{monthLabel}</span>
            <button
              type="button"
              aria-label="Next month"
              disabled={!canGoNext}
              onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
              className="w-9 h-9 flex items-center justify-center rounded-full text-[#1B365D] disabled:opacity-25 disabled:cursor-not-allowed hover:bg-[#1B365D]/06 transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 mb-1">
            {WEEKDAY_LABELS.map((w, i) => (
              <div key={i} className="h-7 flex items-center justify-center font-jakarta text-[10px] text-[#1B365D]/40">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {cells.map(({ date, inMonth, disabled }, i) => {
              if (!inMonth) {
                return <div key={i} aria-hidden="true" />;
              }
              const selected = selectedDate ? isSameDay(date, selectedDate) : false;
              const isToday = isSameDay(date, today);
              return (
                <div key={i} className="flex items-center justify-center">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectDate(startOfDay(date))}
                    aria-label={date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                    aria-pressed={selected}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg font-jakarta text-[13px] transition-colors ${
                      disabled
                        ? "text-[#1B365D]/20 cursor-not-allowed"
                        : selected
                          ? "bg-[#1B365D] text-[#F6FAFE] font-semibold"
                          : isToday
                            ? "text-[#1B365D] font-semibold ring-1 ring-[#0B6CB5]/50 hover:bg-[#1B365D]/06"
                            : "text-[#1B365D] hover:bg-[#1B365D]/06"
                    }`}
                  >
                    {date.getDate()}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Time windows */}
        <div className="sm:w-44 p-4 flex flex-col gap-2 border-t sm:border-t-0 border-[#1B365D]/10">
          {TIME_WINDOWS.map((w) => {
            const active = selectedWindow === w;
            return (
              <button
                key={w}
                type="button"
                disabled={!selectedDate}
                onClick={() => onSelectWindow(w)}
                aria-pressed={active}
                className={`min-h-11 px-4 rounded-xl font-jakarta text-[13px] font-medium border transition-colors ${
                  !selectedDate
                    ? "border-[#1B365D]/08 text-[#1B365D]/25 cursor-not-allowed"
                    : active
                      ? "bg-[#1B365D] border-[#1B365D] text-[#F6FAFE]"
                      : "border-[#1B365D]/15 text-[#1B365D]/70 hover:border-[#1B365D]/35 hover:text-[#1B365D]"
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && selectedWindow && (
        <div className="px-4 py-3.5 border-t border-[#1B365D]/10 bg-[#F6FAFE]">
          <p className="font-jakarta text-[12.5px] text-[#1B365D]/70">
            Pickup set for{" "}
            <span className="font-semibold text-[#1B365D]">
              {selectedDate.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
            </span>{" "}
            at <span className="font-semibold text-[#1B365D]">{selectedWindow}</span>
          </p>
        </div>
      )}
    </div>
  );
}
