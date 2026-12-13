"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Amenity, Listing } from "@/types/listing";
import { AMENITY_ICON_MAP, isListingAvailable, listingPhotoUrls } from "@/types/listing";
import { getListingById } from "@/lib/listings";
import { calcNights } from "@/lib/booking";
import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import GlassIcon from "@/components/GlassIcon";

export default function ApartmentDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useI18n();
  const { format } = useCurrency();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(1);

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

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--canvas)" }}>
        <p className="text-[16px]">We couldn&apos;t find that residence.</p>
        <Link href="/" className="text-[14px] font-medium" style={{ color: "var(--lilac)" }}>
          ← Back to all residences
        </Link>
      </div>
    );
  }

  const photos = listingPhotoUrls(listing);
  const available = isListingAvailable(listing);
  const maxGuests = listing.maxGuests || 6;
  const nights = checkIn && checkOut ? calcNights(checkIn, checkOut) : 0;
  const total = nights * (listing.priceNight || 0);

  function reserve() {
    if (!checkIn || !checkOut) return;
    router.push(
      `/booking/${listing!.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] as const }}
      style={{ background: "var(--canvas)", minHeight: "100vh" }}
    >
      <Nav />

      <div className="relative h-[50vh] min-h-[360px] bg-black">
        {photos.length > 0 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photos[photoIdx]} alt={listing.name} className="w-full h-full object-cover" />
        )}
        {photos.length > 1 && (
          <>
            <button
              onClick={() => setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center"
              aria-label="Previous photo"
            >
              <GlassIcon fa="fa-solid fa-chevron-left" glyph={16} size={40} />
            </button>
            <button
              onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center"
              aria-label="Next photo"
            >
              <GlassIcon fa="fa-solid fa-chevron-right" glyph={16} size={40} />
            </button>
          </>
        )}
        <Link
          href="/"
          className="absolute top-24 left-6 w-10 h-10 flex items-center justify-center"
          aria-label="Back to all apartments"
        >
          <GlassIcon fa="fa-solid fa-arrow-left" glyph={16} size={40} />
        </Link>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-[28px] font-semibold mb-2">{listing.name}</h1>
        <p className="text-[14px] text-[var(--ash)] mb-8">
          {listing.location || "Asaba GRA"}
          {listing.bedrooms ? ` · ${listing.bedrooms} Bedroom${listing.bedrooms > 1 ? "s" : ""}` : ""}
          {` · Up to ${maxGuests} guests`}
        </p>

        {listing.description && (
          <p className="text-[16px] leading-relaxed mb-8">{listing.description}</p>
        )}

        {listing.amenities && listing.amenities.length > 0 && (
          <div className="mb-10">
            <h3 className="text-[16px] font-medium mb-4">What this place offers</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {listing.amenities.map((a, i) => {
                const amenity: Amenity = typeof a === "string" ? { icon: "wifi", label: a } : a;
                const iconClass = AMENITY_ICON_MAP[amenity.icon] || "fa-circle-check";
                return (
                  <div key={i} className="flex items-center gap-3 text-[14px]">
                    <GlassIcon fa={`fa-solid ${iconClass}`} glyph={14} size={28} />
                    {amenity.label}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-6 mb-8" style={{ borderTop: "1px solid var(--hairline)" }}>
          <h3 className="text-[16px] font-medium mb-4">Select dates</h3>
          <AvailabilityCalendar
            aptId={listing.id}
            checkIn={checkIn}
            checkOut={checkOut}
            onChange={(a, b) => {
              setCheckIn(a);
              setCheckOut(b);
            }}
          />
        </div>

        <div className="pt-6 flex items-center justify-between" style={{ borderTop: "1px solid var(--hairline)" }}>
          <span className="text-[14px] text-[var(--ash)]">{t("field_guests")}</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ border: "1px solid var(--hairline)" }}
            >
              −
            </button>
            <span className="w-6 text-center text-[14px]">{guests}</span>
            <button
              onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ border: "1px solid var(--hairline)" }}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div
        className="sticky bottom-0 glass-strong px-6 py-4 flex items-center justify-between gap-4"
        style={{ background: "var(--canvas)" }}
      >
        <div className="text-[14px]">
          <strong className="text-[16px]">{format(listing.priceNight)}</strong>
          <span className="text-[var(--ash)]"> {t("apt_per_night")}</span>
          {nights > 0 && (
            <div className="text-[var(--ash)]">
              {nights} night{nights > 1 ? "s" : ""} · {format(total)}
            </div>
          )}
        </div>
        <button
          disabled={!available || !checkIn || !checkOut}
          onClick={reserve}
          className="rounded-full text-white text-[14px] font-medium px-6 py-3 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "var(--lilac)" }}
        >
          {available ? "Reserve" : t("apt_booked")}
        </button>
      </div>

      <Footer />
      <WhatsAppWidget />
    </motion.div>
  );
}
