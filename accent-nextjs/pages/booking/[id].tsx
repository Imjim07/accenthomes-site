"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Script from "next/script";
import { motion } from "framer-motion";
import type { Listing } from "@/types/listing";
import type { BookingPayload } from "@/types/booking";
import { getListingById } from "@/lib/listings";
import {
  calcNights,
  clearPendingPayment,
  createBooking,
  hasOverlappingBooking,
  savePendingPayment,
} from "@/lib/booking";
import { PAYSTACK_KEY } from "@/lib/firebase";
import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import GlassIcon from "@/components/GlassIcon";

type Step = 1 | 2 | 3;

export default function BookingPage() {
  const router = useRouter();
  const { id, checkIn, checkOut, guests: guestsParam } = router.query;
  const { t } = useI18n();
  const { format } = useCurrency();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<Step>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paystackReady, setPaystackReady] = useState(false);
  const [lastPayload, setLastPayload] = useState<BookingPayload | null>(null);

  useEffect(() => {
    if (typeof id !== "string") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the fetch this effect starts
    setLoading(true);
    getListingById(id)
      .then(setListing)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--canvas)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-[var(--hairline)] border-t-[var(--lilac)] animate-spin" />
      </div>
    );
  }

  const ci = typeof checkIn === "string" ? checkIn : "";
  const co = typeof checkOut === "string" ? checkOut : "";
  const guests = typeof guestsParam === "string" ? parseInt(guestsParam, 10) || 1 : 1;

  if (!listing || !ci || !co) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--canvas)" }}>
        <p className="text-[16px]">Missing booking details.</p>
        <Link href="/" className="text-[14px] font-medium" style={{ color: "var(--lilac)" }}>
          ← Back home
        </Link>
      </div>
    );
  }

  const nights = calcNights(ci, co);
  const rent = nights * (listing.priceNight || 0);
  const caution = guests > 5 ? listing.cautionLarge ?? listing.cautionDeposit ?? 0 : listing.cautionDeposit ?? 0;
  const total = rent + caution;

  function validateStep1(): string | null {
    if (!name.trim()) return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email.";
    if (!phone.trim() || phone.trim().length < 7) return "Please enter a valid phone number.";
    if (nights <= 0) return "Invalid check-in/check-out dates.";
    return null;
  }

  async function finalizeBooking(payload: BookingPayload) {
    try {
      const res = await createBooking(payload);
      clearPendingPayment();
      router.push(`/booking/success/${res.bookingId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong finalizing your booking.");
      setSubmitting(false);
    }
  }

  async function initPay() {
    setError("");
    const v = validateStep1();
    if (v) {
      setError(v);
      return;
    }
    if (!paystackReady || !window.PaystackPop) {
      setError("Payment is still loading — please try again in a moment.");
      return;
    }

    const overlap = await hasOverlappingBooking(listing!.id, ci, co);
    if (overlap) {
      setError("These dates were just booked by someone else. Please choose different dates.");
      return;
    }

    setSubmitting(true);
    setStep(3);
    const ref = "AH-" + Date.now();

    const handler = window.PaystackPop.setup({
      key: PAYSTACK_KEY,
      email,
      amount: Math.round(total * 100),
      currency: "NGN",
      ref,
      callback: (response) => {
        const payload: BookingPayload = {
          aptId: listing!.id,
          aptName: listing!.name,
          location: listing!.location || "Asaba GRA",
          checkIn: ci,
          checkOut: co,
          guests,
          nights,
          rent,
          caution,
          total,
          guestName: name,
          guestEmail: email,
          guestPhone: phone,
          paystackRef: response.reference,
        };
        savePendingPayment(payload);
        setLastPayload(payload);
        finalizeBooking(payload);
      },
      onClose: () => {
        setSubmitting(false);
        setStep(2);
      },
    });
    handler.openIframe();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] as const }}
      style={{ background: "var(--canvas)", minHeight: "100vh" }}
    >
      <Script src="https://js.paystack.co/v1/inline.js" strategy="afterInteractive" onLoad={() => setPaystackReady(true)} />

      <div className="max-w-lg mx-auto px-6 py-10">
        <Link href={`/apartments/${listing.id}`} className="text-[13px] text-[var(--ash)] inline-flex items-center gap-2 mb-6">
          <GlassIcon fa="fa-solid fa-arrow-left" glyph={13} size={24} /> {listing.name}
        </Link>

        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="flex-1 h-1 rounded-full"
              style={{ background: n <= step ? "var(--lilac)" : "var(--hairline)" }}
            />
          ))}
        </div>
        <p className="text-[12px] text-[var(--ash)] mb-6">{t("booking_step", { n: step })}</p>

        {step === 1 && (
          <div className="space-y-4">
            <h1 className="text-[20px] font-semibold mb-1">{t("booking_details")}</h1>
            <p className="text-[14px] text-[var(--ash)] mb-4">
              {formatDate(ci)} → {formatDate(co)} · {nights} night{nights !== 1 ? "s" : ""} · {guests} guest
              {guests !== 1 ? "s" : ""}
            </p>
            <input className="glass w-full rounded-[10px] px-4 py-3 text-[16px] outline-none" placeholder={t("field_name")} value={name} onChange={(e) => setName(e.target.value)} />
            <input className="glass w-full rounded-[10px] px-4 py-3 text-[16px] outline-none" placeholder={t("field_email")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="glass w-full rounded-[10px] px-4 py-3 text-[16px] outline-none" placeholder={t("field_phone")} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <div className="pt-4 text-[14px] space-y-1.5" style={{ borderTop: "1px solid var(--hairline)" }}>
              <div className="flex justify-between">
                <span className="text-[var(--ash)]">{format(listing.priceNight)} × {nights} night{nights !== 1 ? "s" : ""}</span>
                <span>{format(rent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ash)]">Refundable caution deposit</span>
                <span>{format(caution)}</span>
              </div>
              <div className="flex justify-between font-semibold pt-1.5" style={{ borderTop: "1px solid var(--hairline)" }}>
                <span>Total</span>
                <span>{format(total)}</span>
              </div>
            </div>
            {error && <div className="text-[13px]" style={{ color: "#c0392b" }}>{error}</div>}
            <button
              onClick={() => {
                const v = validateStep1();
                if (v) return setError(v);
                setError("");
                setStep(2);
              }}
              className="w-full rounded-full text-white text-[14px] font-medium py-3.5"
              style={{ background: "var(--lilac)" }}
            >
              {t("btn_continue")}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h1 className="text-[20px] font-semibold mb-1">{t("booking_review")}</h1>
            <p className="text-[14px] text-[var(--ash)]">
              {formatDate(ci)} → {formatDate(co)} · {nights} night{nights !== 1 ? "s" : ""} · {guests} guest
              {guests !== 1 ? "s" : ""}
            </p>
            <div className="pt-4 text-[14px] space-y-1.5" style={{ borderTop: "1px solid var(--hairline)" }}>
              <div className="flex justify-between">
                <span className="text-[var(--ash)]">Rent</span>
                <span>{format(rent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ash)]">Caution deposit (refundable)</span>
                <span>{format(caution)}</span>
              </div>
              <div className="flex justify-between font-semibold pt-1.5" style={{ borderTop: "1px solid var(--hairline)" }}>
                <span>Total</span>
                <span>{format(total)}</span>
              </div>
            </div>
            {error && <div className="text-[13px]" style={{ color: "#c0392b" }}>{error}</div>}
            <button
              onClick={initPay}
              className="w-full rounded-full text-white text-[14px] font-medium py-3.5"
              style={{ background: "var(--lilac)" }}
            >
              {t("btn_pay")} {format(total)}
            </button>
            <button onClick={() => setStep(1)} className="w-full text-[14px] text-[var(--ash)] py-1">
              {t("btn_back")}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="py-16 text-center">
            {error ? (
              <>
                <p className="text-[14px] mb-4" style={{ color: "#c0392b" }}>{error}</p>
                <button
                  onClick={() => {
                    if (!lastPayload) return;
                    setError("");
                    setSubmitting(true);
                    finalizeBooking(lastPayload);
                  }}
                  className="rounded-full text-white text-[14px] font-medium px-6 py-3"
                  style={{ background: "var(--lilac)" }}
                >
                  {t("btn_retry")}
                </button>
                <p className="text-[12px] text-[var(--ash)] mt-3">
                  Your payment succeeded — we just need to confirm the booking. It&apos;s safe to retry.
                </p>
              </>
            ) : (
              <>
                <div className="w-8 h-8 mx-auto mb-4 rounded-full border-2 border-[var(--hairline)] border-t-[var(--lilac)] animate-spin" />
                <p className="text-[14px] text-[var(--ash)]">{submitting ? "Confirming your booking…" : "Opening payment…"}</p>
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
