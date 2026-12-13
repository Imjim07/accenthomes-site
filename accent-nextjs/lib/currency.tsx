"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR" | "GHS" | "ZAR";

interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  /** Approximate static units per 1 NGN — display only, not live FX. */
  rate: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", rate: 1 },
  { code: "USD", symbol: "$", name: "US Dollar", rate: 1 / 1600 },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 1 / 2000 },
  { code: "EUR", symbol: "€", name: "Euro", rate: 1 / 1700 },
  { code: "GHS", symbol: "GH₵", name: "Ghanaian Cedi", rate: 1 / 100 },
  { code: "ZAR", symbol: "R", name: "South African Rand", rate: 1 / 85 },
];

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  /** Formats an amount that is always denominated in NGN under the hood — display only. */
  format: (amountNGN: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const STORAGE_KEY = "ah_currency";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("NGN");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
      if (saved && CURRENCIES.some((c) => c.code === saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client hydration, not a reactive sync
        setCurrencyState(saved);
      }
    } catch {
      /* ignore */
    }
  }, []);

  function setCurrency(c: CurrencyCode) {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {
      /* ignore */
    }
  }

  function format(amountNGN: number): string {
    const info = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
    const converted = amountNGN * info.rate;
    const decimals = info.code === "NGN" ? 0 : 2;
    return `${info.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
