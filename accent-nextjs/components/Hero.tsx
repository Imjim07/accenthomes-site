"use client";

import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

const HERO_IMG =
  "https://images.unsplash.com/photo-1593194632872-3d19dab6e278?q=80&w=1600&auto=format&fit=crop";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const word = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as const } },
};

function RevealWords({ text }: { text: string }) {
  return (
    <motion.span variants={container} initial="hidden" animate="show" className="inline-block">
      {text.split(" ").map((w, i) => (
        <motion.span key={i} variants={word} className="inline-block mr-[0.3em]">
          {w}
        </motion.span>
      ))}
    </motion.span>
  );
}

export default function Hero({ listingCount }: { listingCount: number }) {
  const { t } = useI18n();

  return (
    <section className="relative h-screen min-h-[640px] flex items-center justify-center text-center overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={HERO_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 px-6 max-w-2xl mx-auto text-white">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-xs font-semibold tracking-[0.28em] uppercase mb-4"
          style={{ color: "var(--color-lilac-bright)" }}
        >
          {t("hero_eyebrow")}
        </motion.div>

        <h1 className="text-[32px] md:text-[52px] font-semibold leading-[1.1] mb-6">
          <RevealWords text={t("hero_title_1")} />
          <br />
          <RevealWords text={t("hero_title_2")} />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-[15px] text-white/80 leading-relaxed mb-8"
        >
          {t("hero_sub")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-center gap-3 flex-wrap"
        >
          <a href="#apartments" className="glass rounded-full text-white text-[14px] font-medium px-6 py-3">
            {t("hero_cta")}
          </a>
          <a href="#contact" className="rounded-full border border-white/40 text-white text-[14px] font-medium px-6 py-3 hover:bg-white/10 transition">
            {t("hero_cta2")}
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-10 text-[13px] text-white/70"
        >
          {listingCount || "—"} residences · 4.9★ guest rating
        </motion.div>
      </div>
    </section>
  );
}
