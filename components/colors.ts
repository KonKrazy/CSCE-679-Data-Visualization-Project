import { color, interpolateLab, interpolateRgb } from "d3";

export const Z_LIMIT = 2.5;
const NEUTRAL = 0.25;
export type Theme = "light" | "dark";
export const themePalette = {
  dark: { neutral: "#475569", negative: "#f87171", positive: "#60a5fa", noData: "#1e293b", context: "#64748b", axis: "#94a3b8", grid: "#334155", baseline: "#94a3b8", outline: "#0f172a", hover: "#facc15", selected: "#ffffff", trajectory: "#38bdf8", brush: "#38bdf84d", brushOutline: "#7dd3fc", text: "#f8fafc" },
  light: { neutral: "#e2e8f0", negative: "#dc2626", positive: "#2563eb", noData: "#94a3b8", context: "#cbd5e1", axis: "#475569", grid: "#cbd5e1", baseline: "#64748b", outline: "#ffffff", hover: "#f59e0b", selected: "#0f172a", trajectory: "#0284c7", brush: "#0284c733", brushOutline: "#0369a1", text: "#0f172a" },
} as const;

function rgbTuple(value: string): [number, number, number] {
  const parsed = color(value)!.rgb();
  return [Math.round(parsed.r), Math.round(parsed.g), Math.round(parsed.b)];
}
export function zColor(z: number, theme: Theme): [number, number, number] {
  const palette = themePalette[theme];
  if (Math.abs(z) < NEUTRAL) return rgbTuple(palette.neutral);
  // Most |z| fall below 1.5, so start partly saturated and ease with sqrt to keep moderate gaps visible.
  const t = Math.min(1, (Math.abs(z) - NEUTRAL) / (Z_LIMIT - NEUTRAL));
  // Lab keeps the dark ramp perceptually even; on the light surface Lab drifts gray→blue through
  // lavender, so light mode mixes in RGB to stay recognisably blue.
  const scale = (theme === "light" ? interpolateRgb : interpolateLab)(palette.neutral, z < 0 ? palette.negative : palette.positive);
  const rgb = color(scale(0.2 + 0.8 * Math.sqrt(t)))!.rgb();
  return [Math.round(rgb.r), Math.round(rgb.g), Math.round(rgb.b)];
}
export function legendGradient(theme: Theme): string {
  return `linear-gradient(to right, ${Array.from({ length: 101 }, (_, i) => `rgb(${zColor(-Z_LIMIT + i / 100 * 2 * Z_LIMIT, theme).join(",")}) ${i}%`).join(",")})`;
}

export function zTextColor(z: number, theme: Theme): string {
  const [r, g, b] = zColor(z, theme).map(channel => { const s = channel / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#020617" : "#f8fafc";
}
