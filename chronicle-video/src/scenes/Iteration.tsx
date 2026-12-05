import React from "react";
import { AbsoluteFill, Interactive, interpolateColors, random, useCurrentFrame } from "remotion";
import { onsetAt } from "../audio-data";
import { COMMITS } from "../commits";
import { BAR, BEAT, C, MONO, SANS, SERIF, glide, ip, settle, snap } from "../theme";
import { CarrierWave, CipherText, Instrument, Mono, TypeText } from "../ui";

// Local frame 0 is the hi-hat entry (global 889). Four studies of three bars,
// one refinement per bar, then a run of small fixes that speeds up on the
// beat and folds into a closed iris for the drop (local 808).
const G0 = 889;
const STUDY = BAR * 3;
const P0 = STUDY * 4;
const CLOSE = 778;
export const LENS = { x: 960, y: 540, size: 720 }; // Ascension opens from here
const R = 300; // inspection plate
const DEL = "#ff8f9f";
const ADD = "#7ef0b0";

export const commit = (hash: string) => {
  const i = COMMITS.findIndex((c) => c[0] === hash);
  if (i < 0) throw new Error(`Unknown commit ${hash}`);
  return { i, hash, date: COMMITS[i][1], subject: COMMITS[i][2] };
};

const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: x - w / 2,
  top: y - h / 2,
  width: w,
  height: h,
});
const mask = (m: string): React.CSSProperties => ({ WebkitMaskImage: m, maskImage: m });
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="-360 -360 720 720" style={{ ...box(0, 0, 720, 720), overflow: "visible", ...style }}>
    {children}
  </svg>
);
const Tag: React.FC<{ y: number; children: React.ReactNode; color?: string; o?: number }> = ({ y, children, color = C.muted, o = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      translate: "-50% 0",
      fontFamily: MONO,
      fontSize: 15,
      letterSpacing: "0.16em",
      color,
      whiteSpace: "pre",
      opacity: o,
    }}
  >
    {children}
  </div>
);

type Spec = React.FC<{ v: number; t: number; f: number }>;
// One refinement: the commit it landed in, and the line that changed.
// `caption` sits under the lens; the first version shows its line as context.
type Ver = { hash: string; file: string; minus?: string; plus: string; caption?: string };

// ── Study 1: the star ──────────────────────────────────────────────────────

// Star colours from src/lib/starfield.js (repeats weight the draw to white)
const TINTS = [
  "170,191,255",
  "202,215,255",
  "202,215,255",
  "248,247,255",
  "248,247,255",
  "248,247,255",
  "255,244,234",
  "255,244,234",
  "255,210,161",
  "196,181,253",
];
const FIELD = Array.from({ length: 48 }, (_, i) => {
  const a = random(`field-a${i}`) * Math.PI * 2;
  const d = 80 + Math.sqrt(random(`field-d${i}`)) * 190;
  return {
    x: Math.cos(a) * d,
    y: Math.sin(a) * d * 0.88,
    small: random(`field-s${i}`) < 0.8,
    r: random(`field-r${i}`),
    tint: TINTS[Math.floor(random(`field-t${i}`) * TINTS.length)],
    ph: random(`field-p${i}`) * Math.PI * 2,
  };
});

const StarSpec: Spec = ({ v, t, f }) => {
  if (v === 0) {
    // The 2025 `star` utility, magnified: a white disc with a soft shadow
    return (
      <>
        <div
          style={{
            ...box(0, 0, 56, 56),
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 0 160px 32px rgba(255,255,255,0.4)",
            opacity: 0.72 + 0.28 * Math.sin(f * 0.2),
          }}
        />
        <Svg>
          <path d="M-28,-56V-46 M28,-56V-46 M-28,-51H28" stroke={C.cyan} strokeWidth={1} opacity={0.75 * ip(t, [10, 18], [0, 1])} />
        </Svg>
      </>
    );
  }
  if (v === 1) {
    // Weighted generation: four in five stars small and faint, the rest bright
    const split = ip(t, [10, 26], [0, 1], settle);
    return (
      <>
        {FIELD.map((s, i) => {
          const px = (s.small ? 0.5 + 1.5 * s.r : 2 + 2 * s.r) * 5;
          const o = (s.small ? 0.2 + 0.5 * s.r : 0.5 + 0.5 * s.r) * ip(t, [i * 0.5, i * 0.5 + 4], [0, 1]);
          return (
            <div
              key={i}
              style={{
                ...box(s.x, s.y, px, px),
                borderRadius: "50%",
                background: "#fff",
                boxShadow: `0 0 ${px * 1.6}px ${px * 0.3}px rgba(255,255,255,0.4)`,
                opacity: o,
              }}
            />
          );
        })}
        <div
          style={{
            position: "absolute",
            top: 344,
            left: 0,
            translate: "-50% 0",
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: MONO,
            fontSize: 15,
            letterSpacing: "0.14em",
            color: C.muted,
            whiteSpace: "pre",
            opacity: ip(t, [8, 16], [0, 1]),
          }}
        >
          <span>80%  0.5–2 px</span>
          <div style={{ width: 160 * split, height: 3, background: C.ink, opacity: 0.55 }} />
          <div style={{ width: 40 * split, height: 3, background: C.glow }} />
          <span>2–4 px  20%</span>
        </div>
      </>
    );
  }
  // The canvas starfield: tinted sprites, depth, and diffraction spikes on
  // the brightest near stars
  const g = ip(t, [0, 16], [0.3, 1], settle);
  const tint = "202,215,255";
  return (
    <>
      <Svg>
        <defs>
          <radialGradient id="st-halo">
            <stop offset="0" stopColor={`rgb(${tint})`} stopOpacity={0.6} />
            <stop offset="0.3" stopColor={`rgb(${tint})`} stopOpacity={0.14} />
            <stop offset="1" stopColor={`rgb(${tint})`} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="st-sh">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.95} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="st-sv" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.95} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        {FIELD.map((s, i) => {
          const k = 1 + t * 0.0025 * (0.4 + s.r);
          const r = (0.3 + 0.7 * s.r) * 3.4;
          const a = (0.45 + 0.55 * s.r) * (0.7 + 0.3 * Math.sin(f * 0.12 + s.ph)) * ip(t, [i * 0.3, i * 0.3 + 5], [0, 1]);
          return (
            <g key={i} opacity={a} fill={`rgb(${s.tint})`}>
              <circle cx={s.x * k} cy={s.y * k} r={r * 3.2} opacity={0.12} />
              <circle cx={s.x * k} cy={s.y * k} r={r} />
            </g>
          );
        })}
        <circle r={140 * g} fill="url(#st-halo)" />
        <rect x={-250 * g} y={-1.3} width={500 * g} height={2.6} fill="url(#st-sh)" />
        <rect x={-1.3} y={-250 * g} width={2.6} height={500 * g} fill="url(#st-sv)" />
        <circle r={22} fill="#fff" opacity={0.25} />
        <circle r={11} fill="#fff" />
      </Svg>
      <div style={{ position: "absolute", top: 346, left: 0, translate: "-50% 0", display: "flex", gap: 12 }}>
        {TINTS.map((c, i) => (
          <div
            key={i}
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: `rgb(${c})`,
              boxShadow: `0 0 8px rgba(${c},0.6)`,
              opacity: ip(t, [12 + i, 18 + i], [0, 1]),
            }}
          />
        ))}
      </div>
    </>
  );
};

