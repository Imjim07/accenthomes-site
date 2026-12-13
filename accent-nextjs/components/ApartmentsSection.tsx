"use client";

import Link from "next/link";
import type { Listing } from "@/types/listing";
import { isListingAvailable, listingCoverPhoto } from "@/types/listing";
import { useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import Reveal from "./Reveal";

function EditorialCard({ listing, index }: { listing: Listing; index: number }) {
  const { t } = useI18n();
  const { format } = useCurrency();
  const available = isListingAvailable(listing);
  const cover = listingCoverPhoto(listing);

  return (
    <Reveal delay={Math.min(index * 0.08, 0.4)}>
      <Link
        href={`/apartments/${listing.id}`}
        className="group relative block w-full h-[70vh] min-h-[420px] rounded-[20px] overflow-hidden mb-6"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          alt={listing.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <span className="glass absolute top-5 left-5 rounded-full text-white text-[12px] font-semibold px-3 py-1.5">
          {available ? t("apt_available") : t("apt_booked")}
        </span>

        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <h3 className="text-[26px] md:text-[32px] font-semibold mb-1">{listing.name}</h3>
          <p className="text-[14px] text-white/80 mb-3">
            {listing.location || "Asaba GRA"}
            {listing.bedrooms ? ` · ${listing.bedrooms} Bedroom${listing.bedrooms > 1 ? "s" : ""}` : ""}
          </p>
          <p className="text-[15px] mb-4">
            <strong>{format(listing.priceNight)}</strong> {t("apt_per_night")}
          </p>
          <span className="inline-flex items-center gap-2 text-[14px] font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            {t("apt_view")}
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export default function ApartmentsSection({
  listings,
  loading,
}: {
  listings: Listing[];
  loading: boolean;
}) {
  const { t } = useI18n();

  return (
    <section id="apartments" className="py-20 md:py-28 scroll-mt-10" style={{ background: "var(--canvas)" }}>
      <div className="mx-auto max-w-3xl px-6">
        <Reveal>
          <h2 className="text-[26px] md:text-[32px] font-semibold tracking-tight mb-10 text-center">
            {t("sec_apartments")}
          </h2>
        </Reveal>

        {loading ? (
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-[70vh] min-h-[420px] rounded-[20px] animate-pulse" style={{ background: "var(--hairline)" }} />
            ))}
          </div>
        ) : (
          listings.map((l, i) => <EditorialCard key={l.id} listing={l} index={i} />)
        )}
      </div>
    </section>
  );
}
