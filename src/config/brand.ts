export const brandConfig = {
  name: "FitPulse",
  colors: {
    charcoal: "#121212",
    deepCharcoal: "#0A0C0B",
    elevatedCharcoal: "#1C211E",
    forestGreen: "#228B22",
    deepForestGreen: "#14532D",
    emerald: "#4ADE80",
    crimsonRed: "#DC143C",
    softWhite: "#F5F5F5",
    mutedGray: "#9CA3AF",
    graphite: "#2D3530",
  },
  animation: {
    fast: 0.15,
    normal: 0.25,
    slow: 0.35,
    spring: {
      stiffness: 300,
      damping: 25,
      mass: 0.8,
    },
  },
} as const;