// ── Study 2: the halo ──────────────────────────────────────────────────────

const Moon: React.FC<{ r: number }> = ({ r }) => (
  <div
    style={{
      ...box(0, 0, 2 * r, 2 * r),
      borderRadius: "50%",
      overflow: "hidden",
      background: "radial-gradient(circle at 40% 32%, #18213d, #060917 72%)",
    }}
  >
    <div style={{ position: "absolute", left: r * 0.64, top: r * 0.42, width: r * 0.72, height: r * 0.84, borderRadius: "50%", background: "#0e1530" }} />
    <div style={{ position: "absolute", left: r * 0.22, top: r * 1.28, width: r * 1.56, height: r * 1.2, borderRadius: "50% 50% 0 0", background: "#0e1530" }} />
  </div>
);

// The eclipse rim, glow, haze and glint from src/index.css (eb7c620)
const AURORA =
  "conic-gradient(from 180deg, hsl(270 80% 60% / 0.2), hsl(275 85% 66% / 0.6) 50deg, hsl(290 100% 90%) 110deg, hsl(280 90% 74% / 0.8) 160deg, hsl(270 80% 60% / 0.25) 220deg, hsl(270 80% 60% / 0.12) 285deg, hsl(335 90% 70% / 0.6) 315deg, hsl(270 80% 60% / 0.2))";
const BLOOM =
  "radial-gradient(38% 26% at 32% 74%, hsl(285 85% 45% / 0.45), transparent 70%), radial-gradient(30% 24% at 74% 68%, hsl(305 80% 50% / 0.32), transparent 70%), radial-gradient(40% 32% at 30% 34%, hsl(265 80% 50% / 0.28), transparent 70%)";
const GLINT =
  "radial-gradient(closest-side, #fff, hsl(345 100% 78% / 0.85) 14%, hsl(335 95% 60% / 0.25) 42%, transparent), linear-gradient(90deg, transparent, hsl(345 100% 82% / 0.8), transparent) center / 100% 2px no-repeat, linear-gradient(transparent, hsl(345 100% 85% / 0.55), transparent) center / 1.5px 46% no-repeat";
// Rim a little thicker than the site's 3.5px so it survives video compression
const RIM = "radial-gradient(closest-side, transparent calc(100% - 5.5px), #000 calc(100% - 4.5px), #000 calc(100% - 1px), transparent 100%)";
const RIM_GLOW = "radial-gradient(closest-side, transparent calc(100% - 20px), #000 calc(100% - 16px), transparent 100%)";

const HaloSpec: Spec = ({ v, t, f }) => {
  if (v === 0) {
    const a = 45 + f * 0.6; // rotate-ring, 20s a turn
    return (
      <>
        <Moon r={120} />
        <div
          style={{
            ...box(0, 0, 264, 264),
            borderRadius: "50%",
            border: `4px solid ${C.yellow}`,
            boxShadow: `0 0 40px ${C.yellow}, 0 0 60px ${C.orange}, inset 0 0 20px ${C.orange}`,
            transform: `perspective(1000px) rotateX(${a}deg) rotateY(${a}deg)`,
          }}
        />
      </>
    );
  }
  if (v === 1) {
    // Rotating aurora ring with its blurred halo and a slow dashed HUD ring
    const spin = `conic-gradient(from ${f * 2}deg, ${C.primary}, ${C.fuchsia}, ${C.cyan}, ${C.primary})`;
    return (
      <>
        <div style={{ ...box(0, 0, 262, 262), borderRadius: "50%", background: spin, filter: "blur(10px)", opacity: 0.6, ...mask(RIM_GLOW) }} />
        <Moon r={120} />
        <div style={{ ...box(0, 0, 252, 252), borderRadius: "50%", background: spin, ...mask(RIM) }} />
        <Svg>
          <circle r={164} fill="none" stroke={C.glow} strokeWidth={1.2} strokeDasharray="2 9" opacity={0.55 * ip(t, [6, 18], [0, 1])} transform={`rotate(${-f * 0.3})`} />
        </Svg>
      </>
    );
  }
  return <Eclipse t={t} f={f} />;
};

