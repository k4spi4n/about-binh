import React from "react";
import { AbsoluteFill, Img, Interactive, random, staticFile, useCurrentFrame } from "remotion";
import { bassAt } from "../audio-data";
import { BAR, BEAT, C, MONO, SANS, SERIF, glide, glyph, ip, settle } from "../theme";
import { CipherText, Instrument, Sparkle, TypeText } from "../ui";
import { Astral, Eclipse } from "./Iteration";

// Local frame 0 is the peak (global 3394); the letterbox opens. "Ad astra"
// blooms, then the site's own opening plays (IntroVeil.jsx): the instrument
// draws, the handle decodes, the iris twists open onto the hero. Last, the
// camera pulls back until the whole page is one star, signalling on the beat.
const G0 = 3394;
const LEN = 821;
const VEIL = 3 * BAR;
const OPEN = 2 * BAR; // into the veil: the iris opens
const HERO = VEIL + OPEN + 10;
const PULL = 10 * BAR;
const STAR = 12 * BAR;

const SIZE = 440;
const DISC_R = (46 / 200) * SIZE;
const SIGNAL = "k4spi4n";
const STATUS = "SIGNAL DECODED";

const AdAstra: React.FC<{ f: number }> = ({ f }) => {
  if (f > VEIL) return null;
  const bass = bassAt(G0 + f);
  const out = ip(f, [VEIL - 30, VEIL], [0, 1], glide);
  return (
    <Interactive.Div
      name="Ad astra"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: ip(f, [0, 6], [0, 1]) * (1 - out),
        scale: String(ip(f, [0, 40], [1.3, 1], settle) * ip(f, [40, VEIL - 30], [1, 1.05]) * (1 - 0.45 * out)),
        filter: `blur(${ip(f, [0, 30], [18, 0]) + 10 * out}px)`,
      }}
    >
      <div style={{ position: "absolute", width: 1300, height: 700, background: `radial-gradient(closest-side, rgba(167,139,250,${0.16 + 0.12 * bass}), transparent)` }} />
      <div
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 160,
          letterSpacing: `${ip(f, [0, 44], [0.6, 0.2], settle)}em`,
          paddingLeft: `${ip(f, [0, 44], [0.6, 0.2], settle)}em`,
          color: C.ink,
          whiteSpace: "pre",
          textShadow: `0 0 ${30 + 30 * bass}px rgba(167,139,250,0.6), 0 0 90px rgba(217,70,239,0.25)`,
        }}
      >
        AD ASTRA
      </div>
      <div style={{ position: "relative", marginTop: 20, width: ip(f, [16, 60], [0, 820], settle), height: 1.5, background: `linear-gradient(90deg, transparent, ${C.glow}, ${C.cyan}, ${C.glow}, transparent)` }} />
    </Interactive.Div>
  );
};

// ── The aperture (src/components/motion/IntroVeil.jsx, timings ×1.5) ─────────

