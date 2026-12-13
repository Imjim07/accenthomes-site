"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useI18n } from "@/lib/i18n";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import LiquidNavbar, { NimbusIcons, type LiquidNavItem } from "./LiquidNavbar";

const svg = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const ICONS = {
  // The Nimbus house icon (its door lights up on tap with the "glow" scene).
  residences: NimbusIcons.home,
  neighbourhood: svg(
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>,
  ),
  contact: svg(<path d="M4.5 18.5 5.6 15A7.5 7.5 0 1 1 9 18.3l-4.5.2Z" />),
};

const LINKS = ["/#apartments", "/#neighbourhood", "/#contact"];

/** "full" ≥1024px (labels), "icons" 768–1023px (icon-only links), "mobile" <768px (no links). */
type Layout = "full" | "icons" | "mobile";

function useLayout(): Layout {
  const [layout, setLayout] = useState<Layout>("full");
  useEffect(() => {
    const lg = window.matchMedia("(min-width: 1024px)");
    const md = window.matchMedia("(min-width: 768px)");
    const update = () => setLayout(lg.matches ? "full" : md.matches ? "icons" : "mobile");
    update();
    lg.addEventListener("change", update);
    md.addEventListener("change", update);
    return () => {
      lg.removeEventListener("change", update);
      md.removeEventListener("change", update);
    };
  }, []);
  return layout;
}

/** Index of the active item: 0 is the wordmark, 1–3 the section links. */
function activeIndex(asPath: string, withLinks: boolean): number {
  if (!withLinks) return 0;
  const [path, hash] = asPath.split("#");
  const byHash = LINKS.findIndex((h) => h.split("#")[1] === hash);
  if (byHash >= 0) return byHash + 1;
  if (path.startsWith("/apartments")) return 1;
  return 0;
}

export default function Nav() {
  const { t } = useI18n();
  const router = useRouter();
  const layout = useLayout();
  const withLinks = layout !== "mobile";
  const [active, setActive] = useState(0);

  // Follow the URL after hydration (the server never sees the #hash).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the router, which is external state
    setActive(activeIndex(router.asPath, withLinks));
  }, [router.asPath, withLinks]);

  const items: LiquidNavItem[] = [
    { label: "Accent Homes", href: "/", fx: "none", className: "nimbus-brand nimbus-keep" },
    ...(withLinks
      ? [
          { label: t("nav_residences"), href: LINKS[0], icon: ICONS.residences, fx: "glow" as const, className: "nimbus-push" },
          { label: t("nav_neighbourhood"), href: LINKS[1], icon: ICONS.neighbourhood, fx: "drop" as const },
          { label: t("nav_contact"), href: LINKS[2], icon: ICONS.contact, fx: "wave" as const },
        ]
      : []),
  ];

  return (
    <header className="absolute top-0 inset-x-0 z-50 px-4 md:px-10 py-5 md:py-6">
      <LiquidNavbar
        items={items}
        active={active}
        onChange={(i) => setActive(i)}
        tone="dark"
        compact={layout === "icons"}
        className="w-full"
        style={{ fontFamily: "var(--font-hanken), ui-sans-serif, system-ui, sans-serif" }}
        end={
          <>
            <ThemeToggle />
            <LanguageSwitcher />
            <Link
              href="/#apartments"
              className="glass hidden sm:inline-flex rounded-full text-white text-[14px] font-medium px-5 py-2.5"
            >
              {t("nav_book")}
            </Link>
          </>
        }
      />
    </header>
  );
}
