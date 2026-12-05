import React from "react";
import { C, MONO, SPARKLE, glyph, ip, settle } from "./theme";

/**
 * Text that arrives as cipher glyphs and decodes left to right, then
 * optionally scrambles back into code. Fixed cells, so swapping glyphs never
 * shifts the line (same trick as the site's intro veil).
 */
export const CipherText: React.FC<{
  text: string;
  f: number;
  start: number;
  step?: number;
  encodeAt?: number;
  encodeStep?: number;
  cell?: string;
  seed?: string;
  codedColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  f,
  start,
  step = 3,
  encodeAt = Infinity,
  encodeStep = 1.5,
  cell,
  seed = text,
  codedColor = C.glow,
  style,
}) => (
  <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre", ...style }}>
    {[...text].map((ch, i) => {
      const t0 = start + i * step;
      const appear = ip(f, [t0 - 6, t0 - 2], [0, 1]);
      const out = f - (encodeAt + i * encodeStep);
      const coded = ch !== " " && (f < t0 || out > 0);
      const fade = out > 0 ? ip(out, [4, 14], [1, 0]) : 1;
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            width: cell,
            textAlign: "center",
            opacity: appear * fade,
            color: coded ? codedColor : undefined,
            textShadow: coded ? `0 0 14px ${codedColor}` : undefined,
          }}
        >
          {coded ? glyph(`${seed}${i}`, f) : ch}
        </span>
      );
    })}
  </div>
);

/** Typewriter: reveals `text` from `start` at `cps` characters per frame. */
export const TypeText: React.FC<{
  text: string;
  f: number;
  start: number;
  cps?: number;
  cursor?: boolean;
  style?: React.CSSProperties;
}> = ({ text, f, start, cps = 1, cursor = false, style }) => {
  const n = Math.max(0, Math.floor((f - start) * cps));
  const shown = text.slice(0, n);
  const typing = n < text.length;
  const blink = Math.floor(f / 8) % 2 === 0;
  return (
    <span style={{ whiteSpace: "pre", ...style }}>
      {shown}
      {cursor && (typing || blink) ? <span style={{ opacity: 0.85 }}>▌</span> : null}
    </span>
  );
};

/** Two carrier waves of different wavelength travelling under a label. */
export const CarrierWave: React.FC<{
  f: number;
  width: number;
  height: number;
  amp?: number;
  color?: string;
  color2?: string;
  speed?: number;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  f,
  width,
  height,
  amp = 1,
  color = C.glow,
  color2 = C.cyan,
  speed = 1,
  strokeWidth = 2,
  style,
}) => {
  const wave = (lambda: number, phase: number, a: number) => {
    let d = "";
    for (let x = 0; x <= width; x += 4) {
      const env = Math.sin((Math.PI * x) / width) ** 1.5;
      const y = height / 2 + Math.sin((x / lambda) * Math.PI * 2 - phase) * a * env;
      d += `${x === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(2)}`;
    }
    return d;
  };
  const a = (height / 2 - strokeWidth) * amp;
  return (
    <svg width={width} height={height} style={{ overflow: "visible", ...style }}>
      <path d={wave(width / 5.3, f * 0.16 * speed, a * 0.8)} stroke={color} strokeWidth={strokeWidth} fill="none" opacity={0.9} />
      <path d={wave(width / 9.1, -f * 0.23 * speed, a * 0.55)} stroke={color2} strokeWidth={strokeWidth * 0.75} fill="none" opacity={0.65} />
    </svg>
  );
};

export const Sparkle: React.FC<{
  size: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ size, color = "#fff", style }) => (
  <svg width={size} height={size} viewBox="-10 -10 20 20" style={{ overflow: "visible", ...style }}>
    <path d={SPARKLE} fill={color} />
  </svg>
);

/** Small uppercase mono label used for HUD captions and commit lines. */
export const Mono: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  track?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 22, color = C.muted, track = 0.12, style }) => (
  <div
    style={{
      fontFamily: MONO,
      fontSize: size,
      letterSpacing: `${track}em`,
      color,
      whiteSpace: "pre",
      ...style,
    }}
  >
    {children}
  </div>
);

// Partial orbits around the iris: radius, drawn length (% of the circle),
// starting angle, frames per turn and direction (IntroVeil.jsx).
const ARCS = [
  { r: 58, len: 64, turn: 20, spin: 480, dir: 1 },
  { r: 70, len: 30, turn: 160, spin: 330, dir: -1 },
  { r: 84, len: 78, turn: 250, spin: 660, dir: 1 },
];
const BLADES = [0, 60, 120, 180, 240, 300];
const DISC = 46;