const Veil: React.FC<{ f: number }> = ({ f }) => {
  const v = f - VEIL;
  if (v < -12) return null;
  const hole = v < OPEN ? 0 : ip(v, [OPEN, OPEN + 16, OPEN + 52], [DISC_R, DISC_R, 1300], glide);
  if (hole >= 1300) return null;
  const drift = ip(v, [OPEN + 14, OPEN + 52], [0, 1], glide);
  const idOut = ip(v, [OPEN, OPEN + 24], [0, 1], glide);
  const ruleL = { y: Math.round(540 - SIZE * 0.12), w: 960 - SIZE / 2 - 14 };
  const ruleR = { y: Math.round(540 + SIZE * 0.09), x: 960 + SIZE / 2 + 14 };
  // The status line: noise while the name decodes, then it resolves and locks
  const statusAt = 36 + SIGNAL.length * 4;
  const status = [...STATUS].map((c, i) => (c === " " || v > statusAt + i ? c : glyph(`status${i}`, f))).join("");
  return (
    <Interactive.Div name="Aperture" style={{ position: "absolute", inset: 0 }}>
      <AbsoluteFill
        style={{
          background: C.bg,
          opacity: ip(v, [-12, 4], [0, 1]),
          maskImage: `radial-gradient(circle at 50% 50%, transparent ${hole}px, #000 ${hole + 1.5}px)`,
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${hole}px, #000 ${hole + 1.5}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent ${hole - 40}px, rgba(127,108,224,0.22) ${hole - 8}px, rgba(226,232,240,0.55) ${hole}px, transparent ${hole + 2}px)`,
          opacity: ip(v, [OPEN + 14, OPEN + 24, OPEN + 52], [0, 1, 0]),
        }}
      />
      {/* Hairlines from the instrument out to the screen edges. 2px at lower
          opacity: a 1px line can round away in the Studio's scaled preview. */}
      <div style={{ position: "absolute", left: 0, top: ruleL.y, width: ruleL.w, height: 2, background: C.ink, transformOrigin: "right", scale: `${ip(v, [10, 60], [0, 1], settle)} 1`, opacity: 0.22 * (1 - drift) }} />
      <div style={{ position: "absolute", left: ruleR.x, right: 0, top: ruleR.y, height: 2, background: C.ink, transformOrigin: "left", scale: `${ip(v, [16, 66], [0, 1], settle)} 1`, opacity: 0.22 * (1 - drift) }} />
      <div
        style={{
          position: "absolute",
          left: 960 - SIZE / 2,
          top: 540 - SIZE / 2,
          scale: String(1 + 0.9 * drift),
          opacity: 1 - drift,
        }}
      >
        <Instrument
          f={f}
          size={SIZE}
          draw={ip(v, [0, 50], [0, 1])}
          spark={ip(v, [-6, 10], [0, 1.4], settle) * ip(v, [24, 40], [1, 0])}
          disc={ip(v, [24, 44], [0, 1], settle)}
          iris={ip(v, [OPEN, OPEN + 24], [0, 90], settle)}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 540 + SIZE / 2 + 30,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          opacity: 1 - idOut,
          translate: `0 ${-12 * idOut}px`,
        }}
      >
        <CipherText text={SIGNAL} f={v} start={36} step={4} encodeAt={OPEN} encodeStep={1.4} cell="1.3em" codedColor={C.primary} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.ink }} />
        <div style={{ width: 200, height: 1, background: `linear-gradient(90deg, transparent, ${C.primary} 30%, hsl(187 90% 70%) 50%, ${C.primary} 70%, transparent)`, scale: `${ip(v, [36, 58], [0, 1], glide)} 1` }} />
        <div style={{ minHeight: 22, fontFamily: MONO, fontSize: 16, letterSpacing: "0.3em", paddingLeft: "0.3em", whiteSpace: "pre", color: v > statusAt + STATUS.length ? C.label : "rgba(127,108,224,0.7)", opacity: ip(v, [36, 40], [0, 1]) }}>
          {status}
        </div>
      </div>
    </Interactive.Div>
  );
};

// ── The hero (src/components/HeroSection.jsx) ──────────────────────────────

/** DripText: glyphs condense out of a blur, falling into place as cipher. */
const Drip: React.FC<{ text: string; h: number; at: number; stagger: number; style?: React.CSSProperties }> = ({ text, h, at, stagger, style }) => (
  <span style={{ whiteSpace: "pre", ...style }}>
    {[...text].map((c, i) => {
      const t = h - (at + i * stagger);
      const fall = 0.25 + 0.3 * random(`fall${text}${i}`);
      const tilt = (random(`tilt${text}${i}`) - 0.5) * 16;
      const k = ip(t, [0, 33], [0, 1], settle);
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: ip(t, [0, 18], [0, 1]),
            translate: `0 ${-fall * (1 - k)}em`,
            rotate: `${tilt * (1 - k)}deg`,
            scale: String(1 + 0.08 * (1 - k)),
            filter: `blur(${ip(t, [0, 18, 33], [8, 1, 0])}px)`,
          }}
        >
          {c !== " " && t < 14 ? glyph(`drip${text}${i}`, h) : c}
        </span>
      );
    })}
  </span>
);

