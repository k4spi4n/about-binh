import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { bassAt, HITS, SONG_FRAMES } from "../audio-data";
import { H, ip, W } from "../theme";

// The sky changes with the story: the first act is the 2025 site's flat
// white dots (518 of them: innerWidth * innerHeight / 4000), the second act
// gives them temperature and depth (weighted star generation, the canvas
// starfield), the drop is a warp, and the galaxy arrives with it.
// Most stars are faint pinpoints; only a few bright ones carry a halo or
// diffraction spikes, so text always reads over the sky.

const [, ITER, DROP, CONST, ASTRA, END] = HITS;
const N = 760;
const EARLY = 518;
const RIVER = CONST + 496;
const ASPERA = CONST + 652;

// Star colours by temperature, blue-hot to orange, plus the site's violet.
// Repeats weight the draw toward white (src/lib/starfield.js).
const TINTS = [
  "170,191,255", "202,215,255", "202,215,255", "248,247,255", "248,247,255",
  "248,247,255", "255,244,234", "255,244,234", "255,210,161", "196,181,253",
];

type Star = { sx: number; sy: number; z0: number; m: number; tint: string; tw: number; ph: number };

const STARS: Star[] = Array.from({ length: N }, (_, i) => {
  const r = (k: string) => random(`star-${k}-${i}`);
  return {
    sx: r("x") * 2 - 1,
    sy: r("y") * 2 - 1,
    z0: 0.08 + r("z") * 0.92,
    // Magnitude, heavily weighted to faint: ~7% bright, ~3% very bright
    m: r("m") ** 3,
    tint: TINTS[Math.floor(r("t") * TINTS.length)],
    tw: 0.02 + r("w") * 0.07,
    ph: r("p") * Math.PI * 2,
  };
});

// Camera speed through the field, in depth units per frame
const speedAt = (f: number) => {
  if (f < DROP) return ip(f, [ITER + 150, ITER + 300], [0, 0.0012]);
  if (f < CONST) return ip(f, [DROP, DROP + 10, DROP + 130, DROP + 200], [0.002, 0.07, 0.005, 0.0012]);
  // Still air for the constellations, a slow tunnel while the commit river
  // reads, then the climb into the peak under "per aspera"
  if (f < ASTRA) return ip(f, [CONST, CONST + 20, RIVER, ASPERA, ASTRA - 60, ASTRA], [0.02, 0.0012, 0.0015, 0.005, 0.03, 0.05]);
  if (f < END) return ip(f, [ASTRA, ASTRA + 70, END - 170, END], [0.05, 0.0015, 0.0015, 0.0006]);
  return 0.0004;
};

// Integrated once per tab: travel at frame f is the sum of all earlier speeds
const TRAVEL = (() => {
  const t = new Float64Array(SONG_FRAMES + 2);
  for (let f = 1; f < t.length; f++) t[f] = t[f - 1] + speedAt(f - 1);
  return t;
})();

// How much the stars step back around the centre of frame, where the text is
const quietAt = (f: number) =>
  ip(
    f,
    [ITER, ITER + 40, DROP, DROP + 150, CONST, CONST + 30, RIVER, RIVER + 30, ASTRA + 250, ASTRA + 290, ASTRA + 520, ASTRA + 620],
    [0.45, 0.55, 0.55, 0.25, 0.25, 0.5, 0.5, 0.2, 0.2, 0.6, 0.6, 0],
  );

// --- The galaxy (public/nebula.jpg, painted by scripts/paint-nebula.py) ---
// Where the galaxy sits: frame, x, y, rotation, scale, alpha. It moves only
// under cover (a warp, a flash, the closed veil) or with the camera.
const POSE: number[][] = [
  [ITER + 100, 260, -470, -0.22, 1, 0],
  [ITER + 400, 260, -470, -0.22, 1, 0.24],
  [DROP - 10, 260, -440, -0.22, 1, 0.28],
  [DROP + 60, 0, -40, -0.3, 1.1, 0.6],
  [DROP + 200, -200, 20, -0.32, 1, 0.5],
  [CONST - 20, -200, 20, -0.32, 1, 0.5],
  [CONST + 30, 0, -420, 0.08, 1, 0.34],
  [RIVER, 0, -420, 0.08, 1, 0.34],
  [RIVER + 70, 0, 0, 0, 1, 0.28],
  [ASTRA - 30, 0, 0, -0.05, 1.05, 0.55],
  [ASTRA + 60, 0, 0, -0.12, 1.1, 0.9],
  [ASTRA + 170, 0, 0, -0.12, 1.12, 0.9],
  [ASTRA + 250, 0, -370, -0.15, 1.2, 0.42],
  [ASTRA + 522, 0, -370, -0.15, 1.2, 0.42],
  [ASTRA + 626, 0, 0, -0.25, 0.85, 0.62],
  [END, 0, 0, -0.27, 0.85, 0.62],
  [END + 110, 0, 0, -0.28, 0.85, 0],
];
const POSE_F = POSE.map((p) => p[0]);
const poseAt = (f: number) => [1, 2, 3, 4, 5].map((k) => ip(f, POSE_F, POSE.map((p) => p[k])));

