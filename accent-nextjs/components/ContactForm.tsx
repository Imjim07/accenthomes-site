"use client";

import { useState } from "react";
import type { Listing } from "@/types/listing";
import { saveInquiry } from "@/lib/settings";
import { WHATSAPP_NUMBER } from "@/lib/firebase";
import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

export default function ContactForm({ listings }: { listings: Listing[] }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [apartment, setApartment] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      await saveInquiry({ name, phone, email, checkIn, checkOut, apartment, message });
      setStatus("done");
      setName("");
      setPhone("");
      setEmail("");
      setCheckIn("");
      setCheckOut("");
      setApartment("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  const inputClass = "glass w-full rounded-[10px] px-4 py-3 text-[16px] outline-none";

  return (
    <section id="contact" className="py-16 md:py-20 scroll-mt-10" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Reveal>
          <div className="glass-strong rounded-[20px] p-8 md:p-10 h-full">
            <h2 className="text-[22px] font-semibold mb-4">{t("sec_contact")}</h2>
            <p className="text-[14px] text-[var(--ash)] mb-8 leading-relaxed">
              Questions about a residence, availability, or a custom stay? Reach out and
              we&apos;ll respond within the day.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="glass inline-flex items-center gap-2 rounded-full text-[14px] font-medium px-5 py-3"
            >
              <i className="fa-brands fa-whatsapp" /> Chat on WhatsApp
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} className="space-y-4">
            {status === "done" ? (
              <p className="text-[14px] font-medium py-6">
                Thanks — we&apos;ve received your enquiry and will be in touch shortly.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputClass} placeholder={t("field_name")} required value={name} onChange={(e) => setName(e.target.value)} />
                  <input className={inputClass} placeholder={t("field_phone")} required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <input className={inputClass} type="email" placeholder={t("field_email")} value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputClass} type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                  <input className={inputClass} type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                </div>
                <select className={inputClass} value={apartment} onChange={(e) => setApartment(e.target.value)}>
                  <option value="">Any available residence</option>
                  {listings.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
                <textarea
                  className={inputClass}
                  placeholder={t("field_message")}
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="rounded-full text-white text-[14px] font-medium px-6 py-3.5 disabled:opacity-60"
                  style={{ background: "var(--lilac)" }}
                >
                  {status === "sending" ? "Sending…" : t("btn_send")}
                </button>
                {status === "error" && (
                  <p className="text-[13px]" style={{ color: "#c0392b" }}>
                    Something went wrong — please try again.
                  </p>
                )}
              </>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
