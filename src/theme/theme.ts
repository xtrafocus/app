export const colors = {
  bg: "#07111f",
  bg2: "#0b1729",

  panel: "rgba(13, 23, 40, 0.72)",
  panelStrong: "rgba(15, 27, 46, 0.9)",
  panelSoft: "rgba(255, 255, 255, 0.05)",

  line: "rgba(255, 255, 255, 0.1)",
  line2: "rgba(130, 160, 255, 0.22)",

  text: "#f4f8ff",
  text2: "#b1bfd8",
  text3: "#8fa0bd",

  cyan: "#67e8f9",
  blue: "#5b7cff",
  violet: "#9b7cff",
  teal: "#33d6c6",

  danger: "#ff7d9c",
  success: "#67f0a5",
  warning: "#ffd36b",
};

export const gradients = {
  main: ["#6ee7f9", "#6d8dff", "#a178ff"] as const,
  bg: ["#07111f", "#081220", "#091321"] as const,
  panel: ["rgba(255,255,255,0.06)", "rgba(255,255,255,0.03)"] as const,
  soft: ["rgba(103, 232, 249, 0.15)", "rgba(155, 124, 255, 0.15)"] as const,
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 14,
  md: 18,
  lg: 24,
  xl: 28,
};
