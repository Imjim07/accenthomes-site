"use client";

import { useEffect, useState } from "react";
import { subscribeExperiences } from "@/lib/experiences";
import { useI18n } from "@/lib/i18n";
import type { Experience } from "@/types/experience";
import Reveal from "./Reveal";

export default function ExperiencesSection() {
  const { t } = useI18n();
  const [items, setItems] = useState<Experience[]>([]);

  useEffect(() => subscribeExperiences(setItems), []);

  if (items.length === 0) return null;

  return (
    <section id="experiences" className="py-20" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6">
        <Reveal>
          <h2 className="text-[22px] font-semibold tracking-tight mb-8">{t("sec_experiences")}</h2>
        </Reveal>
        <div className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory">
          {items.map((exp) => (
            <div
              key={exp.id}
              className="glass flex-shrink-0 w-64 rounded-[16px] overflow-hidden snap-start"
            >
              {exp.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={exp.image} alt={exp.title} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <div className="text-[14px] font-medium mb-1">{exp.title}</div>
                {exp.price != null && <div className="text-[13px] text-[var(--ash)]">₦{exp.price.toLocaleString()}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
