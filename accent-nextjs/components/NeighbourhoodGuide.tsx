"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";
import GlassIcon from "@/components/GlassIcon";

const CATEGORIES = [
  { icon: "fa-utensils", title: "Dining", desc: "Restaurants and cafes within minutes of every residence." },
  { icon: "fa-bag-shopping", title: "Shopping", desc: "Malls and markets in Asaba GRA and beyond." },
  { icon: "fa-dumbbell", title: "Fitness", desc: "Gyms and wellness centres nearby." },
  { icon: "fa-car", title: "Transport", desc: "Easy access to major routes and the airport." },
];

const ADDRESS_QUERY = encodeURIComponent("Sunday Okiah Street, Marble Hill, Asaba");

export default function NeighbourhoodGuide() {
  const { t } = useI18n();
  return (
    <section id="neighbourhood" className="py-16 md:py-20 scroll-mt-10" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <Reveal>
          <h2 className="text-[22px] font-semibold tracking-tight mb-2">{t("sec_neighbourhood")}</h2>
          <p className="text-[14px] text-[var(--ash)] mb-10">Sunday Okiah Street, Marble Hill, Asaba</p>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.05}>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${ADDRESS_QUERY}`}
                target="_blank"
                rel="noreferrer"
                className="glass block rounded-[16px] p-6 h-full hover:translate-y-[-2px] transition-transform"
              >
                <GlassIcon fa={`fa-solid ${c.icon}`} glyph={18} size={40} intro className="mb-3" />
                <h3 className="text-[16px] font-medium mb-1.5">{c.title}</h3>
                <p className="text-[14px] text-[var(--ash)] leading-relaxed">{c.desc}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