const rise = (h: number, at: number): React.CSSProperties => ({
  opacity: ip(h, [at, at + 18], [0, 1]),
  translate: `0 ${ip(h, [at, at + 24], [18, 0], settle)}px`,
  filter: `blur(${ip(h, [at, at + 18], [6, 0])}px)`,
});

const Hero: React.FC<{ f: number }> = ({ f }) => {
  const h = f - HERO;
  if (h < -20) return null;
  // The camera pulls back until the page is a point of light
  const p = ip(f, [PULL, STAR], [0, 1], (x) => x * x * (3 - 2 * x));
  if (p >= 1) return null;
  const glow = "0 0 18px rgba(167,139,250,0.55)";
  return (
    <Interactive.Div
      name="Hero"
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 290px",
        scale: String(Math.pow(0.012, p)),
        translate: `0 ${250 * p}px`,
        opacity: ip(p, [0.7, 0.95], [1, 0]),
      }}
    >
      <div style={{ position: "absolute", left: 160, top: 360, width: 1600, height: 620, background: "radial-gradient(closest-side, rgba(5,8,21,0.6), transparent)", opacity: ip(h, [0, 30], [0, 1]) }} />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 290,
          scale: String(ip(h, [0, 30], [0.85, 1], settle)),
          opacity: ip(h, [0, 14], [0, 1]),
          filter: `blur(${ip(h, [0, 24], [10, 0])}px)`,
        }}
      >
        <Eclipse
          t={h}
          f={f}
          face={
            <Img
              src={staticFile("avatar.webp")}
              style={{ position: "absolute", left: -112, top: -112, width: 224, height: 224, borderRadius: "50%", objectFit: "cover", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}
            />
          }
        />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 468, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: "-0.02em", color: C.ink, lineHeight: 1.1 }}>
          <Drip text="Hi, I'm " h={h} at={10} stagger={1.1} />
          <Drip text="Thai Binh" h={h} at={10 + 8 * 1.1} stagger={2.1} style={{ color: C.glow, textShadow: glow }} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.glow, textShadow: glow, marginTop: 26, ...rise(h, 33) }}>Full-stack • AI • Game Engineer</div>
        <div style={{ fontFamily: SANS, fontSize: 25, lineHeight: 1.55, color: C.muted, width: 1000, margin: "26px auto 0", ...rise(h, 39) }}>
          Software Engineering student at CMC University on a Full-stack and AI Engineering path, building products with solid architecture, high performance and real-world impact for users.
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", gap: 22, ...rise(h, 45) }}>
        <Astral label="View my skills" f={f} lock={ip(h, [56, 72], [0, 1], settle)} style={{ zoom: 0.62 }} />
        <Astral label="View featured projects" f={f} lock={ip(h, [56 + BEAT, 72 + BEAT], [0, 1], settle)} style={{ zoom: 0.62 }} />
      </div>
    </Interactive.Div>
  );
};

// ── One star, signalling ───────────────────────────────────────────────────

const RING_LIFE = 40;

