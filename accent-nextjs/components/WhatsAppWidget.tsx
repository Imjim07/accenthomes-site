"use client";

import { WHATSAPP_NUMBER } from "@/lib/firebase";

export default function WhatsAppWidget() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-105 transition-transform"
      style={{ boxShadow: "0 4px 20px rgba(37,211,102,0.5)" }}
      aria-label="Chat on WhatsApp"
    >
      <i className="fa-brands fa-whatsapp text-2xl" />
    </a>
  );
}
