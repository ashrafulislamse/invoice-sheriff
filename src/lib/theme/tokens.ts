/**
 * Invoice Sheriff — Centralized Design Tokens
 * Single source of truth for the design system.
 * Referenced by Tailwind config and TS components.
 */

export const colors = {
  // Primary palette
  navy: {
    50: "#f0f4fa",
    100: "#dce5f3",
    200: "#b9cbe7",
    300: "#8aa8d4",
    400: "#5a82bd",
    500: "#3a64a3",
    600: "#2b4e86",
    700: "#223e6c",
    800: "#1a3053",
    900: "#14253f",
    950: "#0c1626",
  },
  blue: {
    50: "#eff6ff",
    100: "#dbeafe",
    200: "#bfdbfe",
    300: "#93c5fd",
    400: "#60a5fa",
    500: "#3b82f6",
    600: "#2563eb",
    700: "#1d4ed8",
    800: "#1e40af",
    900: "#1e3a8a",
  },
  sky: {
    50: "#f0f9ff",
    100: "#e0f2fe",
    200: "#bae6fd",
    300: "#7dd3fc",
    400: "#38bdf8",
    500: "#0ea5e9",
    600: "#0284c7",
    700: "#0369a1",
    800: "#075985",
  },
  // Neutral palette
  gray: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
  },
  // Status colors
  success: {
    50: "#f0fdf4",
    100: "#dcfce7",
    200: "#bbf7d0",
    500: "#22c55e",
    600: "#16a34a",
    700: "#15803d",
  },
  warning: {
    50: "#fffbeb",
    100: "#fef3c7",
    200: "#fde68a",
    500: "#f59e0b",
    600: "#d97706",
    700: "#b45309",
  },
  danger: {
    50: "#fef2f2",
    100: "#fee2e2",
    200: "#fecaca",
    500: "#ef4444",
    600: "#dc2626",
    700: "#b91c1c",
  },
  purple: {
    50: "#faf5ff",
    100: "#f3e8ff",
    200: "#e9d5ff",
    500: "#a855f7",
    600: "#9333ea",
    700: "#7e22ce",
  },
} as const;

export type ColorToken = keyof typeof colors;

/** Semantic aliases used across the app */
export const semantic = {
  background: colors.gray[50],
  surface: "#ffffff",
  border: colors.gray[200],
  textPrimary: colors.navy[900],
  textSecondary: colors.gray[600],
  textMuted: colors.gray[500],
  brandPrimary: colors.blue[600],
  brandDark: colors.navy[800],
} as const;

/** Typography scale */
export const typography = {
  pageTitle: {
    fontSize: "1.875rem", // 30px
    lineHeight: "2.25rem",
    fontWeight: 700,
    color: colors.navy[900],
  },
  sectionTitle: {
    fontSize: "1.125rem", // 18px
    lineHeight: "1.5rem",
    fontWeight: 600,
    color: colors.navy[900],
  },
  cardTitle: {
    fontSize: "1rem",
    lineHeight: "1.5rem",
    fontWeight: 600,
    color: colors.navy[900],
  },
  body: {
    fontSize: "0.875rem",
    lineHeight: "1.5rem",
    color: colors.gray[700],
  },
  metadata: {
    fontSize: "0.8125rem",
    color: colors.gray[500],
  },
  label: {
    fontSize: "0.8125rem",
    fontWeight: 500,
    color: colors.gray[600],
  },
  helper: {
    fontSize: "0.75rem",
    color: colors.gray[500],
  },
  table: {
    fontSize: "0.875rem",
    color: colors.gray[700],
  },
} as const;

/** Spacing scale */
export const spacing = {
  page: "1.5rem", // 24px page padding
  section: "1.5rem", // 24px section gap
  card: "1.25rem", // 20px card padding
  gap: "1rem", // 16px default gap
  tight: "0.5rem", // 8px
} as const;

/** Radius scale */
export const radius = {
  sm: "0.375rem", // 6px
  md: "0.5rem", // 8px
  lg: "0.75rem", // 12px
  xl: "1rem", // 16px
  full: "9999px",
} as const;

/** Shadow scale — very subtle */
export const shadows = {
  sm: "0 1px 2px 0 rgb(15 23 42 / 0.05)",
  md: "0 1px 3px 0 rgb(15 23 42 / 0.08), 0 1px 2px -1px rgb(15 23 42 / 0.05)",
  lg: "0 4px 6px -1px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.05)",
  focus: "0 0 0 3px rgb(59 130 246 / 0.25)",
} as const;

/** Breakpoints (px) */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1440,
} as const;

/** Sidebar / header dimensions */
export const layout = {
  sidebarWidth: "256px",
  sidebarCollapsedWidth: "72px",
  headerHeight: "64px",
} as const;
