import type { CSSProperties, MouseEventHandler, ReactElement, ReactNode } from "react";

export type GlassIconsColor =
  | "blue" | "purple" | "red" | "indigo" | "orange"
  | "green" | "teal" | "pink" | "graphite" | "silver"
  | (string & {});

export interface GlassIconsItem {
  icon: ReactNode;
  label: string;
  color?: GlassIconsColor;
  href?: string;
  target?: string;
  onClick?: MouseEventHandler;
  id?: string;
  className?: string;
}

export interface GlassIconsProps {
  items?: GlassIconsItem[];
  size?: number;
  gap?: number;
  columns?: number;
  roundness?: number;
  refraction?: number;
  bevel?: number;
  dispersion?: number;
  frost?: number;
  shine?: number;
  tint?: string;
  tintOpacity?: number;
  iconColor?: string;
  plate?: "tilt" | "offset" | "circle" | "none";
  tilt?: number;
  spread?: number;
  hover?: "lift" | "float" | "press" | "none";
  parallax?: number;
  labels?: "hover" | "always" | "none";
  intro?: boolean;
  theme?: "dark" | "light";
  /** ACCENT: 'css' skips WebGL and uses the CSS fallback. */
  renderer?: "auto" | "css";
  className?: string;
  style?: CSSProperties;
}

declare const GlassIcons: (props: GlassIconsProps) => ReactElement;
export default GlassIcons;
