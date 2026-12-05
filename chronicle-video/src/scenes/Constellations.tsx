import React from "react";
import { AbsoluteFill, Interactive, random, useCurrentFrame } from "remotion";
import { bassAt } from "../audio-data";
import { COMMITS } from "../commits";
import { BAR, BEAT, C, MONO, SANS, SERIF, glide, ip, settle } from "../theme";
import { CipherText, Sparkle } from "../ui";
import { commit } from "./Iteration";

// Local frame 0 is the full-band hit (global 2533). The awards from
// src/data/achievements.js are drawn as constellations, then the whole commit
// history streams past and "per aspera" carries us into the peak.
const G0 = 2533;
const LEG = [2 * BEAT, 2 * BEAT + 3 * BAR, 2 * BEAT + 5 * BAR, 2 * BEAT + 7 * BAR];
const LEG_LEN = [3 * BAR, 2 * BAR, 2 * BAR, 2 * BAR];
const RIVER = 2 * BEAT + 9 * BAR;
const ASPERA = RIVER + 3 * BAR;
const WARP = 800;
const LEN = 861;

const WARM = "#ffb68a";

/** Flies in from depth, holds, flies past the camera. */
const Leg: React.FC<{ t: number; d: number; name: string; children: React.ReactNode }> = ({ t, d, name, children }) => {
  if (t < 0 || t > d) return null;
  const s = ip(t, [0, 18], [0.86, 1], settle) * ip(t, [d - 14, d], [1, 1.4], glide);
  return (
    <Interactive.Div
      name={name}
      style={{
        position: "absolute",
        inset: 0,
        scale: String(s),
        opacity: ip(t, [0, 10], [0, 1]) * ip(t, [d - 12, d], [1, 0]),
        filter: `blur(${ip(t, [0, 14], [6, 0]) + ip(t, [d - 14, d], [0, 5])}px)`,
      }}
    >
      {children}
    </Interactive.Div>
  );
};

const Star: React.FC<{ x: number; y: number; r: number; color: string; o: number }> = ({ x, y, r, color, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 4} fill={color} opacity={0.14} />
      <circle cx={x} cy={y} r={r * 2} fill={color} opacity={0.3} />
      <circle cx={x} cy={y} r={r} fill="#fff" />
    </g>
  );

const Edge: React.FC<{ a: number[]; b: number[]; k: number; color: string }> = ({ a, b, k, color }) =>
  k <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={1.4} strokeOpacity={0.6} pathLength={1} strokeDasharray={`${k} 1`} />
  );

const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.24em", color: C.muted, whiteSpace: "pre", ...style }}>{children}</div>
);

// ── CSCV 2026: 334 teams entered, 47 reached the final, #10 ──────────────

const ARC = { x: 960, y: 600, rx: 440, ry: 330 };
const DUST = Array.from({ length: 334 }, (_, j) => {
  const a = random(`dust-a${j}`) * Math.PI * 2;
  const r = Math.sqrt(random(`dust-r${j}`));
  return { x: 960 + Math.cos(a) * r * 600, y: 520 + Math.sin(a) * r * 260, at: random(`dust-t${j}`) * 18 };
});
const rankPos = (k: number) => {
  const a = Math.PI - (k / 46) * Math.PI;
  return { x: ARC.x + ARC.rx * Math.cos(a), y: ARC.y - ARC.ry * Math.sin(a) };
};

