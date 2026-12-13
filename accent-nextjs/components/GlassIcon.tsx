"use client";

import type { CSSProperties } from "react";
import GlassIcons from "@/components/GlassIcons/GlassIcons";
import { useTheme } from "@/lib/theme";

/** Brand plate colours. Concrete values, because the WebGL renderer can't read CSS variables. */
export const GLASS_COLORS = {
  lilac: "linear-gradient(135deg, #c3a3cf, #8a5a96)", // --color-lilac-bright → deeper --color-lilac
  whatsapp: "linear-gradient(135deg, #4be47f, #1ea952)",
  sun: "orange",
  close: "graphite",
} as const;

interface GlassIconProps {
  /** FontAwesome classes, e.g. "fa-solid fa-wifi". */
  fa: string;
  /** Glyph size in px. Matches the icon's size before the glass treatment. */
  glyph: number;
  /** Tile size in px (the component's minimum is 24). */
  size: number;
  color?: string;
  /** Play the entrance animation when scrolled into view. */
  intro?: boolean;
  /** Tiles under 40px use the CSS renderer so pages stay under the browser's WebGL context limit. */
  renderer?: "auto" | "css";
  className?: string;
  style?: CSSProperties;
}

/**
 * One decorative glass icon (React Bits GlassIcons, single item).
 * It renders as a <span>, so it can sit inside an existing button or link; the parent
 * keeps its own accessible name.
 */
export default function GlassIcon({
  fa,
  glyph,
  size,
  color = GLASS_COLORS.lilac,
  intro = false,
  renderer,
  className = "",
  style,
}: GlassIconProps) {
  const { theme } = useTheme();
  return (
    <span
      className={`glass-icon-slot ${className}`}
      style={{ width: Math.max(24, size), height: Math.max(24, size), ...style }}
      aria-hidden="true"
    >
      <GlassIcons
        items={[{ icon: <i className={fa} />, color, label: "" }]}
        size={size}
        gap={0}
        columns={1}
        labels="none"
        intro={intro}
        theme={theme === "dark" ? "dark" : "light"}
        renderer={renderer ?? (size < 40 ? "css" : "auto")}
        style={{ ["--glass-icon-glyph" as string]: `${glyph}px` } as CSSProperties}
      />
    </span>
  );
}
