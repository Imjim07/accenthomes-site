"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";
import GlassIcon from "@/components/GlassIcon";

const ITEMS = [
  { icon: "fa-shield-halved", title: "Verified properties", desc: "Every residence is inspected and verified before it's listed." },
  { icon: "fa-wifi", title: "Fibre internet", desc: "Fast, reliable connectivity in every apartment." },
  { icon: "fa-user-shield", title: "24/7 security", desc: "Gated compounds with round-the-clock security." },
  { icon: "fa-calendar-check", title: "Seamless booking", desc: "Real-time availability and instant confirmation." },
  { icon: "fa-couch", title: "Fully equipped", desc: "Furnished, serviced, and stocked for a comfortable stay." },
  { icon: "fa-bolt", title: "24/7 power", desc: "Uninterrupted power supply, day and night." },
];

export default function WhyUs() {
  const { t } = useI18n();
  return (
    <section id="why" className="py-16 md:py-20" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <Reveal>
          <h2 className="text-[22px] font-semibold tracking-tight mb-10">{t("sec_why")}</h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ITEMS.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05}>
              <div className="glass rounded-[16px] p-6 h-full">
                <GlassIcon fa={`fa-solid ${item.icon}`} glyph={20} size={44} intro className="mb-4" />
                <h3 className="text-[16px] font-medium mb-1.5">{item.title}</h3>
                <p className="text-[14px] text-[var(--ash)] leading-relaxed">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
