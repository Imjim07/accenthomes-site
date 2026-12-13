"use client";

import { useState } from "react";
import { CURRENCIES, useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import GlassIcon, { GLASS_COLORS } from "@/components/GlassIcon";

export default function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="glass flex items-center gap-2 rounded-full px-3 py-2 text-[13px]"
      >
        <i className="fa-solid fa-coins text-xs" />
        {currency}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[200] bg-black/40 flex items-center justify-center p-6"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="glass-strong rounded-[16px] p-6 w-full max-w-md" style={{ background: "var(--canvas)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-medium">{t("currency_label")}</h3>
              <button onClick={() => setOpen(false)} aria-label="Close">
                <GlassIcon fa="fa-solid fa-xmark" glyph={16} size={28} color={GLASS_COLORS.close} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    setCurrency(c.code);
                    setOpen(false);
                  }}
                  className="glass rounded-[12px] p-3 text-left"
                  style={{
                    borderColor: currency === c.code ? "var(--lilac)" : undefined,
                    borderWidth: currency === c.code ? 2 : 1,
                  }}
                >
                  <div className="text-[14px] font-medium">
                    {c.symbol} {c.code}
                  </div>
                  <div className="text-[12px] text-[var(--ash)]">{c.name}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--ash)] mt-4">
              Approximate conversion for reference only — all payments are processed in Nigerian Naira (NGN).
            </p>
          </div>
        </div>
      )}
    </>
  );
}
