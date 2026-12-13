"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

const REVIEWS = [
  { name: "Adaeze O.", text: "Spotless apartment, fast Wi-Fi, and the host was responsive the whole stay. Exactly as pictured." },
  { name: "Tunde B.", text: "Booking was seamless and the security in the compound gave real peace of mind." },
  { name: "Chiamaka N.", text: "Best short-let I've stayed in around Asaba. Would book again without hesitation." },
];

export default function Testimonials() {
  const { t } = useI18n();
  return (
    <section id="testimonials" className="py-16 md:py-20" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <Reveal>
          <h2 className="text-[22px] font-semibold tracking-tight mb-10">{t("sec_testimonials")}</h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={i * 0.05}>
              <div className="glass rounded-[16px] p-6 h-full">
                <div className="mb-3" style={{ color: "var(--lilac)" }} aria-hidden>
                  {"★★★★★"}
                </div>
                <p className="text-[14px] leading-relaxed mb-4">&ldquo;{r.text}&rdquo;</p>
                <div className="text-[13px] font-medium text-[var(--ash)]">{r.name}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
