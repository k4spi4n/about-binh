import React from "react";
import { AbsoluteFill, Img, Interactive, random, staticFile, useCurrentFrame } from "remotion";
import { bassAt } from "../audio-data";
import { BAR, BEAT, C, MONO, SANS, SERIF, glide, ip, settle } from "../theme";
import { CipherText, Instrument, Sparkle } from "../ui";
import { LENS, commit } from "./Iteration";

// Local frame 0 is the drop (global 1697). The closed iris from Act II blows
// open into a warp, the solar system from the projects section arrives, and
// each planet locks on in turn (6 beats each). The last bars light every
// orbit on the beat before the camera rises out of the plane.
const G0 = 1697;
const SPOT0 = 4 * BAR;
const SPOT = 6 * BEAT;
const FINALE = SPOT0 + 7 * SPOT;

const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: x - w / 2,
  top: y - h / 2,
  width: w,
  height: h,
});

// ── Warp ─────────────────────────────────────────────────────────────────

// What the motion work was called in the commit log, in order
const PHRASES = [
  ["cosmic motion system", "f20f6bd"],
  ["intro veil", "f20f6bd"],
  ["astral buttons", "f20f6bd"],
  ["quiet navigation chrome", "c573d26"],
  ["meteor shower", "46b6cba"],
  ["scroll-drawn timeline", "46b6cba"],
  ["canvas starfield", "eb7c620"],
  ["eclipse avatar halo", "eb7c620"],
  ["language toggle", "b81f0cc"],
  ["cipher text effects", "d810075"],
  ["wavelength receiver", "f2f24e9"],
  ["tilted solar system", "a593a95"],
].map(([text, hash], j) => ({
  text: text.toUpperCase(),
  i: commit(hash).i,
  at: 6 + j * (BEAT / 2),
  a: random(`phrase-${j}`) * Math.PI * 2,
  color: [C.ink, C.glow, C.cyan][j % 3],
}));
const PHRASE_LIFE = 30;

