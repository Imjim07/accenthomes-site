"use client";

import Nav from "./Nav";
import Footer from "./Footer";

export default function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ background: "var(--canvas)", minHeight: "100vh" }}>
      <div className="relative" style={{ background: "var(--ink)" }}>
        <Nav />
        <div className="pt-28 pb-10 px-6 text-center" style={{ color: "#fff" }}>
          <h1 className="text-[28px] font-semibold">{title}</h1>
        </div>
      </div>
      <div className="max-w-[720px] mx-auto px-6 py-14 text-[15px] leading-relaxed">{children}</div>
      <Footer />
    </div>
  );
}
