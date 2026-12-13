"use client";

import { useEffect, useMemo, useState } from "react";
import { subscribeBlocks, subscribeBookedRanges } from "@/lib/listings";
import GlassIcon from "@/components/GlassIcon";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function toKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}

export default function AvailabilityCalendar({
  aptId,
  checkIn,
  checkOut,
  onChange,
}: {
  aptId: string;
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
}) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [booked, setBooked] = useState<Set<string>>(new Set());
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const unsubBooked = subscribeBookedRanges(aptId, setBooked);
    const unsubBlocked = subscribeBlocks(aptId, setBlocked);
    return () => {
      unsubBooked();
      unsubBlocked();
    };
  }, [aptId]);

  const unavailable = useMemo(() => new Set([...booked, ...blocked]), [booked, blocked]);
  const todayKey = toKey(now.getFullYear(), now.getMonth(), now.getDate());

  function navMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  }

  function rangeHasUnavailable(a: string, b: string) {
    const start = new Date(a + "T00:00:00");
    const end = new Date(b + "T00:00:00");
    const cursor = new Date(start);
    cursor.setDate(cursor.getDate() + 1);
    while (cursor < end) {
      const key = cursor.toISOString().slice(0, 10);
      if (unavailable.has(key)) return true;
      cursor.setDate(cursor.getDate() + 1);
    }
    return false;
  }

  function handleDayClick(key: string) {
    if (unavailable.has(key) || key < todayKey) return;

    if (!checkIn || (checkIn && checkOut)) {
      onChange(key, null);
      return;
    }
    if (key <= checkIn) {
      onChange(key, null);
      return;
    }
    if (rangeHasUnavailable(checkIn, key)) {
      onChange(key, null);
      return;
    }
    onChange(checkIn, key);
  }

  function renderMonth(y: number, m: number) {
    const first = new Date(y, m, 1).getDay();
    const total = daysInMonth(y, m);
    const cells: (number | null)[] = Array(first).fill(null);
    for (let d = 1; d <= total; d++) cells.push(d);

    return (
      <div className="flex-1 min-w-[260px]">
        <div className="text-center text-[14px] font-medium mb-3">
          {new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="text-[11px] text-[var(--ash)] font-medium py-1">
              {w}
            </div>
          ))}
          {cells.map((d, i) => {
            if (d === null) return <div key={`b${i}`} />;
            const key = toKey(y, m, d);
            const isPast = key < todayKey;
            const isUnavailable = unavailable.has(key);
            const isCheckIn = checkIn === key;
            const isCheckOut = checkOut === key;
            const inRange =
              checkIn && checkOut && key > checkIn && key < checkOut;
            const inHoverRange =
              checkIn && !checkOut && hover && key > checkIn && key <= hover;
            const disabled = isPast || isUnavailable;

            return (
              <button
                key={key}
                disabled={disabled}
                onMouseEnter={() => setHover(key)}
                onClick={() => handleDayClick(key)}
                className="aspect-square text-[13px] rounded-full flex items-center justify-center transition-colors"
                style={{
                  color: disabled ? "var(--ash)" : isCheckIn || isCheckOut ? "#fff" : "var(--ink)",
                  textDecoration: disabled ? "line-through" : "none",
                  cursor: disabled ? "not-allowed" : "pointer",
                  background: isCheckIn || isCheckOut ? "var(--lilac)" : inRange || inHoverRange ? "var(--hairline)" : "transparent",
                  opacity: disabled ? 0.5 : 1,
                }}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
  const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;

  return (
    <div onMouseLeave={() => setHover(null)}>
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => navMonth(-1)}
          className="w-8 h-8 flex items-center justify-center"
          aria-label="Previous month"
        >
          <GlassIcon fa="fa-solid fa-chevron-left" glyph={12} size={32} />
        </button>
        <button
          onClick={() => navMonth(1)}
          className="w-8 h-8 flex items-center justify-center"
          aria-label="Next month"
        >
          <GlassIcon fa="fa-solid fa-chevron-right" glyph={12} size={32} />
        </button>
      </div>
      <div className="flex gap-8">
        {renderMonth(viewYear, viewMonth)}
        <div className="hidden md:block flex-1 min-w-[260px]">{renderMonth(nextY, nextM)}</div>
      </div>
      {checkIn && (
        <div className="mt-4 text-[13px] text-[var(--ash)]">
          {checkIn} {checkOut ? `→ ${checkOut}` : "→ select checkout"}
        </div>
      )}
    </div>
  );
}