export const Starfield: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const fade = ip(f, [END + 60, END + 110], [1, 0]);
  const bass = bassAt(f);
  const [nx, ny, nrot, ns, na] = poseAt(f);
  const wd = W * 1.75 * ns * (1 + f * 0.00002);
  const hd = (wd * 9) / 16;

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    // Colour in the shadows: two faint pools of light, violet and teal
    const amb = ip(f, [0, ITER, DROP, END, END + 110], [0.3, 0.4, 1, 1, 0]);
    const pool = (x: number, y: number, r: number, rgb: string, a: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    };
    pool(1560, 120, 1000, "70,48,170", 0.2 * amb);
    pool(260, 1040, 900, "20,90,130", 0.13 * amb);

    const depth = ip(f, [ITER + 100, ITER + 160], [0, 1]);
    const tint = ip(f, [ITER + 52, ITER + 90], [0, 1]);
    const visible = ip(f, [60, 300], [0, EARLY]) + ip(f, [ITER + 110, ITER + 200], [0, N - EARLY]);
    const speed = speedAt(f);
    const travel = TRAVEL[Math.min(TRAVEL.length - 1, f)];
    const quiet = quietAt(f);
    // The river has to read through the tunnel, so its streaks stay soft
    const streakA = ip(f, [RIVER, RIVER + 20, ASPERA - 20, ASPERA + 20], [1, 0.5, 0.5, 1]);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(f * 0.00011);
    const F = W * 0.5;
    // Slow drift stays as points; streaks start near warp speed
    const streakK = Math.min(0.5, Math.max(0, speed * 9 - 0.012));
    for (let i = 0; i < N; i++) {
      const vis = Math.min(1, Math.max(0, visible - i));
      if (vis <= 0) continue;
      const s = STARS[i];
      const zr = (s.z0 - 0.08 - travel) / 0.92;
      const z = 0.08 + (zr - Math.floor(zr)) * 0.92; // wrap into [0.08, 1)
      const x = s.sx * s.z0;
      const y = s.sy * s.z0 * (H / W);
      const px = (x / z) * F;
      const py = (y / z) * F;
      if (Math.abs(px) > W * 0.75 || Math.abs(py) > H * 0.75) continue;

      const flatR = 0.5 + 0.8 * s.m;
      const deepR = (0.42 + 1.1 * s.m) * Math.min(2, Math.max(0.7, 0.32 / z));
      const r = flatR + (deepR - flatR) * depth;
      const twinkle = 0.75 + 0.25 * Math.sin(f * s.tw + s.ph);
      const hush = 1 - quiet * Math.exp(-((px / 640) ** 2 + (py / 330) ** 2));
      const base = 0.28 + 0.62 * s.m + depth * 0.1 * s.m;
      const alpha = Math.min(1, base * twinkle * hush * (1 + bass * 0.3 * depth * s.m)) * vis * fade;
      const rgb = tint > (i % 10) / 10 ? s.tint : "255,255,255";

      if (streakK > 0.004) {
        const z2 = Math.min(1.2, z + streakK * (0.3 + z));
        const tx = (x / z2) * F;
        const ty = (y / z2) * F;
        const g = ctx.createLinearGradient(tx, ty, px, py);
        g.addColorStop(0, `rgba(${rgb},0)`);
        g.addColorStop(1, `rgba(${rgb},${alpha * streakA})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(0.5, r * 0.75);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
        continue;
      }
      // Bloom only on the bright few, once the sky has depth
      if (s.m > 0.5 && depth > 0) {
        const k = ((s.m - 0.5) / 0.5) * depth;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r * 6);
        g.addColorStop(0, `rgba(${rgb},${alpha * 0.22 * k})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(px - r * 6, py - r * 6, r * 12, r * 12);
      }
      if (s.m > 0.9 && depth > 0) {
        const len = r * 11 * (0.85 + 0.15 * twinkle);
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          const g = ctx.createLinearGradient(px - dx * len, py - dy * len, px + dx * len, py + dy * len);
          g.addColorStop(0, `rgba(${rgb},0)`);
          g.addColorStop(0.5, `rgba(${rgb},${alpha * 0.55 * depth})`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - dx * len, py - dy * len);
          ctx.lineTo(px + dx * len, py + dy * len);
          ctx.stroke();
        }
      }
      ctx.fillStyle = `rgba(${rgb},${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
  }, [f, fade, bass]);

  return (
    <AbsoluteFill>
      <Img
        src={staticFile("nebula.jpg")}
        style={{
          position: "absolute",
          left: W / 2 + nx - wd / 2,
          top: H / 2 + ny - hd / 2,
          width: wd,
          height: hd,
          rotate: `${nrot + f * 0.00004}rad`,
          opacity: Math.min(1, na * fade * (1 + 0.1 * bass)),
          mixBlendMode: "screen",
        }}
      />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
