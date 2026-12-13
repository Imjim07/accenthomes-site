"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import CurrencySelector from "./CurrencySelector";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="pt-14 pb-8" style={{ background: "var(--canvas)", borderTop: "1px solid var(--hairline)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="grid grid-cols-2 gap-8 mb-12">
          <div>
            <h4 className="text-[14px] font-semibold mb-4">{t("footer_site")}</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/#apartments" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_residences")}
                </Link>
              </li>
              <li>
                <Link href="/#neighbourhood" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_neighbourhood")}
                </Link>
              </li>
              <li>
                <Link href="/#lagos" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_lagos")}
                </Link>
              </li>
              <li>
                <Link href="/help" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_help")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-semibold mb-4">{t("footer_legal")}</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/privacy" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_terms")}
                </Link>
              </li>
              <li>
                <Link href="/house-rules" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_house_rules")}
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_cancellation")}
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="text-[14px] text-[var(--ash)] hover:text-[var(--ink)] transition">
                  {t("footer_faqs")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div
          className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: "1px solid var(--hairline)" }}
        >
          <p className="text-[13px] text-[var(--ash)]">
            © {new Date().getFullYear()} Accent Homes. {t("footer_rights")}
          </p>
          <div className="flex items-center gap-3">
            <CurrencySelector />
            <LanguageSwitcher align="right" />
          </div>
        </div>
      </div>
    </footer>
  );
}