const Cscv: React.FC<{ t: number }> = ({ t }) => {
  const cut = 3 * BEAT;
  const lock = 5 * BEAT;
  const title = 6 * BEAT;
  const spread = ip(t, [0, 24], [0.2, 1], settle);
  const ours = rankPos(9);
  const finalists = ip(t, [cut + 3, cut + 6], [0, 1]);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M ${ARC.x - ARC.rx} ${ARC.y} A ${ARC.rx} ${ARC.ry} 0 0 1 ${ARC.x + ARC.rx} ${ARC.y}`}
          fill="none"
          stroke={C.glow}
          strokeOpacity={0.3}
          strokeWidth={1}
          pathLength={1}
          strokeDasharray={`${ip(t, [cut + 4, cut + 26], [0, 1], settle)} 1`}
        />
        {DUST.map((d, j) => {
          const appear = ip(t, [d.at, d.at + 6], [0, 1]);
          const base = { x: 960 + (d.x - 960) * spread, y: 520 + (d.y - 520) * spread };
          if (j >= 47) {
            // Did not make the final: drifts out and dims
            const out = ip(t, [cut, cut + 18], [0, 1], glide);
            const o = appear * (1 - out) * 0.8;
            if (o <= 0) return null;
            return <circle key={j} cx={960 + (base.x - 960) * (1 + 0.2 * out)} cy={520 + (base.y - 520) * (1 + 0.2 * out)} r={2.2} fill="#fff" opacity={o} />;
          }
          const move = ip(t, [cut + j * 0.35, cut + 16 + j * 0.35], [0, 1], settle);
          const to = rankPos(j);
          const x = base.x + (to.x - base.x) * move;
          const y = base.y + (to.y - base.y) * move;
          const dim = j === 9 ? 1 : ip(t, [lock, lock + 10], [1, j < 9 ? 0.7 : 0.4]);
          return <Star key={j} x={x} y={y} r={2.2 + 1 * move + (j === 9 ? ip(t, [lock, lock + 8], [0, 2]) : 0)} color={j === 9 ? C.cyan : C.glow} o={appear * dim} />;
        })}
        {/* #10 lock-on */}
        <circle
          cx={ours.x}
          cy={ours.y}
          r={ip(t, [lock, lock + 10], [60, 18], settle)}
          fill="none"
          stroke={C.cyan}
          strokeWidth={1.4}
          strokeDasharray="4 6"
          opacity={ip(t, [lock, lock + 6], [0, 1])}
          transform={`rotate(${t * 2} ${ours.x} ${ours.y})`}
        />
        <line x1={ours.x - 14} y1={ours.y - 14} x2={ours.x - 14 - ip(t, [lock + 4, lock + 14], [0, 28], settle)} y2={ours.y - 14 - ip(t, [lock + 4, lock + 14], [0, 28], settle)} stroke={C.cyan} strokeWidth={1.2} />
      </svg>
      {/* Rank ends of the scoreboard arc */}
      <Label style={{ position: "absolute", left: rankPos(0).x - 10, top: rankPos(0).y + 16, translate: "-50% 0", opacity: finalists }}>1</Label>
      <Label style={{ position: "absolute", left: rankPos(46).x + 10, top: rankPos(46).y + 16, translate: "-50% 0", opacity: finalists }}>47</Label>
      <div style={{ position: "absolute", left: ours.x - 46, top: ours.y - 46, translate: "-100% -100%", textAlign: "right", opacity: ip(t, [lock + 6, lock + 14], [0, 1]) }}>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 58, color: C.ink, lineHeight: 1, textShadow: `0 0 24px ${C.cyan}66` }}>#10</div>
        <Label style={{ color: C.cyan, marginTop: 8 }}>2,080 POINTS</Label>
      </div>
      {/* Field counter */}
      <div style={{ position: "absolute", left: 150, top: 250 }}>
        <div style={{ fontFamily: MONO, fontSize: 58, color: C.ink, lineHeight: 1 }}>
          {t < cut + 3 ? Math.round(ip(t, [4, 26], [0, 334], settle)) : 47}
        </div>
        <Label style={{ marginTop: 10 }}>{t < cut + 3 ? "TEAMS ENTERED" : "FINALIST TEAMS"}</Label>
        <div style={{ width: 160, height: 1, marginTop: 14, background: `linear-gradient(90deg, ${C.glow}, transparent)`, opacity: 0.6 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center" }}>
        <CipherText text="CSCV 2026" f={t} start={title} step={1.8} cell="0.8em" style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 60, color: C.ink }} />
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 8, opacity: ip(t, [title + 8, title + 16], [0, 1]) }}>Consolation Prize · Division B</div>
        <Label style={{ marginTop: 14, opacity: ip(t, [title + 14, title + 22], [0, 1]) }}>VIETNAM STUDENT CYBERSECURITY CONTEST · JEOPARDY CTF</Label>
        <Label style={{ marginTop: 10, color: C.label, opacity: ip(t, [title + 20, title + 28], [0, 1]) }}>CAPTAIN OF TEAM CMC.CBS · CMC UNIVERSITY</Label>
      </div>
    </>
  );
};

// ── NEU Startup Olympiad 2026: top 10, DynaTour ──────────────────────────

const TEN = [
  [-210, -60], [-120, -150], [-20, -90], [60, -170], [170, -110],
  [200, 10], [110, 90], [0, 30], [-90, 120], [-200, 70],
].map(([x, y]) => [620 + x * 1.15, 540 + y * 1.15]);
const TEN_EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [2, 7]];

const Neu: React.FC<{ t: number }> = ({ t }) => {
  const at = (k: number) => 6 + (k * BEAT) / 2;
  const [dx, dy] = TEN[7];
  const lit = ip(t, [at(7), at(7) + 8], [0, 1]);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {TEN_EDGES.map(([a, b], k) => (
          <Edge key={k} a={TEN[a]} b={TEN[b]} k={ip(t, [at(Math.max(a, b)), at(Math.max(a, b)) + 10], [0, 1], settle)} color={C.glow} />
        ))}
        {TEN.map(([x, y], k) => (k === 7 ? null : <Star key={k} x={x} y={y} r={3} color={C.glow} o={ip(t, [at(k), at(k) + 4], [0, 1])} />))}
      </svg>
      {/* DynaTour keeps its planet from Act III (Venus, hue 48) */}
      <div
        style={{
          position: "absolute",
          left: dx - 17,
          top: dy - 17,
          width: 34,
          height: 34,
          borderRadius: "50%",
          background: "radial-gradient(circle at 30% 35%, hsl(48 85% 90%), hsl(48 77% 62%) 35%, hsl(48 72% 32%) 68%, hsl(48 51% 10%))",
          boxShadow: `0 0 ${14 + 10 * bassAt(G0 + LEG[1] + t)}px 3px hsl(48 90% 62% / 0.55)`,
          scale: String(ip(t, [at(7), at(7) + 10], [0, 1], settle)),
        }}
      />
      <Label style={{ position: "absolute", left: dx, top: dy + 30, translate: "-50% 0", color: "hsl(48 80% 82%)", opacity: lit }}>DYNATOUR</Label>
      <div style={{ position: "absolute", left: 1080, top: 380 }}>
        <Label style={{ opacity: ip(t, [10, 18], [0, 1]) }}>NEU STARTUP OLYMPIAD 2026</Label>
        <CipherText text="Top 10" f={t} start={16} step={2} cell="0.72em" style={{ justifyContent: "flex-start", fontFamily: SERIF, fontWeight: 600, fontSize: 84, color: C.ink, marginTop: 14 }} />
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 12, opacity: ip(t, [28, 36], [0, 1]) }}>DynaTour — 3D real-estate tours from phone video</div>
        <Label style={{ marginTop: 16, opacity: ip(t, [34, 42], [0, 1]) }}>NATIONAL ECONOMICS UNIVERSITY</Label>
      </div>
    </>
  );
};

// ── CMC University Student Research Contest ──────────────────────────────

const LYRA = [[0, -180], [-70, -80], [70, -80], [-100, 60], [100, 60], [-45, 170], [45, 170]].map(([x, y]) => [1320 + x, 540 + y]);
const LYRA_EDGES = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]];

const Cmc: React.FC<{ t: number }> = ({ t }) => {
  const at = (k: number) => 4 + (k * BEAT) / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {LYRA_EDGES.map(([a, b], k) => (
          <Edge key={k} a={LYRA[a]} b={LYRA[b]} k={ip(t, [at(b), at(b) + 10], [0, 1], settle)} color={C.cyan} />
        ))}
        {LYRA.map(([x, y], k) => (
          <Star key={k} x={x} y={y} r={k === 0 ? 4 : 2.2} color={k === 0 ? C.cyan : C.glow} o={ip(t, [at(k), at(k) + 4], [0, 1])} />
        ))}
      </svg>
      <Sparkle size={40} color={C.cyan} style={{ position: "absolute", left: LYRA[0][0] - 20, top: LYRA[0][1] - 20, rotate: `${t * 1.5}deg`, opacity: ip(t, [at(0), at(0) + 8], [0, 0.9]) }} />
      <div style={{ position: "absolute", left: 150, top: 390 }}>
        <Label style={{ opacity: ip(t, [10, 18], [0, 1]) }}>CMC UNIVERSITY · STUDENT RESEARCH CONTEST</Label>
        <CipherText text="Consolation Prize" f={t} start={16} step={1.2} cell="0.66em" style={{ justifyContent: "flex-start", fontFamily: SERIF, fontWeight: 600, fontSize: 64, color: C.ink, marginTop: 14 }} />
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 12, opacity: ip(t, [30, 38], [0, 1]) }}>Undergraduate Research Conference</div>
        <Label style={{ marginTop: 16, opacity: ip(t, [36, 44], [0, 1]) }}>ACADEMIC YEAR 2025 – 2026</Label>
      </div>
    </>
  );
};

// ── Certificates ─────────────────────────────────────────────────────────

const CERTS = [
  { x: 960, y: 290, name: "CLLMSE", what: "Certified LLM Security Expert", by: "RED TEAM LEADERS · 2026" },
  { x: 600, y: 600, name: "SIC · AI", what: "Samsung Innovation Campus", by: "SAMSUNG ELECTRONICS VIETNAM · 2025" },
  { x: 1320, y: 600, name: "DLI · DEEP LEARNING", what: "NVIDIA Deep Learning Institute", by: "NVIDIA · 2025" },
];

const Certs: React.FC<{ t: number }> = ({ t }) => {
  const at = (k: number) => 6 + k * 2 * BEAT;
  const join = at(2) + 8;
  const pts = CERTS.map((c) => [c.x, c.y]);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[[0, 1], [1, 2], [2, 0]].map(([a, b], k) => (
          <Edge key={k} a={pts[a]} b={pts[b]} k={ip(t, [join + k * 4, join + k * 4 + 14], [0, 1], settle)} color={C.glow} />
        ))}
        {CERTS.map((c, k) => (
          <Star key={k} x={c.x} y={c.y} r={3.4} color={k === 0 ? C.pink : C.glow} o={ip(t, [at(k), at(k) + 4], [0, 1])} />
        ))}
      </svg>
      {CERTS.map((c, k) => (
        <div key={k} style={{ position: "absolute", left: c.x, top: c.y + 30, translate: "-50% 0", textAlign: "center", opacity: ip(t, [at(k) + 2, at(k) + 10], [0, 1]) }}>
          <CipherText text={c.name} f={t} start={at(k) + 2} step={1} cell="0.62em" style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.06em", color: C.ink }} />
          <div style={{ fontFamily: SANS, fontSize: 20, color: C.ink, opacity: 0.85, marginTop: 6 }}>{c.what}</div>
          <Label style={{ fontSize: 13, marginTop: 8 }}>{c.by}</Label>
        </div>
      ))}
    </>
  );
};

// ── The commit river: all 108 commits, oldest first ───────────────────────

const ROWS = COMMITS.map(([hash, date, subject]) => ({
  hash,
  date,
  subject,
  fix: /^fix/i.test(subject),
}));
// Camera position along the history, in commits
const cam = (t: number) => ip(t, [0, 40, 220, 262], [-10, -2, 104, 108.5]);
const FOCAL = 2.4;
const helix = (q: number) => {
  const a = q * 0.62 + 0.4;
  return { cx: Math.cos(a) * 340, cy: Math.sin(a) * 190, cos: Math.cos(a) };
};
const project = (q: number, p: number) => {
  const dz = q - p;
  const s = FOCAL / dz;
  const h = helix(q);
  return { x: 960 + h.cx * s, y: 540 + h.cy * s, s, dz, cos: h.cos };
};

const River: React.FC<{ t: number; dim: number }> = ({ t, dim }) => {
  if (t < 0 || t > 280) return null;
  const p = cam(t);
  const seen = ROWS.map((_, i) => i).filter((i) => i - p > 0.3 && i - p < 13);
  // The signal runs ahead of the camera along the same path
  const head = p + 6;
  const trail = Array.from({ length: 24 }, (_, k) => project(head - k * 0.1, p)).filter((q) => q.dz > 0.4);
  const path = seen.map((i) => project(i, p));
  return (
    <AbsoluteFill style={{ opacity: dim * ip(t, [0, 16], [0, 1]) * ip(t, [250, 280], [1, 0]) }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <polyline points={path.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={C.glow} strokeWidth={1} strokeOpacity={0.22} />
        <polyline points={trail.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={C.cyan} strokeWidth={2.4} strokeLinecap="round" strokeOpacity={0.7} />
        {trail.length ? (
          <>
            <circle cx={trail[0].x} cy={trail[0].y} r={14} fill={C.cyan} opacity={0.18} />
            <circle cx={trail[0].x} cy={trail[0].y} r={4} fill="#fff" />
          </>
        ) : null}
      </svg>
      {seen.map((i) => {
        const r = ROWS[i];
        const q = project(i, p);
        const right = q.cos >= 0;
        const color = r.fix ? WARM : C.ink;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: q.x,
              top: q.y,
              translate: `${right ? 0 : -100}% -50%`,
              transformOrigin: right ? "left center" : "right center",
              scale: String(q.s),
              whiteSpace: "pre",
              fontFamily: MONO,
              fontSize: 22,
              color,
              textShadow: r.fix ? `0 0 14px ${WARM}88` : undefined,
              opacity: ip(q.dz, [0.3, 0.8], [0, 1]) * ip(q.dz, [7, 13], [1, 0]),
            }}
          >
            <span style={{ color: r.fix ? WARM : C.glow }}>{r.hash}</span>
            <span style={{ opacity: 0.5 }}>{`  ${r.date}  `}</span>
            {r.subject}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── Per aspera ───────────────────────────────────────────────────────────

const Aspera: React.FC<{ f: number }> = ({ f }) => {
  if (f < ASPERA - 6) return null;
  const t = f - ASPERA;
  const warp = ip(f, [WARP, LEN - 4], [0, 1], (x) => x * x * x);
  const bass = bassAt(G0 + f);
  return (
    <Interactive.Div
      name="Per aspera"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        scale: String(1 + 2.4 * warp),
        opacity: ip(f, [LEN - 22, LEN - 4], [1, 0]),
        filter: `blur(${warp * 8}px)`,
      }}
    >
      <div style={{ position: "absolute", width: 1500, height: 520, background: "radial-gradient(closest-side, rgba(5,8,21,0.8), transparent)" }} />
      <CipherText
        text="PER ASPERA"
        f={t}
        start={4}
        step={BEAT / 4}
        cell="0.86em"
        codedColor={WARM}
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 140,
          color: C.ink,
          textShadow: `0 0 ${24 + 30 * bass}px rgba(167,139,250,${0.35 + 0.3 * bass})`,
        }}
      />
      <div
        style={{
          position: "relative",
          marginTop: 26,
          width: ip(t, [30, 60], [0, 720], settle),
          height: 1.5,
          background: `linear-gradient(90deg, transparent, ${WARM}, ${C.glow}, transparent)`,
        }}
      />
    </Interactive.Div>
  );
};

/** Which commit the screen is showing, for the letterbox ledger. */
export const constCommit = (f: number) => {
  if (f >= RIVER) return Math.max(0, Math.min(COMMITS.length - 1, Math.ceil(cam(f - RIVER))));
  if (f >= LEG[3]) return commit("aa7acff").i;
  if (f >= LEG[2]) return commit("4e69d48").i;
  if (f >= LEG[1]) return commit("1737021").i;
  return commit("834a846").i;
};

export const Constellations: React.FC = () => {
  const f = useCurrentFrame();
  const legs = [Cscv, Neu, Cmc, Certs];
  const names = ["CSCV 2026", "NEU Startup Olympiad", "CMC research prize", "Certificates"];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.bg, opacity: 0.5 * ip(f, [LEG[0] - 10, LEG[0] + 10], [0, 1]) * ip(f, [RIVER - 10, RIVER + 10], [1, 0]) }} />
      {legs.map((L, k) => (
        <Leg key={k} t={f - LEG[k]} d={LEG_LEN[k]} name={names[k]}>
          <L t={f - LEG[k]} />
        </Leg>
      ))}
      <River t={f - RIVER} dim={ip(f, [ASPERA - 10, ASPERA + 20], [1, 0.35])} />
      <Aspera f={f} />
    </AbsoluteFill>
  );
};