const Beacon: React.FC<{ f: number }> = ({ f }) => {
  const o = ip(f, [STAR - 30, STAR], [0, 1]);
  if (o <= 0) return null;
  const bass = bassAt(G0 + f);
  const rings = [];
  for (let k = 0; STAR + k * BEAT < LEN - 20; k++) {
    const age = f - (STAR + k * BEAT);
    if (age < 0 || age > RING_LIFE) continue;
    const down = k % 4 === 0;
    rings.push(
      <circle
        key={k}
        cx={960}
        cy={540}
        r={10 + age * (down ? 15 : 11)}
        fill="none"
        stroke={down ? C.cyan : C.glow}
        strokeWidth={down ? 2.2 : 1.3}
        opacity={(1 - age / RING_LIFE) ** 2 * (down ? 0.85 : 0.5)}
      />,
    );
  }
  return (
    <Interactive.Div name="Beacon" style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {rings}
      </svg>
      <div style={{ position: "absolute", left: 960 - 90, top: 540 - 90, width: 180, height: 180, background: `radial-gradient(closest-side, rgba(255,255,255,${0.5 + 0.3 * bass}), rgba(167,139,250,0.25) 30%, transparent)` }} />
      <Sparkle size={56 + 14 * bass} color="#fff" style={{ position: "absolute", left: 960, top: 540, translate: "-50% -50%", rotate: `${f * 0.4}deg` }} />
      <CipherText
        text="A SIGNAL THROUGH THE STARS"
        f={f}
        start={STAR + BAR}
        step={1.5}
        encodeAt={LEN - 26}
        encodeStep={0.6}
        cell="0.9em"
        style={{ position: "absolute", left: 0, right: 0, top: 690, fontFamily: MONO, fontSize: 21, color: C.ink, letterSpacing: "0.1em", textShadow: "0 0 3px rgba(5,8,21,0.95), 0 0 14px rgba(5,8,21,0.9)" }}
      />
    </Interactive.Div>
  );
};

export const Astra: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AdAstra f={f} />
      <Hero f={f} />
      <Veil f={f} />
      <Beacon f={f} />
    </AbsoluteFill>
  );
};

// ── Epilogue: on the last hit the star goes out, the chapter closes as the
// song ends, and the prompt waits in the silence. The line is T. S. Eliot's
// (Little Gidding, 1942). The empty prompt mirrors the cold open's
// "git init": the next command is not written yet.

export const EPILOGUE = 300;

export const Epilogue: React.FC = () => {
  const f = useCurrentFrame();
  const out = ip(f, [176, 196], [1, 0]);
  return (
    <AbsoluteFill>
      <Sparkle size={56 * ip(f, [0, 10], [1, 0], glide)} color="#fff" style={{ position: "absolute", left: 960, top: 540, translate: "-50% -50%" }} />
      <div style={{ position: "absolute", inset: 0, opacity: out }}>
        <CipherText
          text="END OF CHAPTER I"
          f={f}
          start={18}
          step={1.2}
          cell="1.1em"
          codedColor={C.primary}
          style={{ position: "absolute", left: 0, right: 0, top: 360, fontFamily: MONO, fontSize: 17, letterSpacing: "0.3em", color: C.muted }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center", fontFamily: SERIF, fontSize: 40, color: C.label, opacity: 0.8, ...rise(f, 44) }}>
          To make an end is to make a beginning.
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 516, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 62, color: C.ink, textShadow: "0 0 28px rgba(167,139,250,0.5)", ...rise(f, 84) }}>
          The end is where we start from.
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: MONO, fontSize: 16, letterSpacing: "0.3em", color: C.muted, ...rise(f, 118) }}>
          T. S. ELIOT  ·  LITTLE GIDDING
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 539, height: 2, background: `linear-gradient(90deg, transparent, ${C.ink} 30%, ${C.ink} 70%, transparent)`, opacity: ip(f, [200, 224], [0, 0.08]) * ip(f, [286, 298], [1, 0]) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: MONO, fontSize: 30, color: C.ink, letterSpacing: "0.06em", opacity: ip(f, [204, 210], [0, 0.85]) * ip(f, [286, 298], [1, 0]) }}>
        <TypeText text="~ $ " f={f} start={208} cps={0.45} cursor />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 566, textAlign: "center", fontFamily: MONO, fontSize: 22, letterSpacing: "0.08em", color: C.label, opacity: ip(f, [222, 240], [0, 0.8]) * ip(f, [286, 298], [1, 0]) }}>
        k4spi4n.github.io/about-binh
      </div>
    </AbsoluteFill>
  );
};
