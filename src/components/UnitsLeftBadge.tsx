"use client";

import React, { useEffect, useState } from "react";

const STORAGE_KEY = "aronutra-units-left";
const EVENT_NAME = "aronutra-units-updated";
const MAX_UNITS = 30;
const MIN_UNITS = 20;

export function getStoredUnitsLeft(): number {
  if (typeof window === "undefined") return MAX_UNITS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (!Number.isFinite(parsed) || parsed < MIN_UNITS || parsed > MAX_UNITS) {
      return MAX_UNITS;
    }
    return Math.floor(parsed);
  } catch {
    return MAX_UNITS;
  }
}

export function recordBookingUnits(quantity: number = 1): number {
  if (typeof window === "undefined") return MAX_UNITS;
  const current = getStoredUnitsLeft();
  const next = current - Math.max(1, Math.floor(quantity));
  const updated = next < MIN_UNITS ? MAX_UNITS : next;

  try {
    window.localStorage.setItem(STORAGE_KEY, String(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updated }));
  } catch {
    // Ignore storage quota errors
  }

  return updated;
}

export default function UnitsLeftBadge({ className = "" }: { className?: string }) {
  const [units, setUnits] = useState<number>(MAX_UNITS);

  useEffect(() => {
    setUnits(getStoredUnitsLeft());

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (typeof custom.detail === "number") {
        setUnits(custom.detail);
      } else {
        setUnits(getStoredUnitsLeft());
      }
    };

    window.addEventListener(EVENT_NAME, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(EVENT_NAME, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#B91C1C] ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C] animate-pulse shrink-0" />
      <span>{units} Units Left</span>
    </div>
  );
}
