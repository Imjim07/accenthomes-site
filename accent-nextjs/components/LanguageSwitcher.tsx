"use client";

import { useState } from "react";
import { LANG_META, useI18n, type LangCode } from "@/lib/i18n";

export default function LanguageSwitcher({ align = "right" }: { align?: "left" | "right" }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="glass flex items-center gap-2 rounded-full px-3 py-2 text-[13px]"
        aria-label={t("language_label")}
      >
        <i className="fa-solid fa-globe text-xs" />
        {LANG_META[lang].flag}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className={`glass-strong absolute top-full mt-2 ${align === "right" ? "right-0" : "left-0"} z-50 rounded-[12px] p-2 w-48 max-h-72 overflow-y-auto`}
          >
            {(Object.keys(LANG_META) as LangCode[]).map((code) => (
              <button
                key={code}
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-[13px] text-left hover:bg-[var(--hairline)] transition-colors"
                style={{
                  color: lang === code ? "var(--lilac)" : "var(--ink)",
                  fontWeight: lang === code ? 600 : 400,
                }}
              >
                <span>{LANG_META[code].flag}</span>
                {LANG_META[code].name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