/**
 * The eclipse halo (eb7c620): still, a crescent burning on the upper left,
 * haze that breathes, and a flare low on the right where the light breaks.
 * Centered on the parent's origin. `face` replaces the moon (the avatar).
 */
export const Eclipse: React.FC<{ t: number; f: number; face?: React.ReactNode }> = ({ t, f, face }) => {
  const B = 256;
  return (
    <>
      <div style={{ ...box(0, 0, B * 2.1, B * 2.1), background: BLOOM, opacity: (0.85 + 0.15 * Math.sin(f * 0.026)) * ip(t, [0, 20], [0, 1]) }} />
      <div style={{ ...box(0, 0, B * 0.94, B * 0.94), borderRadius: "50%", background: AURORA, filter: "blur(8px) brightness(1.5)", ...mask(RIM_GLOW) }} />
      {face ?? <Moon r={118} />}
      <div style={{ ...box(0, 0, B * 0.94, B * 0.94), borderRadius: "50%", background: AURORA, ...mask(RIM) }} />
      <div
        style={{
          ...box(B * 0.332, B * 0.332, 64, 64),
          background: GLINT,
          mixBlendMode: "screen",
          opacity: ip(t, [10, 18], [0, 1]) * (0.75 + 0.25 * Math.sin(f * 0.052)),
        }}
      />
    </>
  );
};

// ── Study 3: the button ────────────────────────────────────────────────────

const GRADIENT = `linear-gradient(90deg, ${C.primary}, ${C.fuchsia})`;
// Before cfa98da every call to action had its own size and border
const PILLS = [
  { label: "GitHub", fs: 22, py: 10, px: 24, x: -26, fill: false },
  { label: "CV", fs: 26, py: 12, px: 34, x: 30, fill: false },
  { label: "Những dự án của mình", fs: 30, py: 16, px: 48, x: -10, fill: true },
];

const ButtonSpec: Spec = ({ v, t, f }) => {
  if (v === 0) {
    return (
      <div
        style={{
          position: "absolute",
          translate: "-50% -50%",
          padding: "16px 48px",
          borderRadius: 9999,
          background: GRADIENT,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 30,
          color: "#fff",
          whiteSpace: "nowrap",
        }}
      >
        Những dự án của mình
      </div>
    );
  }
  if (v === 1) {
    const p = ip(t, [12, 24], [0, 1], snap);
    const guide = ip(t, [10, 18, 44], [0, 0.85, 0.45]);
    return (
      <>
        <Svg>
          <line y1={-180} y2={180} stroke={C.cyan} strokeDasharray="4 6" opacity={guide} />
          {[-1, 0, 1].map((i) => (
            <g key={i} stroke={C.cyan} strokeDasharray="2 6" opacity={guide * 0.6 * p}>
              <line x1={-250} x2={250} y1={i * 104 - 31} y2={i * 104 - 31} />
              <line x1={-250} x2={250} y1={i * 104 + 31} y2={i * 104 + 31} />
            </g>
          ))}
        </Svg>
        {PILLS.map((b, i) => (
          <div
            key={b.label}
            style={{
              position: "absolute",
              left: b.x * (1 - p),
              top: (i - 1) * 104,
              translate: "-50% -50%",
              padding: `${b.py + (13 - b.py) * p}px ${b.px + (40 - b.px) * p}px`,
              borderRadius: 9999,
              border: "2px solid transparent",
              backgroundImage: `linear-gradient(${C.bg}, ${C.bg}), ${GRADIENT}`,
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: b.fs + (26 - b.fs) * p,
              whiteSpace: "nowrap",
            }}
          >
            {b.fill ? <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: GRADIENT, opacity: 1 - p }} /> : null}
            <span style={{ position: "relative", color: b.fill ? interpolateColors(p, [0, 1], ["#ffffff", C.primary]) : C.primary }}>{b.label}</span>
          </div>
        ))}
      </>
    );
  }
  // The AstralButton (f2f24e9): dark glass, rim light, and two carrier waves
  // under the label that come up when the signal locks
  const lock = ip(t, [10, 26], [0, 1], settle);
  return <Astral label="View featured projects" f={f} lock={lock} style={{ position: "absolute", translate: "-50% -50%" }} />;
};

/** The AstralButton (f2f24e9). `lock` 0..1 brings up the glow and the waves. */
export const Astral: React.FC<{ label: string; f: number; lock: number; style?: React.CSSProperties }> = ({ label, f, lock, style }) => (
  <div
    style={{
      position: "relative",
      padding: "26px 60px",
      borderRadius: 9999,
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: 32,
      letterSpacing: "0.04em",
      color: C.label,
      whiteSpace: "nowrap",
      textShadow: `0 0 ${14 * lock}px rgba(167,139,250,${0.8 * lock})`,
      scale: String(1 + 0.03 * lock),
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: -4 - 6 * lock,
        borderRadius: "inherit",
        background: "linear-gradient(90deg, rgba(127,108,224,0.8), rgba(61,223,245,0.7), rgba(217,72,239,0.7))",
        filter: "blur(14px)",
        opacity: lock,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(rgba(9,11,27,0.9), rgba(9,11,27,0.9)), linear-gradient(90deg, rgba(127,108,224,0.75), rgba(85,227,246,0.3) 50%, rgba(127,108,224,0.75))",
        backgroundOrigin: "padding-box, border-box",
        backgroundClip: "padding-box, border-box",
        backgroundSize: "100% 100%, 200% 100%",
        backgroundPosition: `0 0, ${(f * 1.5) % 200}% 0`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 1,
        right: 1,
        top: "58%",
        bottom: "6%",
        overflow: "hidden",
        opacity: lock,
        scale: `1 ${lock}`,
        ...mask("linear-gradient(90deg, transparent, #000 12% 88%, transparent)"),
      }}
    >
      <CarrierWave f={f} width={560} height={30} color="#c4b5fd" color2="#67e8f9" strokeWidth={1.6} />
    </div>
    <span style={{ position: "relative" }}>{label}</span>
  </div>
);

