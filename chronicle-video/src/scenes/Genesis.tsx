import React from "react";
import { AbsoluteFill, Interactive, interpolate, Easing, random, useCurrentFrame } from "remotion";
import { bassAt } from "../audio-data";
import { COMMITS } from "../commits";
import { BEAT, C, MONO, SANS, SERIF, glide, ip, settle } from "../theme";
import { CarrierWave, CipherText, Mono, Sparkle, TypeText } from "../ui";

// Local frame 0 is the first beat of the song (global 51).
const G0 = 51;
// Commits 1-15 land every two beats from here (second commit ... trail update)
const LEDGER_AT = 198;
const commitAt = (i: number) => LEDGER_AT + (i - 1) * BEAT * 2;
const DARK_AT = commitAt(9); // "fix dark mode #1"
const METEORS = [commitAt(11), commitAt(12), commitAt(13)]; // update meteors ×2, count
const INTRO_AT = commitAt(14); // "update introduction"
const TRAIL_AT = commitAt(15); // "trail update"
const OUT = 600;

/** The signal: a flatline that kicks into a wave packet on the first beat. */
const Pulse: React.FC<{ f: number }> = ({ f }) => {
  const front = f * 26;
  const amp = 70 * Math.exp(-f / 38);
  let d = "";
  for (let x = 0; x <= 1920; x += 6) {
    const u = Math.abs(x - 960) - front;
    const y = 540 + amp * Math.exp(-((u / 110) ** 2)) * Math.sin(u / 13);
    d += `${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`;
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ip(f, [0, 2, 90, 140], [0.5, 1, 0.6, 0]) }}>
      <path d={d} stroke={C.ink} strokeWidth={1.6} fill="none" style={{ filter: `drop-shadow(0 0 6px ${C.glow})` }} />
    </svg>
  );
};

const Ignition: React.FC<{ f: number }> = ({ f }) => {
  const bass = bassAt(f + G0);
  const s = ip(f, [0, 5, 40], [0, 3.2, 1], settle) * (1 + bass * 0.25) * ip(f, [170, 215], [1, 0.15]);
  const o = ip(f, [190, 225], [1, 0]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* Bloom */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 540,
          width: 900,
          height: 900,
          translate: "-50% -50%",
          scale: String(ip(f, [0, 40], [1.2, 0.45], settle) * (1 + bass * 0.2)),
          background: `radial-gradient(closest-side, rgba(255,255,255,0.55), rgba(167,139,250,0.22) 30%, transparent 70%)`,
        }}
      />
      {/* Anamorphic streak */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 540,
          width: 1900,
          height: 5,
          translate: "-50% -50%",
          opacity: ip(f, [0, 3, 60], [0, 0.9, 0.25]) * (0.7 + bass * 0.5),
          background: "radial-gradient(closest-side, #ffffff, #9ecbff 40%, transparent)",
          filter: "blur(1px)",
        }}
      />
      {/* Shockwave */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={960} cy={540} r={1 + f * 34} fill="none" stroke={C.ink} strokeWidth={1.5} opacity={Math.exp(-f / 16)} />
        <circle cx={960} cy={540} r={1 + f * 22} fill="none" stroke={C.glow} strokeWidth={1} opacity={Math.exp(-f / 12) * 0.6} />
      </svg>
      <Sparkle
        size={60}
        style={{
          position: "absolute",
          left: 930,
          top: 510,
          scale: String(s),
          rotate: `${f * 0.4}deg`,
          filter: "drop-shadow(0 0 12px #fff) drop-shadow(0 0 30px #a78bfa)",
        }}
      />
    </AbsoluteFill>
  );
};

