import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { Easing, interpolate, random } from "remotion";

export const SERIF = loadCinzel("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
}).fontFamily;
export const SANS = loadInter("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin", "vietnamese"],
}).fontFamily;
export const MONO = loadMono("normal", {
  weights: ["400", "500"],
  subsets: ["latin", "vietnamese"],
}).fontFamily;

// The portfolio's own palette (src/index.css, motion.css)
export const C = {
  bg: "#050815", // hsl(222 47% 4%)
  ink: "#e2e8f0", // hsl(213 31% 91%)
  primary: "#7f6ce0", // hsl(250 65% 65%)
  glow: "#a78bfa", // the text-glow violet
  label: "#ddd6ff", // hsl(250 100% 92%), astral button label
  fuchsia: "#d946ef",
  cyan: "#7ee7f5", // hsl(187 90% 70%), the veil strip
  pink: "#ff8fb1", // the eclipse glint
  yellow: "#ffdd00", // the 2025 avatar ring
  orange: "#ff8c00",
  warm: "#ffb68a", // fixes in the commit river
  muted: "#8b95a7",
};

// Song structure: the strongest onset of each section (frames @30fps)
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BAR = 52.2; // 4 beats at ~138 BPM
export const BEAT = 13.05;

// Letterbox for 2.39:1 until the frame opens at "ad astra"
export const BARS_H = 138;

export const settle = Easing.bezier(0.16, 1, 0.3, 1);
export const glide = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.7, 0, 0.2, 1);

/** Clamped interpolate, the default everywhere in procedural layers. */
export const ip = (
  f: number,
  input: readonly number[],
  output: readonly number[],
  easing?: (t: number) => number,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// Stand-in characters for text that hasn't been decoded yet (src/lib/cipher.js)
const GLYPHS = "01<>/[]{}#%&*+=ΔΣΩΞ";
/** Deterministic glyph that reshuffles every other frame. */
export const glyph = (seed: string, f: number) =>
  GLYPHS[Math.floor(random(`${seed}-${Math.floor(f / 2)}`) * GLYPHS.length)];

export const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

// Four-pointed sparkle from IntroVeil.jsx, drawn around the origin
export const SPARKLE =
  "M0,-9 C0.9,-2.4 2.4,-0.9 9,0 C2.4,0.9 0.9,2.4 0,9 C-0.9,2.4 -2.4,0.9 -9,0 C-2.4,-0.9 -0.9,-2.4 0,-9Z";
