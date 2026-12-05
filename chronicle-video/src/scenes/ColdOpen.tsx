import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { C, MONO } from "../theme";
import { TypeText } from "../ui";

/** Black. A prompt, a cursor and a flatline, waiting for the first beat. */
export const ColdOpen: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 539,
          height: 2, // 1px can round away in the Studio's scaled preview
          background: `linear-gradient(90deg, transparent, ${C.ink} 30%, ${C.ink} 70%, transparent)`,
          opacity: interpolate(f, [0, 20, 44, 51], [0, 0.08, 0.08, 0.33], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Interactive.Div
        name="Prompt"
        style={{
          position: "absolute",
          top: 470,
          fontFamily: MONO,
          fontSize: 30,
          color: C.ink,
          letterSpacing: "0.06em",
          opacity: interpolate(f, [0, 6, 44, 51], [0, 0.85, 0.85, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <TypeText text="~ $ git init" f={f} start={6} cps={0.45} cursor />
      </Interactive.Div>
    </AbsoluteFill>
  );
};
