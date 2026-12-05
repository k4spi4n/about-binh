import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HITS } from "../audio-data";
import { COMMITS } from "../commits";
import { ascCommit } from "../scenes/Ascension";
import { constCommit } from "../scenes/Constellations";
import { iterCommit } from "../scenes/Iteration";
import { BARS_H, C, glide, ip, MONO } from "../theme";

const [IGNITE, ITER, DROP, CONST, ASTRA, END] = HITS;

// How hard each section hit flashes
const FLASH = [0.55, 0.45, 0.95, 0.5, 1, 0.85];

// The 2.39:1 frame opens at "ad astra" and closes again for the last words
export const barsAt = (f: number) =>
  BARS_H *
  (1 - ip(f, [ASTRA, ASTRA + 40], [0, 1], glide) + ip(f, [END + 20, END + 70], [0, 1], glide));

/** Vignette, film grain, hit flashes and the letterbox. */
export const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const flash = HITS.reduce((m, h, i) => {
    const d = f - h;
    return d < 0 || d > 40 ? m : Math.max(m, FLASH[i] * Math.exp(-d / 5));
  }, 0);
  // Light builds into the drop and into "ad astra"
  const swell = Math.max(ip(f, [DROP - 40, DROP], [0, 0.35]) * (f < DROP ? 1 : 0), ip(f, [ASTRA - 50, ASTRA], [0, 0.4]) * (f < ASTRA ? 1 : 0));
  const bars = barsAt(f);
  // Anamorphic streak across the frame on the big hits
  const flare = [DROP, CONST, ASTRA, END].reduce((m, h) => {
    const d = f - h;
    return d < -2 || d > 60 ? m : Math.max(m, d < 0 ? (d + 2) / 2 : Math.exp(-d / 14));
  }, 0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 78% 72% at 50% 50%, transparent 50%, rgba(0,0,0,0.7) 100%)",
        }}
      />
      {flare > 0.01 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 540 - 40, height: 80, opacity: flare * 0.55, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(126,231,245,0.55), rgba(127,108,224,0.18) 45%, transparent 75%)", mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 539, height: 2, opacity: flare, background: "linear-gradient(90deg, transparent, rgba(127,108,224,0.6) 20%, rgba(200,245,255,1) 50%, rgba(127,108,224,0.6) 80%, transparent)", mixBlendMode: "screen" }} />
        </>
      ) : null}
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.075, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "white", opacity: flash, mixBlendMode: "screen" }} />
      {swell > 0 ? (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #fff, rgba(196,181,253,0.85) 30%, rgba(127,108,224,0.35) 65%, rgba(127,108,224,0.1))", opacity: swell * 1.4, mixBlendMode: "screen" }} />
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#000" }} />
    </AbsoluteFill>
  );
};

const ACTS: [number, string][] = [
  [IGNITE, "I  ·  GENESIS"],
  [ITER, "II  ·  ITERATION"],
  [DROP, "III  ·  ASCENSION"],
  [CONST, "IV  ·  PER ASPERA"],
  [ASTRA, "V  ·  AD ASTRA"],
];

/**
 * The chronicle ledger in the letterbox: which commit of the real history
 * the story has reached, and when it was made.
 */
export const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const bars = barsAt(f);
  if (bars < 40 || f < IGNITE) return null;
  // Acts II to IV jump through history, so they report the commit on screen
  const idx = f >= ITER && f < DROP ? iterCommit(f - ITER) : f >= DROP && f < CONST ? ascCommit(f - DROP) : f >= CONST && f < ASTRA ? constCommit(f - CONST) : Math.round(
    interpolate(f, [IGNITE, ITER, DROP, CONST, ASTRA, END], [0, 15, 65, 80, 104, 107], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const [hash, date] = COMMITS[idx];
  const act = [...ACTS].reverse().find(([at]) => f >= at)?.[1] ?? "";
  const o = ip(bars, [40, BARS_H], [0, 1]) * ip(f, [IGNITE, IGNITE + 30], [0, 1]) * ip(f, [END + 96, END + 114], [1, 0]);
  const row: React.CSSProperties = {
    position: "absolute",
    left: 120,
    right: 120,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: MONO,
    fontSize: 17,
    letterSpacing: "0.22em",
    color: C.muted,
    opacity: o * 0.7,
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...row, top: bars / 2 - 10 }}>
        <span>{act}</span>
        <span>CHRONICLE</span>
      </div>
      <div style={{ ...row, bottom: bars / 2 - 10 }}>
        <span>k4spi4n / portfolio</span>
        <span>
          <span style={{ color: C.glow }}>#{String(idx + 1).padStart(3, "0")}</span>
          {"  /  108    "}
          {date}
          {"    "}
          <span style={{ opacity: 0.6 }}>{hash}</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};
