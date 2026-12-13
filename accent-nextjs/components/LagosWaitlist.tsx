"use client";

import { useState } from "react";
import { saveLagosInterest } from "@/lib/settings";
import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

export default function LagosWaitlist() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    setStatus("sending");
    try {
      await saveLagosInterest(email);
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="lagos" className="py-16 md:py-20" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <Reveal>
          <div className="glass rounded-[20px] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="inline-block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: "var(--lilac)" }}>
                {t("sec_lagos")}
              </span>
              <h3 className="text-[20px] font-medium mb-1">Accent Homes is coming to Lagos</h3>
              <p className="text-[14px] text-[var(--ash)]">
                Join the waitlist to get early access to our first Lagos residences.
              </p>
            </div>
            {status === "done" ? (
              <p className="text-[14px] font-medium">You&apos;re on the list — thank you!</p>
            ) : (
              <form onSubmit={submit} className="flex w-full md:w-auto gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="glass flex-1 md:w-64 rounded-full px-4 py-2.5 text-[14px] outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="rounded-full text-white text-[14px] font-medium px-5 py-2.5 disabled:opacity-60"
                  style={{ background: "var(--lilac)" }}
                >
                  Notify me
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