// The iris without a clipPath (an id can resolve to the wrong copy when the
// Studio mounts the tree twice). Six half-planes whose edges sit `a` from the
// centre leave a hexagon; the pale part is the disc minus that hexagon.
const pt = (r: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  return `${(r * Math.cos(t)).toFixed(2)},${(r * Math.sin(t)).toFixed(2)}`;
};
const irisPath = (a: number) => {
  const disc = `M${DISC},0A${DISC},${DISC} 0 1,1 ${-DISC},0A${DISC},${DISC} 0 1,1 ${DISC},0Z`;
  if (a <= 0.01) return disc;
  if (a >= DISC) return "";
  const corner = a / Math.cos(Math.PI / 6);
  if (corner < DISC) return disc + "M" + BLADES.map((t) => pt(corner, t + 30)).join("L") + "Z";
  // Corners past the rim: six circular segments, one beyond each edge
  const h = (Math.acos(a / DISC) * 180) / Math.PI;
  return BLADES.map((t) => `M${pt(DISC, t - h)}A${DISC},${DISC} 0 0,1 ${pt(DISC, t + h)}Z`).join("");
};

/**
 * The site's opening instrument: tick ring, focus brackets, three partial
 * orbits and (optionally) the six-blade iris. Drawn in a -100..100 box.
 * `draw` 0..1 builds it, `iris` is the blade offset (0 closed, ~60 open).
 */
export const Instrument: React.FC<{
  f: number;
  size: number;
  draw: number;
  ink?: string;
  disc?: number;
  iris?: number;
  spark?: number;
  ticks?: number;
  brackets?: number;
  style?: React.CSSProperties;
}> = ({
  f,
  size,
  draw,
  ink = C.ink,
  disc = 0,
  iris = 0,
  spark = 0,
  ticks,
  brackets,
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="-100 -100 200 200"
    style={{ overflow: "visible", fill: "none", stroke: ink, strokeWidth: 0.6, strokeLinecap: "round", ...style }}
  >
    <circle
      r={94}
      pathLength={100}
      strokeWidth={3.5}
      strokeLinecap="butt"
      strokeDasharray="0.22 2.5578"
      opacity={ticks ?? ip(draw, [0.1, 0.6], [0, 1])}
    />
    <path
      d="M-98,-84V-98H-84 M84,-98H98V-84 M98,84V98H84 M-84,98H-98V84"
      opacity={brackets ?? ip(draw, [0.2, 0.7], [0, 1])}
    />
    {ARCS.map(({ r, len, turn, spin, dir }, i) => {
      const p = ip(draw, [0.05 + i * 0.08, 0.75 + i * 0.08], [0, 1], settle);
      return (
        <g key={r} transform={`rotate(${turn + (dir * 360 * f) / spin})`}>
          <circle r={r} pathLength={100} strokeDasharray={`${len * p} 100`} opacity={p > 0 ? 1 : 0} />
          <circle cx={r} r={1.6 + i * 0.5} fill={ink} stroke="none" opacity={ip(draw, [0.5 + i * 0.08, 0.8 + i * 0.08], [0, 1])} />
        </g>
      );
    })}
    {spark > 0 ? (
      <path d={SPARKLE} fill={ink} stroke="none" transform={`scale(${spark})`} />
    ) : null}
    {disc > 0 ? (
      <g transform={`scale(${disc})`} opacity={Math.min(1, disc * 1.5)}>
        <path d={irisPath(iris)} fill={ink} fillRule="evenodd" stroke="none" />
        {/* Seams: each blade's edge, from its hexagon corner out to the rim */}
        {iris < DISC
          ? BLADES.map((t) => {
              const yc = Math.sqrt(DISC * DISC - iris * iris);
              return (
                <line
                  key={t}
                  x1={iris}
                  y1={Math.max(-iris * 0.57735, -yc)}
                  x2={iris}
                  y2={yc}
                  stroke={C.bg}
                  strokeWidth={0.7}
                  transform={`rotate(${t})`}
                />
              );
            })
          : null}
        <circle r={46} strokeWidth={0.8} />
        <circle r={50} pathLength={100} stroke={C.primary} strokeDasharray="22 100" transform="rotate(-70)" />
      </g>
    ) : null}
  </svg>
);