// ── Study 4: the skills chart ──────────────────────────────────────────────

// The 2025 bars (5f53084) and today's category averages (src/data/skills.js)
const BARS = [
  ["HTML/CSS", 90],
  ["JavaScript", 90],
  ["React", 90],
  ["TypeScript", 85],
  ["Django", 80],
] as const;
const AXES = ["LANGUAGES", "FRONTEND", "BACKEND", "AI", "TOOLS & PLATFORMS"];
const VALUES = [3.75, 4.0, 3.17, 3.8, 3.75];
const RR = 190;
const pt = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
const pentagon = (r: number) => [0, 1, 2, 3, 4].map((i) => pt(i, r).join(",")).join(" ");
const axisLabel: React.CSSProperties = {
  position: "absolute",
  fontFamily: MONO,
  fontSize: 15,
  letterSpacing: "0.16em",
  color: C.muted,
  whiteSpace: "pre",
};

const RadarSpec: Spec = ({ v, t, f }) => {
  if (v === 0) {
    return (
      <div style={{ position: "absolute", translate: "-50% -50%", width: 470 }}>
        {BARS.map(([name, lv], i) => {
          const p = ip(t, [6 + i * 3, 26 + i * 3], [0, 1], settle);
          return (
            <div key={name} style={{ marginBottom: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 20, color: C.ink, marginBottom: 8 }}>
                <span>{name}</span>
                <span style={{ color: C.muted }}>{Math.round(lv * p)}%</span>
              </div>
              <div style={{ height: 8, borderRadius: 9999, background: "rgba(226,232,240,0.1)" }}>
                <div style={{ width: `${lv * p}%`, height: "100%", borderRadius: 9999, background: C.primary }} />
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  const grow = (i: number) => (v === 1 ? ip(t, [4 + i * 2, 22 + i * 2], [0, 1], settle) : 1);
  const poly = VALUES.map((val, i) => pt(i, (val / 5) * RR * grow(i)).join(",")).join(" ");
  return (
    <>
      <Svg>
        <defs>
          <radialGradient id="radar-dish">
            <stop offset="0" stopColor={C.primary} stopOpacity={0.16} />
            <stop offset="1" stopColor={C.primary} stopOpacity={0} />
          </radialGradient>
        </defs>
        {v === 2 ? <circle r={RR} fill="url(#radar-dish)" /> : null}
        {[1, 2, 3, 4, 5].map((l) => (
          <polygon key={l} points={pentagon((RR * l) / 5)} fill="none" stroke={C.ink} strokeOpacity={0.12} />
        ))}
        {AXES.map((_, i) => {
          const [x, y] = pt(i, RR);
          return <line key={i} x2={x} y2={y} stroke={C.ink} strokeOpacity={0.12} />;
        })}
        <polygon
          points={poly}
          fill="rgba(127,108,224,0.25)"
          stroke={C.glow}
          strokeWidth={2}
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 8px ${C.primary})` }}
        />
        {VALUES.map((val, i) => {
          const [x, y] = pt(i, (val / 5) * RR * grow(i));
          const ph = (f * 0.03 + i * 0.2) % 1;
          return (
            <g key={i}>
              {v === 2 ? <circle cx={x} cy={y} r={6 + ph * 12} fill="none" stroke={C.glow} opacity={1 - ph} /> : null}
              <circle cx={x} cy={y} r={4.5} fill={C.label} />
            </g>
          );
        })}
      </Svg>
      {v === 2 ? (
        <div
          style={{
            ...box(0, 0, RR * 2, RR * 2),
            borderRadius: "50%",
            background: `conic-gradient(from ${f * 2}deg, transparent 0deg, transparent 290deg, rgba(167,139,250,0.32) 360deg)`,
          }}
        />
      ) : null}
      {AXES.map((name, i) => {
        const [x, y] = pt(i, RR + 30);
        const tx = x > 5 ? "0" : x < -5 ? "-100%" : "-50%";
        const ty = y < -100 ? "-100%" : y > 100 ? "0" : "-50%";
        if (i === 4 && v === 2) {
          // 40fccd8: the Tools axis becomes Security
          return (
            <div key={name} style={{ position: "absolute", left: x, top: y }}>
              <div style={{ ...axisLabel, right: 0, translate: "0 -50%" }}>
                <CipherText text={name} f={t} start={-99} encodeAt={6} encodeStep={0.5} cell="0.78em" codedColor={C.warm} />
              </div>
              <div style={{ ...axisLabel, right: 0, translate: "0 -50%", color: C.label }}>
                <CipherText text="SECURITY" f={t} start={18} step={2} cell="0.78em" />
              </div>
            </div>
          );
        }
        return (
          <div key={name} style={{ ...axisLabel, left: x, top: y, translate: `${tx} ${ty}`, opacity: v === 1 ? ip(t, [8 + i * 2, 14 + i * 2], [0, 1]) : 1 }}>
            {name}
          </div>
        );
      })}
    </>
  );
};

const STUDIES: { name: string; Spec: Spec; vers: Ver[] }[] = [
  {
    name: "STAR",
    Spec: StarSpec,
    vers: [
      { hash: "5f53084", file: "src/index.css", plus: "box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.4);", caption: "1 – 4 px   ·   shown ×16" },
      { hash: "3ddacae", file: "StarBackground.jsx", minus: "size: Math.random() * 3 + 1,", plus: "const isSmall = Math.random() < 0.8;" },
      { hash: "eb7c620", file: "src/lib/starfield.js", plus: "ctx.arc(x, y, 0.3 + 0.7 * m, 0, TAU);" },
    ],
  },
  {
    name: "HALO",
    Spec: HaloSpec,
    vers: [
      { hash: "5f53084", file: "src/index.css", plus: "border: 4px solid #ffdd00;", caption: "rotate-ring 20s linear infinite" },
      { hash: "00785da", file: "HeroSection.jsx", minus: "border: 4px solid #ffdd00;", plus: '<span className="avatar-aurora" aria-hidden="true" />', caption: "avatar-aurora  +  avatar-aurora-glow" },
      { hash: "eb7c620", file: "src/index.css", plus: "hsl(335 90% 70% / 0.6) 315deg,", caption: "rim 290°   ·   glint 135°" },
    ],
  },
  {
    name: "BUTTON",
    Spec: ButtonSpec,
    vers: [
      { hash: "5f53084", file: "src/index.css", plus: "bg-gradient-to-r from-primary to-fuchsia-500", caption: "cosmic-button" },
      { hash: "cfa98da", file: "AboutSection.jsx", minus: 'className="px-6 py-2 rounded-full border border-primary …', plus: 'className="animated-gradient-border px-6 py-2 rounded-full …', caption: "animated-gradient-border" },
      { hash: "f2f24e9", file: "AstralButton.jsx", plus: '<span className="astral-wave" aria-hidden="true" />', caption: "carrier waves   ·   rim light   ·   glow" },
    ],
  },
  {
    name: "RADAR",
    Spec: RadarSpec,
    vers: [
      { hash: "5f53084", file: "SkillsSection.jsx", plus: '{ name: "React", level: 90, category: "Frontend" },' },
      { hash: "1a1047b", file: "SkillRadar.jsx", plus: "const angleStep = (Math.PI * 2) / 5;", caption: "five axes   ·   category averages" },
      { hash: "40fccd8", file: "SkillRadar.jsx", minus: '"Công cụ",', plus: '"Bảo mật",', caption: "radar-sweep 6s linear infinite" },
    ],
  },
];

// ── Study 5: precision, one small fix per beat ─────────────────────────────

type Fix = {
  hash: string;
  kind: "graph" | "align" | "ease" | "roll" | "rail" | "lint" | "swap" | "beam";
  label?: string;
  pre?: string;
  from?: string;
  to?: string;
  post?: string;
};
const FIXES: Fix[] = [
  { hash: "929b9b3", kind: "graph", label: "frame time" },
  { hash: "2f06334", kind: "align" },
  { hash: "c2cb195", kind: "graph", label: "memory" },
  { hash: "46b6cba", kind: "ease" },
  { hash: "c373f6f", kind: "roll", pre: "IELTS  ", from: "8.0", to: "7.5" },
  { hash: "d5fdd13", kind: "rail" },
  { hash: "165363e", kind: "lint" },
  { hash: "28d2bc9", kind: "swap", from: "ngành", to: "khối", post: " chuyên Ngữ" },
  { hash: "20dddbb", kind: "swap", pre: "CMC  ", from: "2027", to: "2027 (expected)" },
  { hash: "0d1795a", kind: "swap", from: "MIT", to: "MPL-2.0" },
  { hash: "4e915aa", kind: "beam" },
];
// Beats after P0: two-beat gaps, then every beat, then every half beat
const FIX_AT = [0, 2, 4, 6, 7, 8, 9, 9.5, 10, 10.5, 11].map((b) => P0 + b * BEAT);
const fixAt = (f: number) => {
  let k = 0;
  while (k + 1 < FIX_AT.length && f >= FIX_AT[k + 1]) k++;
  return k;
};
const fixDur = (k: number) => (FIX_AT[k + 1] ?? CLOSE) - FIX_AT[k];

const squiggle = (x: number, y: number, w: number) => {
  let d = `M${x},${y}`;
  for (let i = 0; i < w; i += 6) d += ` q3,${(i / 6) % 2 === 0 ? -4 : 4} 6,0`;
  return d;
};
const bez = (u: number, a: number, b: number, c: number, d: number) =>
  (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;

const FixArt: React.FC<{ fix: Fix; t: number; dur: number; f: number }> = ({ fix, t, dur, f }) => {
  const p = ip(t, [dur * 0.25, dur * 0.7], [0, 1], snap);
  const glow = (c: string) => ({ filter: `drop-shadow(0 0 8px ${c})` });
  switch (fix.kind) {
    case "graph": {
      const col = interpolateColors(p, [0, 1], [C.warm, C.cyan]);
      const pts = Array.from({ length: 49 }, (_, i) => {
        const n = random(`${fix.hash}-${i}`);
        const y = -(n - 0.35) * (n > 0.86 ? 70 : 22) * (1 - p) + Math.sin(i * 0.8 + f * 0.4) * 2 * p;
        return `${-200 + (i * 400) / 48},${y.toFixed(1)}`;
      }).join(" ");
      return (
        <>
          <Svg>
            <line x1={-200} x2={200} stroke={C.ink} strokeOpacity={0.15} strokeDasharray="3 6" />
            <polyline points={pts} fill="none" stroke={col} strokeWidth={2} strokeLinejoin="round" style={glow(col)} />
          </Svg>
          <Tag y={70}>{fix.label}</Tag>
        </>
      );
    }
    case "align": {
      const off = [-16, 11, -6];
      return (
        <Svg>
          <line x1={-130} x2={-130} y1={-90} y2={90} stroke={C.cyan} strokeDasharray="4 5" opacity={ip(t, [dur * 0.15, dur * 0.4], [0, 0.9])} />
          {[260, 190, 230].map((w, i) => (
            <rect key={i} x={-130 + off[i] * (1 - p)} y={-47 + i * 40} width={w} height={14} rx={7} fill={C.ink} fillOpacity={0.3} />
          ))}
        </Svg>
      );
    }
    case "rail": {
      const y = 18 * (1 - p);
      return (
        <Svg>
          <line y1={-120} y2={120} stroke={C.ink} strokeOpacity={0.25} />
          {[-80, 0, 80].map((ty) => (
            <line key={ty} x1={-12} x2={12} y1={ty} y2={ty} stroke={C.ink} strokeOpacity={0.6} strokeWidth={1.5} />
          ))}
          <line x1={-140} x2={140} stroke={C.cyan} strokeDasharray="4 5" opacity={p * 0.8} />
          <circle cy={y} r={7} fill={C.glow} style={glow(C.glow)} />
          <circle cy={y} r={14} fill="none" stroke={C.glow} strokeOpacity={0.5} />
        </Svg>
      );
    }
    case "beam": {
      const col = interpolateColors(p, [0, 1], [C.warm, C.cyan]);
      return (
        <Svg>
          <circle cx={-170} cy={20} r={16} fill="#fff" style={glow("#ffd27a")} />
          <circle cx={160} cy={-30} r={18} fill="none" stroke={C.cyan} strokeDasharray="3 4" opacity={0.6} />
          <circle cx={160} cy={-30} r={9} fill={C.glow} />
          <line x1={-170} y1={20} x2={160} y2={-30 + 32 * (1 - p)} stroke={col} strokeWidth={2} style={glow(col)} />
        </Svg>
      );
    }
    case "ease": {
      // Motion audit: a generic ease-out tuned to the site's --ease-settle
      const S = 220;
      const X = (x: number) => -110 + x * S;
      const Y = (y: number) => 110 - y * S;
      const [x1, y1, x2, y2] = [0.2 * p, 0.7 * p, 0.58 - 0.38 * p, 1];
      const u = (f * 0.035) % 1;
      return (
        <>
          <Svg>
            <rect x={-110} y={-110} width={S} height={S} fill="none" stroke={C.ink} strokeOpacity={0.12} />
            <path d={`M${X(0)},${Y(0)} C${X(x1)},${Y(y1)} ${X(x2)},${Y(y2)} ${X(1)},${Y(1)}`} fill="none" stroke={C.glow} strokeWidth={2.5} style={glow(C.primary)} />
            <g stroke={C.cyan} strokeWidth={1}>
              <line x1={X(0)} y1={Y(0)} x2={X(x1)} y2={Y(y1)} />
              <line x1={X(1)} y1={Y(1)} x2={X(x2)} y2={Y(y2)} />
            </g>
            <circle cx={X(x1)} cy={Y(y1)} r={5} fill={C.cyan} />
            <circle cx={X(x2)} cy={Y(y2)} r={5} fill={C.cyan} />
            <circle cx={X(bez(u, 0, x1, x2, 1))} cy={Y(bez(u, 0, y1, y2, 1))} r={6} fill="#fff" />
          </Svg>
          <Tag y={130} color={p > 0.5 ? C.label : C.muted}>
            {p > 0.5 ? "cubic-bezier(0.2, 0.7, 0.2, 1)" : "ease-out"}
          </Tag>
        </>
      );
    }
    case "roll":
      return (
        <div
          style={{
            position: "absolute",
            translate: "-50% -50%",
            display: "flex",
            alignItems: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 72,
            color: C.ink,
            whiteSpace: "pre",
          }}
        >
          <span style={{ color: C.muted, fontWeight: 600, fontSize: 40 }}>{fix.pre}</span>
          <span style={{ display: "inline-block", height: "1.2em", overflow: "hidden" }}>
            <span style={{ display: "flex", flexDirection: "column", lineHeight: "1.2em", translate: `0 ${-p * 1.2}em` }}>
              <span style={{ color: C.muted }}>{fix.from}</span>
              <span style={{ textShadow: `0 0 18px ${C.glow}` }}>{fix.to}</span>
            </span>
          </span>
        </div>
      );
    case "swap": {
      const at = dur * 0.45;
      return (
        <div
          style={{
            position: "absolute",
            translate: "-50% -50%",
            display: "flex",
            alignItems: "center",
            fontFamily: MONO,
            fontSize: 46,
            color: C.ink,
            whiteSpace: "pre",
          }}
        >
          {fix.pre ? <span style={{ color: C.muted }}>{fix.pre}</span> : null}
          {t < at ? (
            <CipherText text={fix.from ?? ""} f={t} start={-99} encodeAt={dur * 0.12} encodeStep={0.8} codedColor={C.warm} />
          ) : (
            <CipherText text={fix.to ?? ""} f={t} start={at} step={Math.max(0.4, (dur * 0.35) / (fix.to ?? " ").length)} style={{ textShadow: `0 0 18px ${C.glow}` }} />
          )}
          {fix.post ? <span style={{ color: C.muted }}>{fix.post}</span> : null}
        </div>
      );
    }
    case "lint": {
      const tick = ip(p, [0.8, 1], [0, 1]);
      return (
        <Svg>
          {[250, 180, 290, 140].map((w, i) => {
            const y = -66 + i * 44;
            const gone = i === 1 ? ip(p, [0, 0.6], [1, 0]) : ip(p, [0.4, 1], [1, 0]);
            return (
              <g key={i}>
                <rect x={-160} y={y - 7} width={w} height={14} rx={4} fill={C.ink} fillOpacity={0.28} />
                {i === 1 || i === 2 ? <path d={squiggle(-160, y + 14, w)} stroke={DEL} strokeWidth={1.6} fill="none" opacity={gone} /> : null}
              </g>
            );
          })}
          <path
            d="M150,-10 l12,12 l22,-26"
            stroke={ADD}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={`${tick} 1`}
            opacity={tick > 0 ? 1 : 0}
          />
        </Svg>
      );
    }
  }
};

// ── Chrome around the lens ────────────────────────────────────────────────

const Header: React.FC<{ n: number; name: string; s: number; o: number }> = ({ n, name, s, o }) => (
  <Interactive.Div name="Study header" style={{ position: "absolute", left: 130, top: 250, opacity: o }}>
    <Mono size={15} track={0.42} style={{ opacity: ip(s, [0, 6], [0, 1]) }}>{`STUDY 0${n} / 05`}</Mono>
    <CipherText
      text={name}
      f={s}
      start={4}
      step={2.5}
      cell="0.95em"
      style={{ justifyContent: "flex-start", fontFamily: SERIF, fontWeight: 600, fontSize: 46, letterSpacing: "0.08em", color: C.ink, marginTop: 10 }}
    />
    <div style={{ marginTop: 18, height: 1, width: 340 * ip(s, [4, 24], [0, 1], settle), background: `linear-gradient(90deg, ${C.glow}, transparent)` }} />
  </Interactive.Div>
);

const Stack: React.FC<{ vers: Ver[]; v: number; t: number; o: number }> = ({ vers, v, t, o }) => (
  <Interactive.Div name="Version stack" style={{ position: "absolute", left: 130, top: 400, width: 390, opacity: o }}>
    {vers.slice(0, v + 1).map((ver, k) => {
      const c = commit(ver.hash);
      const active = k === v;
      return (
        <div
          key={k}
          style={{
            position: "relative",
            paddingLeft: 24,
            marginBottom: 26,
            opacity: active ? ip(t, [0, 6], [0, 1]) : 0.32,
            translate: `${active ? ip(t, [0, 12], [-16, 0], settle) : 0}px 0`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 3,
              bottom: 3,
              width: 3,
              background: active ? C.glow : C.muted,
              boxShadow: active ? `0 0 10px ${C.glow}` : undefined,
            }}
          />
          <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.14em", color: active ? C.glow : C.muted, whiteSpace: "pre" }}>
            {`v${k + 1}   ${c.hash}   ${c.date}`}
          </div>
          <div style={{ fontFamily: SANS, fontSize: 20, lineHeight: 1.3, marginTop: 6, color: active ? C.ink : C.muted }}>{c.subject}</div>
        </div>
      );
    })}
  </Interactive.Div>
);

const Line: React.FC<{ sign: string; color: string; bg?: string; o?: number; strike?: number; children: React.ReactNode }> = ({
  sign,
  color,
  bg,
  o = 1,
  strike = 0,
  children,
}) => (
  <div
    style={{
      display: "flex",
      gap: 12,
      padding: "6px 12px",
      marginBottom: 8,
      background: bg,
      color,
      opacity: o,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      textDecoration: strike > 0.5 ? "line-through" : undefined,
    }}
  >
    <span style={{ opacity: 0.7 }}>{sign}</span>
    <span>{children}</span>
  </div>
);

const Diff: React.FC<{ ver: Ver; v: number; t: number; o: number }> = ({ ver, v, t, o }) => (
  <Interactive.Div name="Diff" style={{ position: "absolute", left: 1400, top: 400, width: 410, fontFamily: MONO, fontSize: 16, lineHeight: 1.5, opacity: o }}>
    <div style={{ color: C.muted, letterSpacing: "0.08em", marginBottom: 14, opacity: ip(t, [0, 6], [0, 1]) }}>
      <span style={{ color: C.glow }}>@@ </span>
      {ver.file}
      <span style={{ color: C.glow }}> @@</span>
    </div>
    {v === 0 ? (
      <Line sign=" " color={C.ink}>
        <TypeText text={ver.plus} f={t} start={6} cps={2.2} style={{ whiteSpace: "pre-wrap" }} />
      </Line>
    ) : (
      <>
        {ver.minus ? (
          <Line sign="−" color={DEL} bg="rgba(255,90,110,0.08)" o={ip(t, [0, 4], [0, 1]) * ip(t, [10, 20], [1, 0.5])} strike={ip(t, [10, 12], [0, 1])}>
            {ver.minus}
          </Line>
        ) : null}
        <Line sign="+" color={ADD} bg="rgba(80,220,150,0.08)" o={ip(t, [4, 8], [0, 1])}>
          <TypeText text={ver.plus} f={t} start={8} cps={2.2} cursor style={{ whiteSpace: "pre-wrap" }} />
        </Line>
      </>
    )}
  </Interactive.Div>
);

/** Which commit the screen is showing, for the letterbox ledger. */
export const iterCommit = (f: number) => {
  if (f < P0) {
    const si = Math.floor(f / STUDY);
    return commit(STUDIES[si].vers[Math.min(2, Math.floor((f - si * STUDY) / BAR))].hash).i;
  }
  return commit(FIXES[fixAt(f)].hash).i;
};

export const Iteration: React.FC = () => {
  const f = useCurrentFrame();
  const beat = onsetAt(f + G0);
  const studying = f < P0;

  // Studies: which one, which version, and frames into that version
  const si = Math.min(3, Math.floor(f / STUDY));
  const s = f - si * STUDY;
  const v = Math.min(2, Math.floor(s / BAR));
  // Precision: which fix and frames into it
  const k = fixAt(f);
  const pt0 = studying ? 0 : f - FIX_AT[k];
  const t = studying ? s - v * BAR : pt0;
  const dur = studying ? BAR : fixDur(k);

  const draw = ip(f, [0, 44], [0, 1]);
  const accel = Math.max(0, f - P0);
  const arcs = f + accel * accel * 0.004; // the instrument spins up with the fixes
  const disc = ip(f, [CLOSE, CLOSE + 14], [0, 1], settle);
  const iris = ip(f, [CLOSE + 4, CLOSE + 22], [64, 0], glide);
  const fold = ip(f, [CLOSE - 4, CLOSE + 10], [1, 0]);

  const chromeO = studying ? ip(s, [0, 6], [0, 1]) * ip(s, [STUDY - 8, STUDY - 1], [1, 0]) : fold;
  const specO = studying
    ? ip(s, [si === 0 ? 8 : 2, si === 0 ? 16 : 10], [0, 1]) * ip(s, [STUDY - 10, STUDY - 1], [1, 0])
    : ip(t, [0, 2], [0, 1]) * fold;
  const scan = Math.min(12, dur * 0.8);
  const study = STUDIES[si];
  const ver = study.vers[v];
  const fix = FIXES[k];
  const fc = commit(fix.hash);

  return (
    <AbsoluteFill>
      {/* Hairline rules joining the three columns to the lens */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: draw * 0.35 * fold }}>
        <g stroke={C.ink} strokeWidth={1}>
          <line x1={530} x2={LENS.x - R - 12} y1={LENS.y} y2={LENS.y} />
          <line x1={LENS.x + R + 12} x2={1390} y1={LENS.y} y2={LENS.y} />
        </g>
        <circle cx={530} cy={LENS.y} r={2.5} fill={C.ink} />
        <circle cx={1390} cy={LENS.y} r={2.5} fill={C.ink} />
      </svg>

      <Interactive.Div name="Lens" style={{ position: "absolute", left: LENS.x, top: LENS.y }}>
        {/* Inspection plate: dims the sky inside the lens, faint grid, scan */}
        <div
          style={{
            ...box(0, 0, 2 * R, 2 * R),
            borderRadius: "50%",
            overflow: "hidden",
            opacity: draw,
            background: "radial-gradient(closest-side, rgba(5,8,21,0.78), rgba(5,8,21,0.6) 80%, rgba(5,8,21,0.25))",
            boxShadow: `inset 0 0 0 1px rgba(226,232,240,${0.08 + beat * 0.12})`,
          }}
        >
          <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} width={2 * R} height={2 * R} style={{ position: "absolute", inset: 0 }}>
            <g stroke={C.ink} strokeOpacity={0.06} fill="none">
              <line x1={-R} x2={R} />
              <line y1={-R} y2={R} />
              <circle r={100} />
              <circle r={200} />
            </g>
          </svg>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: ip(t, [0, scan], [0, 2 * R]) - 1,
              height: 2,
              background: "linear-gradient(90deg, transparent, #cfe9ff, transparent)",
              boxShadow: "0 0 18px 4px rgba(126,231,245,0.35)",
              opacity: ip(t, [0, 1, scan - 2, scan], [0, 1, 1, 0]) * fold,
            }}
          />
        </div>

        {/* Specimen */}
        <div
          style={{
            position: "absolute",
            opacity: specO,
            filter: `blur(${ip(t, [0, 8], [8, 0])}px)`,
            scale: String(ip(t, [0, 12], [0.94, 1], settle)),
          }}
        >
          {studying ? <study.Spec v={v} t={t} f={f} /> : <FixArt fix={fix} t={t} dur={dur} f={f} />}
        </div>

        <Instrument
          f={arcs}
          size={LENS.size}
          draw={draw}
          ticks={draw * (0.55 + 0.45 * beat)}
          disc={disc}
          iris={iris}
          style={{ position: "absolute", left: -LENS.size / 2, top: -LENS.size / 2 }}
        />

        {studying && ver.caption ? (
          <Tag y={352} o={specO * ip(t, [6, 14], [0, 1])}>
            {ver.caption}
          </Tag>
        ) : null}
      </Interactive.Div>

      {studying ? (
        <>
          <Header n={si + 1} name={study.name} s={s} o={chromeO} />
          <Stack vers={study.vers} v={v} t={t} o={chromeO} />
          <Diff ver={ver} v={v} t={t} o={chromeO} />
        </>
      ) : (
        <>
          <Header n={5} name="PRECISION" s={f - P0} o={fold} />
          <Interactive.Div name="Fix ledger" style={{ position: "absolute", left: 130, top: 400, opacity: fold }}>
            {FIXES.slice(0, k + 1).map((x, i) => {
              const c = commit(x.hash);
              const done = i < k || ip(t, [dur * 0.7, dur * 0.75], [0, 1]) > 0.5;
              return (
                <Mono
                  key={x.hash}
                  size={15}
                  track={0.14}
                  color={i === k ? C.ink : C.muted}
                  style={{ marginBottom: 12, opacity: i === k ? ip(t, [0, 2], [0, 1]) : ip(k - i, [1, 10], [0.7, 0.25]) }}
                >
                  <span style={{ color: i === k ? C.glow : undefined }}>{c.hash}</span>
                  {`   ${c.date}   `}
                  <span style={{ color: ADD, opacity: done ? 1 : 0 }}>✓</span>
                </Mono>
              );
            })}
          </Interactive.Div>
          <Interactive.Div name="Fix subject" style={{ position: "absolute", left: 1400, top: 400, width: 410, opacity: fold }}>
            <Mono size={15} color={C.glow} track={0.08}>{`@@ ${fc.hash} @@`}</Mono>
            <div style={{ fontFamily: MONO, fontSize: 19, lineHeight: 1.5, color: C.ink, marginTop: 14 }}>
              <TypeText text={fc.subject} f={t} start={0} cps={Math.max(3, fc.subject.length / (dur * 0.6))} style={{ whiteSpace: "pre-wrap" }} />
            </div>
          </Interactive.Div>
        </>
      )}
    </AbsoluteFill>
  );
};
