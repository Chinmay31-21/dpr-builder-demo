import { useMemo } from "react";
import { Platform, StyleSheet } from "react-native";

const ink = "#FFFFFF";
const canvas = "#000000";
const panel = "#111111";
const raised = "#1E1E1E";
const muted = "#999999";
const focus = "#0099FF";
const success = "#00BB88";
const line = "rgba(118,118,118,0.38)";

export const colors = {
  surface: canvas, surfaceSecondary: panel, surfaceTertiary: raised, surfaceInverse: "#DEDEDE",
  onSurface: ink, onSurfaceSecondary: ink, onSurfaceTertiary: "#D0D0D0", onSurfaceInverse: canvas,
  muted, decoration: "#666666", brand: canvas, onBrand: ink, brandPrimary: canvas, onBrandPrimary: ink,
  brandSecondary: focus, onBrandSecondary: ink, brandTertiary: success, onBrandTertiary: canvas,
  brandMuted: muted, secondarySoft: raised, tertiarySoft: panel, warningSoft: raised, errorSoft: raised,
  overlay: "rgba(0,0,0,0.78)", shadow: canvas, success, onSuccess: canvas,
  warning: "#F4C173", onWarning: canvas, error: "#FF8989", onError: canvas, info: ink, onInfo: canvas,
  border: line, divider: line, borderStrong: "#767676",
};

export const paper = {
  background: ink, text: canvas, secondary: "#414141", line: "#C7C7C7", header: "#F3F3F3",
};

export type ThemeColors = typeof colors;
export const fonts = {
  regular: "Inter-400", medium: "Inter-500", semibold: "Inter-600", bold: "Inter-700",
  mono: Platform.select({ ios: "Menlo", default: "monospace" }),
};
export const spacing = { xs: 5, sm: 10, md: 15, lg: 20, xl: 30, xxl: 40, xxxl: 60 };
export const radius = { sm: 6, md: 10, lg: 15, pill: 6 };
export function useTheme() {
  return { scheme: "dark" as const, colors };
}

export function makeStyles<T extends Parameters<typeof StyleSheet.create>[0]>(factory: (c: ThemeColors) => T) {
  return () => useMemo(() => StyleSheet.create(factory(colors)), []);
}
