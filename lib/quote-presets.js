export const ASPECT_RATIOS = {
  "1:1": {
    key: "1:1",
    label: "Square (1:1)",
    platform: "Instagram / X",
    width: 1080,
    height: 1080,
    aspectClass: "aspect-square",
  },
  "4:5": {
    key: "4:5",
    label: "Portrait (4:5)",
    platform: "IG / LinkedIn Feed",
    width: 1080,
    height: 1350,
    aspectClass: "aspect-[4/5]",
  },
  "9:16": {
    key: "9:16",
    label: "Story (9:16)",
    platform: "Stories / Reels",
    width: 1080,
    height: 1920,
    aspectClass: "aspect-[9/16]",
  },
  "16:9": {
    key: "16:9",
    label: "Wide (16:9)",
    platform: "X / Blog Cover",
    width: 1200,
    height: 675,
    aspectClass: "aspect-video",
  },
};

export const FONT_PRESETS = {
  sans: {
    key: "sans",
    label: "Modern Sans",
    description: "Clean geometric SaaS look",
    fontFamily: "var(--font-sans), Inter, ui-sans-serif, system-ui, sans-serif",
  },
  serif: {
    key: "serif",
    label: "Editorial Serif",
    description: "Book & magazine elegance",
    fontFamily: "var(--font-serif), Georgia, 'Times New Roman', serif",
  },
  display: {
    key: "display",
    label: "Bold Display",
    description: "Punchy headline presence",
    fontFamily: "var(--font-display), Inter, ui-sans-serif, sans-serif",
  },
  mono: {
    key: "mono",
    label: "Typewriter Mono",
    description: "Minimalist technical note",
    fontFamily: "var(--font-mono), ui-monospace, SFMono-Regular, monospace",
  },
};

export const PALETTE_PRESETS = {
  brand: {
    key: "brand",
    label: "Quote-Me Orange",
    accent: "#FF5722",
    secondary: "#16A34A",
    highlight: "#FACC15",
    gradientFrom: "#22C55E",
    gradientVia: "#16A34A",
    gradientTo: "#FACC15",
    paper: "#FFFFFF",
    ink: "#111111",
    mutedInk: "#525252",
  },
  emerald: {
    key: "emerald",
    label: "Forest Green",
    accent: "#16A34A",
    secondary: "#FF5722",
    highlight: "#FACC15",
    gradientFrom: "#15803D",
    gradientVia: "#22C55E",
    gradientTo: "#86EFAC",
    paper: "#F7FDF9",
    ink: "#0D1F14",
    mutedInk: "#3F5D4A",
  },
  sunlit: {
    key: "sunlit",
    label: "Warm Sun",
    accent: "#EA580C",
    secondary: "#CA8A04",
    highlight: "#FACC15",
    gradientFrom: "#FF5722",
    gradientVia: "#F97316",
    gradientTo: "#FACC15",
    paper: "#FFFDF7",
    ink: "#1C140D",
    mutedInk: "#645343",
  },
  noir: {
    key: "noir",
    label: "Noir Ink",
    accent: "#FF5722",
    secondary: "#22C55E",
    highlight: "#FACC15",
    gradientFrom: "#111111",
    gradientVia: "#262626",
    gradientTo: "#404040",
    paper: "#141414",
    ink: "#FAFAFA",
    mutedInk: "#A3A3A3",
  },
  warmpaper: {
    key: "warmpaper",
    label: "Editorial Paper",
    accent: "#FF5722",
    secondary: "#15803D",
    highlight: "#EAB308",
    gradientFrom: "#F5F1E8",
    gradientVia: "#ECE5D5",
    gradientTo: "#FACC15",
    paper: "#FAF6EE",
    ink: "#1C1917",
    mutedInk: "#57534E",
  },
};

export const TEMPLATE_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "minimal", label: "Minimal" },
  { key: "photo", label: "Photo" },
  { key: "editorial", label: "Editorial" },
  { key: "social", label: "Social" },
  { key: "bold", label: "Bold" },
];

export const IMAGE_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "nature", label: "Nature" },
  { key: "urban", label: "Urban" },
  { key: "minimal", label: "Minimal" },
  { key: "texture", label: "Textures" },
  { key: "general", label: "General" },
];

export const LAYOUT_KEYS = [
  "classic",
  "gradient",
  "poster",
  "overlay",
  "split",
  "editorial",
  "social",
  "quotemark",
  "polaroid",
  "glass",
  "brutalist",
  "duotone",
  "magazine",
  "accentbar",
];

export const DEFAULT_LAYOUT_KEY = "brutalist";

export const DEFAULT_STYLE_CONFIG = {
  fontFamily: "sans",
  fontSizeScale: 1,
  imageScale: 1.25,
  align: "left",
  palette: "brand",
  scrimOpacity: 0.55,
  showWatermark: true,
  watermarkText: "Quote-Me",
};

export function normalizeStyleConfig(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  return {
    fontFamily: FONT_PRESETS[input.fontFamily] ? input.fontFamily : "sans",
    fontSizeScale:
      typeof input.fontSizeScale === "number" &&
      input.fontSizeScale >= 0.7 &&
      input.fontSizeScale <= 1.4
        ? input.fontSizeScale
        : 1,
    imageScale:
      typeof input.imageScale === "number" &&
      input.imageScale >= 0.8 &&
      input.imageScale <= 1.6
        ? input.imageScale
        : 1.25,
    align: input.align === "center" ? "center" : "left",
    palette: PALETTE_PRESETS[input.palette] ? input.palette : "brand",
    scrimOpacity:
      typeof input.scrimOpacity === "number" &&
      input.scrimOpacity >= 0.1 &&
      input.scrimOpacity <= 0.85
        ? input.scrimOpacity
        : 0.55,
    showWatermark: input.showWatermark !== false,
    watermarkText:
      typeof input.watermarkText === "string" && input.watermarkText.trim()
        ? input.watermarkText.trim().slice(0, 40)
        : "Quote-Me",
  };
}

export function getAspectDimensions(aspectRatio) {
  return ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS["1:1"];
}