/** First-commit captions and the star counter of the 2025 StarBackground. */
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const o = ip(f, [20, 40, 185, 215], [0, 1, 1, 0]);
  const stars = Math.round(ip(f + G0, [60, 300], [0, 518]));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 120, top: 180 }}>
        <Mono size={20} color={C.muted}>2025.07.08   22:40:37 +0700</Mono>
        <Mono size={26} color={C.ink} style={{ marginTop: 12 }}>
          <TypeText text={'$ git commit -m "first commit"'} f={f} start={36} cps={0.9} cursor />
        </Mono>
      </div>
      <div style={{ position: "absolute", left: 120, bottom: 180 }}>
        <Mono size={18} color={C.muted} track={0.02}>
          const numberOfStars = Math.floor((innerWidth * innerHeight) / 4000);
        </Mono>
      </div>
      <div style={{ position: "absolute", right: 120, bottom: 176, textAlign: "right" }}>
        <Mono size={18} color={C.muted}>STARS</Mono>
        <Mono size={44} color={C.ink} track={0.08}>{String(stars).padStart(3, "0")}</Mono>
      </div>
    </AbsoluteFill>
  );
};

/** The commit ledger: each new commit lands on the beat and pushes the rest up. */
const Ledger: React.FC<{ f: number }> = ({ f }) => {
  const rows = COMMITS.slice(1, 16);
  const shown = rows.filter((_, k) => f >= commitAt(k + 1) - 4).length;
  const o = ip(f, [LEDGER_AT - 10, LEDGER_AT + 10, OUT, OUT + 40], [0, 1, 1, 0]);
  return (
    <div style={{ position: "absolute", left: 120, top: 180, width: 470, height: 640, overflow: "hidden", opacity: o }}>
      <Mono size={16} color={C.muted} track={0.3} style={{ marginBottom: 18 }}>
        git log
      </Mono>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
        {rows.slice(0, shown).map(([hash, , subject], k) => {
          const age = shown - 1 - k;
          const t = f - commitAt(k + 1);
          const latest = age === 0;
          return (
            <div
              key={hash + k}
              style={{
                display: "flex",
                gap: 18,
                fontFamily: MONO,
                fontSize: 21,
                lineHeight: "40px",
                color: latest ? C.ink : C.muted,
                opacity: ip(age, [0, 9, 12], [1, 0.35, 0]) * ip(t, [-4, 2], [0, 1]),
                translate: `${ip(t, [-4, 4], [-24, 0], settle)}px 0`,
              }}
            >
              <span style={{ color: latest ? C.glow : C.muted, opacity: 0.8 }}>{hash}</span>
              <span>{subject}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A meteor crossing the mock: v1 a bare line, v2 a glowing trail, v3 a shower. */
const Meteor: React.FC<{ f: number; at: number; seed: string; len: number; glow: boolean }> = ({ f, at, seed, len, glow }) => {
  const t = f - at;
  if (t < 0 || t > 34) return null;
  const x0 = 200 + random(seed) * 700;
  const p = t / 34;
  return (
    <div
      style={{
        position: "absolute",
        left: x0 + p * 420,
        top: 20 + random(seed + "y") * 120 + p * 300,
        width: len,
        height: glow ? 2.5 : 1.5,
        rotate: "35deg",
        transformOrigin: "right center",
        translate: `${-len}px 0`,
        opacity: ip(t, [0, 4, 26, 34], [0, 1, 1, 0]),
        background: glow ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.9))" : "#fff",
        boxShadow: glow ? "0 0 8px 1px rgba(255,255,255,0.6)" : undefined,
        borderRadius: 2,
      }}
    />
  );
};

/** Blueprint annotation: a hairline from the element to a mono label. */
const Note: React.FC<{ f: number; at: number; x: number; y: number; w: number; label: string; side?: "left" | "right" }> = ({ f, at, x, y, w, label, side = "right" }) => {
  const p = ip(f, [at, at + 14], [0, 1], settle);
  return (
    <div style={{ position: "absolute", left: side === "right" ? x : x - w, top: y, width: w, opacity: ip(f, [at, at + 4], [0, 1]) }}>
      <div style={{ height: 1, background: C.cyan, opacity: 0.55, scale: `${p} 1`, transformOrigin: side === "right" ? "left" : "right" }} />
      <Mono size={14} color={C.cyan} track={0.08} style={{ marginTop: 6, textAlign: side === "right" ? "right" : "left", opacity: 0.85 * p }}>
        {label}
      </Mono>
    </div>
  );
};

/**
 * The July 2025 hero, rebuilt as a blueprint: a light page, a yellow ring
 * round the avatar, a gradient pill. It goes dark on "fix dark mode #1" and
 * picks up meteors one commit at a time.
 */
const Mock: React.FC<{ f: number }> = ({ f }) => {
  const dark = ip(f, [DARK_AT, DARK_AT + 10], [0, 1], glide);
  const page = dark < 1 ? `rgba(245,247,251,${1 - dark})` : "transparent";
  const ink = dark > 0.5 ? C.ink : "#1e293b";
  const enter = ip(f, [LEDGER_AT - 6, LEDGER_AT + 30], [0, 1], settle);
  const leave = ip(f, [OUT, OUT + 60], [0, 1], glide);
  const ringSpin = f * 1.6;
  const headingAt = LEDGER_AT + 30;
  return (
    <div style={{ position: "absolute", left: 660, top: 190, width: 1140, height: 640, perspective: 1800 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${-16 + f * 0.012}deg) rotateX(${5 - leave * 6}deg) translateZ(${-leave * 500}px)`,
          opacity: enter * (1 - leave),
          filter: `blur(${leave * 10}px)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Blueprint grid behind the page */}
        <div
          style={{
            position: "absolute",
            inset: -60,
            backgroundImage: `linear-gradient(rgba(126,231,245,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(126,231,245,0.07) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(closest-side, #000 60%, transparent)",
          }}
        />
        {/* The page frame */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: `1px solid rgba(126,231,245,0.45)`,
            background: page,
            overflow: "hidden",
            clipPath: `inset(0 ${(1 - ip(f, [LEDGER_AT - 6, LEDGER_AT + 24], [0, 1], settle)) * 100}% 0 0)`,
          }}
        >
          {/* Dark mode arriving as a circular wipe from the toggle */}
          <div
            style={{
              position: "absolute",
              right: 30 - 1400,
              top: 24 - 1400,
              width: 2800,
              height: 2800,
              borderRadius: "50%",
              background: "rgba(5,8,21,0.92)",
              scale: String(dark),
            }}
          />
          {/* Nav skeleton */}
          <div style={{ position: "absolute", left: 32, right: 32, top: 22, height: 30, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: C.primary }}>
              Thái Bình <span style={{ color: ink, opacity: 0.8 }}>Portfolio</span>
            </div>
            <div style={{ flex: 1 }} />
            {[70, 80, 60, 62, 70].map((w, i) => (
              <div key={i} style={{ width: w, height: 8, borderRadius: 4, background: ink, opacity: 0.25 }} />
            ))}
            <div style={{ width: 30, height: 30, borderRadius: 15, border: `1.5px solid ${ink}`, opacity: 0.6, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 16, color: ink }}>
              {dark > 0.5 ? "☾" : "☀"}
            </div>
          </div>
          {/* Meteors */}
          <Meteor f={f} at={METEORS[0]} seed="m1" len={90} glow={false} />
          <Meteor f={f} at={METEORS[1]} seed="m2" len={170} glow />
          {[0, 5, 11, 17].map((d, i) => (
            <Meteor key={i} f={f} at={METEORS[2] + d} seed={`m3${i}`} len={170} glow />
          ))}
          {[0, 4, 9, 15, 22, 30].map((d, i) => (
            <Meteor key={`t${i}`} f={f} at={TRAIL_AT + d} seed={`t${i}`} len={300} glow />
          ))}
          {/* Hero */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 96, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ position: "relative", width: 150, height: 150, perspective: 600 }}>
              <svg width={150} height={150} style={{ position: "absolute", inset: 0 }}>
                <circle
                  cx={75}
                  cy={75}
                  r={66}
                  fill={dark > 0.5 ? "#1a2238" : "#dfe5ef"}
                  stroke={ink}
                  strokeOpacity={0.5}
                  strokeDasharray={415}
                  strokeDashoffset={415 * (1 - ip(f, [LEDGER_AT, LEDGER_AT + 20], [0, 1], settle))}
                />
                <path d="M75 50 a16 16 0 1 1 0.1 0 M45 120 q30 -38 60 0" stroke={ink} strokeOpacity={0.35} fill="none" strokeWidth={2} />
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: -8,
                  borderRadius: "50%",
                  border: `4px solid ${C.yellow}`,
                  boxShadow: `0 0 40px ${C.yellow}, 0 0 60px ${C.orange}, inset 0 0 20px ${C.orange}`,
                  transform: `rotateX(${ringSpin}deg) rotateY(${ringSpin}deg)`,
                  opacity: ip(f, [LEDGER_AT + 16, LEDGER_AT + 28], [0, 1]),
                }}
              />
            </div>
            <div style={{ marginTop: 38, fontFamily: SANS, fontWeight: 700, fontSize: 50, color: ink, letterSpacing: "-0.01em" }}>
              <TypeText text="Xin Chào, mình là " f={f} start={headingAt} cps={0.9} />
              <span style={{ color: C.primary }}>
                <TypeText text="Thái Bình" f={f} start={headingAt + 20} cps={0.9} />
              </span>
            </div>
            <div style={{ marginTop: 18, fontFamily: SANS, fontSize: 21, color: ink, opacity: 0.6 * ip(f, [headingAt + 34, headingAt + 44], [0, 1]), height: 30 }}>
              {f < INTRO_AT ? (
                "Mình kể chuyện bằng code."
              ) : (
                <CipherText text="Mình kể chuyện bằng code." f={f} start={INTRO_AT} step={1} seed="intro" />
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12, alignItems: "center", opacity: ip(f, [headingAt + 40, headingAt + 50], [0, 1]) }}>
              <div style={{ width: 560, height: 8, borderRadius: 4, background: ink, opacity: 0.18 }} />
              <div style={{ width: 420, height: 8, borderRadius: 4, background: ink, opacity: 0.18 }} />
            </div>
            <div
              style={{
                marginTop: 30,
                padding: "12px 30px",
                borderRadius: 999,
                background: `linear-gradient(90deg, ${C.primary}, ${C.fuchsia})`,
                fontFamily: SANS,
                fontWeight: 500,
                fontSize: 19,
                color: "#fff",
                textShadow: "0 0 10px rgba(167,139,250,0.5)",
                opacity: ip(f, [headingAt + 52, headingAt + 60], [0, 1]),
                scale: String(ip(f, [headingAt + 52, headingAt + 62], [0.8, 1], settle)),
              }}
            >
              Những dự án của mình
            </div>
          </div>
        </div>
        <Note f={f} at={LEDGER_AT + 24} x={652} y={120} w={260} label="w-48 h-48 rounded-full" />
        <Note f={f} at={LEDGER_AT + 34} x={482} y={150} w={250} label="border: 4px solid #ffdd00" side="left" />
        <Note f={f} at={headingAt + 30} x={1000} y={330} w={140} label="text-6xl font-bold" />
        <Note f={f} at={headingAt + 60} x={330} y={512} w={190} label="cosmic-button" side="left" />
      </div>
    </div>
  );
};

/** "A signal through the stars", decoded out of the cipher glyphs. */
const Title: React.FC<{ f: number }> = ({ f }) => {
  const start = 652;
  const encodeAt = 800;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Interactive.Div
        name="A signal through the stars"
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 62,
          color: C.ink,
          letterSpacing: "0.04em",
          textShadow: "0 0 18px rgba(167,139,250,0.55), 0 0 42px rgba(167,139,250,0.25)",
          translate: interpolate(f, [640, 800], ["0px 10px", "0px -6px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <CipherText text="A SIGNAL THROUGH THE STARS" f={f} start={start} step={3} encodeAt={encodeAt} encodeStep={1.2} cell="0.98em" />
      </Interactive.Div>
      <CarrierWave
        f={f}
        width={720}
        height={44}
        amp={ip(f, [705, 745, 790, 830], [0, 1, 1, 0])}
        style={{ position: "absolute", top: 600, opacity: ip(f, [700, 720, 820, 836], [0, 1, 1, 0]) }}
      />
    </AbsoluteFill>
  );
};

export const Genesis: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {f < 160 ? <Pulse f={f} /> : null}
      {f < 230 ? <Ignition f={f} /> : null}
      {f < 230 ? <Captions f={f} /> : null}
      {f >= LEDGER_AT - 12 && f < OUT + 70 ? <Mock f={f} /> : null}
      {f >= LEDGER_AT - 12 && f < OUT + 50 ? <Ledger f={f} /> : null}
      {f >= 630 ? <Title f={f} /> : null}
    </AbsoluteFill>
  );
};
