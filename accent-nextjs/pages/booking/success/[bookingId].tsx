"use client";

import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import GlassIcon from "@/components/GlassIcon";

export default function BookingSuccessPage() {
  const router = useRouter();
  const { bookingId } = router.query;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "var(--canvas)" }}
    >
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
          <GlassIcon fa="fa-solid fa-check" glyph={24} size={64} intro />
        </div>
        <h1 className="text-[22px] font-semibold mb-2">You&apos;re all set!</h1>
        <p className="text-[14px] text-[var(--ash)] mb-1">Your stay at Accent Homes is confirmed.</p>
        <p className="text-[12px] text-[var(--ash)] mb-8">Booking reference: {bookingId}</p>
        <Link
          href="/"
          className="inline-block rounded-full text-white text-[14px] font-medium px-6 py-3"
          style={{ background: "var(--lilac)" }}
        >
          Back to home
        </Link>
      </div>
    </motion.div>
  );
}