const Warp: React.FC<{ f: number }> = ({ f }) => {
  const bass = bassAt(f + G0);
  const amp = 16 * Math.exp(-f / 18) + 5 * bass * ip(f, [0, 100], [1, 0]);
  const dx = (random(`shake-x${f}`) - 0.5) * 2 * amp;
  const dy = (random(`shake-y${f}`) - 0.5) * 2 * amp;
  const blast = ip(f, [0, 26], [1, 3.4], settle);
  return (
    <AbsoluteFill style={{ translate: `${dx}px ${dy}px` }}>
      {/* The iris that closed on the last bar blows open and flies past */}
      <div
        style={{
          position: "absolute",
          left: LENS.x - LENS.size / 2,
          top: LENS.y - LENS.size / 2,
          scale: String(blast),
          opacity: ip(f, [8, 26], [1, 0]),
        }}
      >
        <Instrument f={f + 900} size={LENS.size} draw={1} disc={ip(f, [6, 16], [1, 0])} iris={ip(f, [0, 12], [0, 140], settle)} />
      </div>
      <div
        style={{
          ...box(960, 540, 1100, 1100),
          background: "radial-gradient(closest-side, rgba(255,255,255,0.85), rgba(167,139,250,0.3) 30%, transparent 70%)",
          opacity: ip(f, [0, 30], [1, 0]),
          scale: String(ip(f, [0, 30], [0.3, 1.4], settle)),
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={960} cy={540} r={20 + f * 42} fill="none" stroke={C.ink} strokeWidth={2} opacity={Math.exp(-f / 14)} />
        <circle cx={960} cy={540} r={10 + f * 28} fill="none" stroke={C.cyan} strokeWidth={1.2} opacity={Math.exp(-f / 12) * 0.7} />
      </svg>
      {/* Feature names fly at the camera out of the vanishing point */}
      {PHRASES.map((p, j) => {
        const t = f - p.at;
        if (t < 0 || t > PHRASE_LIFE) return null;
        const z = 1 - (t / PHRASE_LIFE) * 0.9;
        const r = 110 / z;
        return (
          <div
            key={j}
            style={{
              position: "absolute",
              left: 960 + Math.cos(p.a) * r,
              top: 540 + Math.sin(p.a) * r * 0.75,
              translate: "-50% -50%",
              scale: String(0.4 / z),
              fontFamily: MONO,
              fontSize: 26,
              letterSpacing: "0.3em",
              color: p.color,
              textShadow: `0 0 12px ${p.color}`,
              whiteSpace: "pre",
              opacity: ip(t, [0, 5], [0, 1]) * ip(z, [0.1, 0.35], [0, 1]),
            }}
          >
            {p.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── The solar system (src/components/ProjectsSection.jsx) ─────────────────

const WS = 1400; // system width in px at scale 1
const K = 0.42; // the orbital plane, tipped toward the camera
// Where each planet sits in its spotlight: in front of the sun, clear of the
// card. The outer three barely move all act, so they are spread along the front.
const TARGETS = [1.0, 1.1, 1.2, 1.3, 0.95, 1.55, 2.25];
const W0 = 0.005; // Earth's angular speed (rad/frame); periods keep true ratios
// Real distances, periods and radii; hue and saturation from the site
const PLANETS = [
  { au: 0.387, days: 87.969, r: 0.383, hue: 30, sat: 0.3, ringed: false },
  { au: 0.723, days: 224.701, r: 0.949, hue: 48, sat: 0.85, ringed: false },
  { au: 1, days: 365.256, r: 1, hue: 212, sat: 1, ringed: false },
  { au: 1.524, days: 686.98, r: 0.532, hue: 10, sat: 1, ringed: false },
  { au: 5.203, days: 4332.59, r: 11.21, hue: 28, sat: 0.8, ringed: false },
  { au: 9.537, days: 10759.22, r: 9.45, hue: 44, sat: 0.85, ringed: true },
  { au: 19.19, days: 30688.5, r: 4.01, hue: 186, sat: 0.8, ringed: false },
].map((p, i) => {
  const w = (W0 * 365.256) / p.days;
  return {
    ...p,
    // Orbit width follows the log of the distance, as on the site
    R: (WS / 200) * (30 + (66 * Math.log(p.au / 0.387)) / Math.log(19.19 / 0.387)),
    size: 0.017 * WS * Math.cbrt(p.r),
    w,
    th0: TARGETS[i] - w * (SPOT0 + (i + 0.5) * SPOT),
  };
});

// One project per planet, in the site's order (src/data/projects.js)
const WORKS = [
  {
    name: "PMA",
    title: "B2B LMS platform for corporate training",
    role: "Lead developer · Full-stack & DevOps",
    year: "2026",
    img: "projects/project7.webp",
    tags: ["Next.js", "PostgreSQL", "Docker CI/CD", "Google APIs"],
    fact: "In production · 10+ classes · 30+ instructors and staff",
  },
  {
    name: "DynaTour",
    title: "3D real-estate tours built from phone video",
    role: "Lead engineer · team of 4 students",
    year: "2026",
    img: "projects/project6.webp",
    tags: ["FastAPI", "Supabase", "3D Gaussian Splatting", "Serverless GPU"],
    fact: "Top 10 · NEU Startup Olympiad 2026",
  },
  {
    name: "Pair Time",
    title: "A coding companion game",
    role: "Game developer · Godot .NET & C#",
    year: "2026",
    img: "projects/project8.png",
    tags: ["Godot .NET", "C#", "ConPTY", "Game Development"],
    fact: "Released on itch.io · v1.1 · 70+ written scenes",
  },
  {
    name: "Runny AI",
    title: "A Flutter running-assistant app",
    role: "Database & Backend/AI · team of 4 students",
    year: "2025 – 2026",
    img: "projects/project5.png",
    tags: ["Flutter", "Supabase", "LLM Routing", "Strava API"],
    fact: "LLM routing across 4 providers, with circuit breaker and retry",
  },
  {
    name: "Hospital System",
    title: "AI-integrated smart hospital management",
    role: "Solo developer · Full-stack & AI backend",
    year: "2025",
    img: "projects/project4.png",
    tags: ["Next.js", "FastAPI", "Supabase · PostgreSQL", "LLM"],
    fact: "Built solo · AI assistant inside the patient record",
  },
  {
    name: "AI Learning",
    title: "AI-based personalized learning website",
    role: "Backend developer · .NET & MongoDB",
    year: "2025",
    img: "projects/project1.png",
    tags: ["Angular", ".NET", "MongoDB", "AI"],
    fact: "Auto-generated exams · a learning path for each student",
  },
  {
    name: "Goblin Invasion",
    title: "Touhou: Goblin Invasion",
    role: "Solo developer",
    year: "2022",
    img: "projects/project3.png",
    tags: ["Unity", "C#", "3D", "Game Development"],
    fact: "Released on itch.io · fast-paced action",
  },
];

const SUN =
  "radial-gradient(circle at 42% 38%, #fff 0 8%, hsl(45 100% 92%) 18%, hsl(265 100% 80%) 40%, hsl(250 65% 65%) 62%, hsl(300 85% 50%) 85%, hsl(320 90% 32%))";

const pos = (i: number, f: number) => {
  const p = PLANETS[i];
  const th = p.th0 + p.w * f;
  return { th, x: p.R * Math.cos(th), y: p.R * Math.sin(th) * K };
};

const Planet: React.FC<{ i: number; f: number; focus: number }> = ({ i, f, focus }) => {
  const p = PLANETS[i];
  const { th, x, y } = pos(i, f);
  // The lit side faces the sun
  const d = Math.hypot(x, y) || 1;
  const lx = 50 - (28 * x) / d;
  const ly = 50 - (28 * y) / d;
  const s = p.size * (1 + 0.12 * Math.sin(th)) * (1 + 0.3 * focus);
  return (
    <div
      style={{
        ...box(x, y, s, s),
        borderRadius: "50%",
        background: `radial-gradient(circle at ${lx}% ${ly}%, hsl(${p.hue} ${100 * p.sat}% 90%), hsl(${p.hue} ${90 * p.sat}% 62%) 35%, hsl(${p.hue} ${85 * p.sat}% 32%) 68%, hsl(${p.hue} ${60 * p.sat}% 10%))`,
        boxShadow: `0 0 ${8 + 16 * focus}px ${1 + 4 * focus}px hsl(${p.hue} 90% 62% / 0.55), 0 0 20px 4px hsl(${p.hue} 90% 62% / 0.18)`,
      }}
    >
      {p.ringed ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: s * 2.4,
            height: s * 2.4 * 0.3,
            translate: "-50% -50%",
            rotate: "-12deg",
            borderRadius: "50%",
            border: "2px solid hsl(44 60% 78% / 0.55)",
            boxShadow: "0 0 6px hsl(44 80% 70% / 0.3)",
          }}
        />
      ) : null}
    </div>
  );
};

const System: React.FC<{ f: number }> = ({ f }) => {
  const bass = bassAt(f + G0);
  const arrive = ip(f, [90, 210], [0, 1], settle);
  const aside = ip(f, [150, 240], [0, 1], glide) * ip(f, [FINALE, FINALE + 50], [1, 0], glide);
  const rise = ip(f, [790, 836], [0, 1], glide);
  const cx = 960 - 200 * aside;
  const cy = 540 + 20 * aside + 240 * rise;
  const scale = (0.22 + 0.78 * arrive) * (1 + 0.45 * rise);

  const a = f >= SPOT0 && f < FINALE ? Math.floor((f - SPOT0) / SPOT) : -1;
  const w = f - SPOT0 - a * SPOT;
  const focusOf = (i: number) => (i === a ? ip(w, [0, 10], [0, 1]) * ip(w, [SPOT - 8, SPOT], [1, 0]) : 0);
  // Finale: each orbit flashes on its own beat, inner to outer, and stays lit
  const flashOf = (i: number) => {
    const d = f - (FINALE + (i * BEAT) / 2);
    return d < 0 ? 0 : Math.exp(-d / 8);
  };
  const litOf = (i: number) => ip(f, [FINALE + (i * BEAT) / 2, FINALE + (i * BEAT) / 2 + 6], [0, 1]);
  const flashSum = PLANETS.reduce((m, _, i) => Math.max(m, flashOf(i)), 0);

  const order = PLANETS.map((_, i) => i).sort((i, j) => pos(i, f).y - pos(j, f).y);
  const back = order.filter((i) => pos(i, f).y < 0);
  const front = order.filter((i) => pos(i, f).y >= 0);

  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        scale: String(scale),
        opacity: ip(f, [86, 112], [0, 1]) * ip(f, [806, 836], [1, 0]),
      }}
    >
      {/* Corona */}
      <div
        style={{
          ...box(0, 0, 640, 640),
          background: "radial-gradient(closest-side, hsl(270 90% 70% / 0.2), hsl(300 90% 60% / 0.06) 45%, transparent)",
          opacity: 0.6 + 0.4 * bass + flashSum * 0.3,
        }}
      />
      <svg viewBox="-800 -400 1600 800" width={1600} height={800} style={{ position: "absolute", left: -800, top: -400, overflow: "visible" }}>
        <defs>
          {PLANETS.map((p, i) => {
            const { x, y } = pos(i, f);
            return (
              <linearGradient key={i} id={`beam-${i}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={x} y2={y}>
                <stop offset="0" stopColor={`hsl(${p.hue} 90% 80%)`} stopOpacity={0} />
                <stop offset="1" stopColor={`hsl(${p.hue} 90% 75%)`} stopOpacity={0.8} />
              </linearGradient>
            );
          })}
        </defs>
        {PLANETS.map((p, i) => {
          const focus = focusOf(i);
          const flash = flashOf(i);
          const draw = ip(f, [100 + i * 10, 175 + i * 10], [0, 1], settle);
          const alpha = Math.min(1, 0.16 + 0.4 * focus + 0.24 * litOf(i) + 0.5 * flash);
          const { th, x, y } = pos(i, f);
          const reach = ip(w, [2, 14], [0, 1], settle);
          const u = (w * 0.035) % 1;
          return (
            <g key={i}>
              <ellipse
                rx={p.R}
                ry={p.R * K}
                fill="none"
                stroke={`hsl(${p.hue} ${Math.max(40, 85 * p.sat)}% 72%)`}
                strokeOpacity={alpha}
                strokeWidth={1.3 + 1.2 * focus}
                pathLength={1}
                strokeDasharray={`${draw} 1`}
              />
              {flash > 0 ? (
                <ellipse rx={p.R + (1 - flash) * 40} ry={(p.R + (1 - flash) * 40) * K} fill="none" stroke={`hsl(${p.hue} 95% 78%)`} strokeOpacity={flash * 0.7} strokeWidth={2} />
              ) : null}
              {focus > 0 ? (
                <>
                  {/* Light trailing the planet along its orbit */}
                  {Array.from({ length: 16 }, (_, j) => {
                    const t0 = th - 1.1 + (j / 16) * 1.1;
                    const t1 = th - 1.1 + ((j + 1) / 16) * 1.1;
                    return (
                      <line
                        key={j}
                        x1={p.R * Math.cos(t0)}
                        y1={p.R * Math.sin(t0) * K}
                        x2={p.R * Math.cos(t1)}
                        y2={p.R * Math.sin(t1) * K}
                        stroke={`hsl(${p.hue} 90% 72%)`}
                        strokeWidth={3}
                        strokeLinecap="round"
                        opacity={(j / 16) ** 1.5 * focus}
                      />
                    );
                  })}
                  {/* Beam from the sun with a packet riding it */}
                  <line x2={x * reach} y2={y * reach} stroke={`url(#beam-${i})`} strokeWidth={2} opacity={focus} />
                  <circle cx={x * u} cy={y * u} r={3} fill={`hsl(${p.hue} 90% 88%)`} opacity={focus * reach * Math.sin(u * Math.PI)} />
                  {/* Lock-on */}
                  <circle
                    cx={x}
                    cy={y}
                    r={p.size * 0.65 + 16}
                    fill="none"
                    stroke={`hsl(${p.hue} 85% 75%)`}
                    strokeWidth={1.2}
                    strokeDasharray="5 7"
                    opacity={focus}
                    transform={`rotate(${f * 1.5} ${x} ${y})`}
                  />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      {back.map((i) => (
        <Planet key={i} i={i} f={f} focus={focusOf(i)} />
      ))}
      <div
        style={{
          ...box(0, 0, 112, 112),
          borderRadius: "50%",
          background: SUN,
          boxShadow: `0 0 ${10 + 20 * bass}px ${2 + 4 * bass}px hsl(270 95% 70% / 0.55), 0 0 ${28 + 40 * bass}px ${6 + 8 * bass}px hsl(300 90% 60% / 0.15)`,
          scale: String(ip(f, [80, 130], [0.2, 1], settle) * (1 + 0.08 * bass + 0.12 * flashSum)),
        }}
      />
      {front.map((i) => (
        <Planet key={i} i={i} f={f} focus={focusOf(i)} />
      ))}
      {/* Names: the active one while it's tuned in, all of them in the finale */}
      {PLANETS.map((p, i) => {
        const o = Math.max(focusOf(i), litOf(i) * ip(f, [806, 820], [1, 0]));
        if (o <= 0) return null;
        const { x, y } = pos(i, f);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y - p.size * 0.65 - 20,
              translate: "-50% -100%",
              fontFamily: MONO,
              fontSize: 15,
              letterSpacing: "0.22em",
              color: `hsl(${p.hue} 80% 82%)`,
              whiteSpace: "pre",
              opacity: o,
            }}
          >
            {WORKS[i].name.toUpperCase()}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ i: number; w: number; f: number }> = ({ i, w, f }) => {
  const p = PLANETS[i];
  const work = WORKS[i];
  const o = ip(w, [0, 8], [0, 1]) * ip(w, [SPOT - 8, SPOT - 1], [1, 0]);
  const hue = (l: number, a = 1) => `hsl(${p.hue} ${Math.max(45, 85 * p.sat)}% ${l}% / ${a})`;
  return (
    <Interactive.Div
      name="Project card"
      style={{
        position: "absolute",
        left: 1230,
        top: 246,
        width: 560,
        opacity: o,
        translate: `${ip(w, [0, 14], [40, 0], settle)}px 0`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontSize: 15, letterSpacing: "0.2em", color: C.muted }}>
        <span style={{ color: hue(78) }}>{`0${i + 1}`}</span>
        <span>/ 07</span>
        <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${hue(70, 0.5)}, transparent)` }} />
        <span>{work.year}</span>
      </div>
      <CipherText
        text={work.name}
        f={w}
        start={3}
        step={1.6}
        cell="0.86em"
        codedColor={hue(75)}
        style={{ justifyContent: "flex-start", fontFamily: SERIF, fontWeight: 600, fontSize: 50, letterSpacing: "0.04em", color: C.ink, marginTop: 12 }}
      />
      <div style={{ fontFamily: SANS, fontSize: 22, color: C.ink, opacity: 0.86 * ip(w, [6, 14], [0, 1]), marginTop: 6 }}>{work.title}</div>
      <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.08em", color: hue(80), marginTop: 10, opacity: ip(w, [8, 16], [0, 1]) }}>{work.role}</div>
      {/* Screenshot in a tilted frame, revealed by a scan from the top */}
      <div style={{ marginTop: 22, perspective: 1400 }}>
        <div
          style={{
            position: "relative",
            width: 560,
            height: 315,
            borderRadius: 10,
            overflow: "hidden",
            border: `1px solid ${hue(70, 0.4)}`,
            boxShadow: `0 0 40px ${hue(60, 0.22)}, 0 24px 60px rgba(0,0,0,0.5)`,
            transform: `rotateY(${ip(w, [0, SPOT], [-16, -6])}deg)`,
            transformOrigin: "left center",
            clipPath: `inset(0 0 ${ip(w, [4, 22], [100, 0], settle)}% 0 round 10px)`,
          }}
        >
          <Img src={staticFile(work.img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(ip(w, [0, SPOT], [1.06, 1])) }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, transparent 55%, ${hue(30, 0.35)})` }} />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
        {work.tags.map((tag, k) => (
          <span
            key={tag}
            style={{
              fontFamily: MONO,
              fontSize: 13,
              letterSpacing: "0.06em",
              color: C.label,
              padding: "4px 10px",
              borderRadius: 9999,
              border: `1px solid ${hue(70, 0.35)}`,
              background: hue(50, 0.08),
              opacity: ip(w, [14 + k * 2, 20 + k * 2], [0, 1]),
            }}
          >
            {tag}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18, opacity: ip(w, [20, 28], [0, 1]) }}>
        <Sparkle size={16} color={hue(80)} style={{ rotate: `${f * 2}deg` }} />
        <span style={{ fontFamily: SANS, fontSize: 19, color: C.label }}>{work.fact}</span>
      </div>
    </Interactive.Div>
  );
};

/** Which commit the screen is showing, for the letterbox ledger. */
export const ascCommit = (f: number) => {
  const live = PHRASES.filter((p) => f >= p.at);
  return f < 110 && live.length ? live[live.length - 1].i : commit("a593a95").i;
};

export const Ascension: React.FC = () => {
  const f = useCurrentFrame();
  const a = f >= SPOT0 && f < FINALE ? Math.floor((f - SPOT0) / SPOT) : -1;
  return (
    <AbsoluteFill>
      <System f={f} />
      {f < 130 ? <Warp f={f} /> : null}
      {a >= 0 ? <Card i={a} w={f - SPOT0 - a * SPOT} f={f} /> : null}
    </AbsoluteFill>
  );
};
