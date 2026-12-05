import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, Track } from "remotion";
import { Hud, Overlay } from "./layers/Overlay";
import { Starfield } from "./layers/Starfield";
import { Ascension } from "./scenes/Ascension";
import { Astra, Epilogue, EPILOGUE } from "./scenes/Astra";
import { Constellations } from "./scenes/Constellations";
import { ColdOpen } from "./scenes/ColdOpen";
import { Genesis } from "./scenes/Genesis";
import { Iteration } from "./scenes/Iteration";
import { C } from "./theme";

// Each act starts on the strongest onset of a song section (audio-data HITS):
// 51 ignition, 889 hi-hats, 1697 the drop, 2533 full band, 3394 the peak,
// 4215 the last hit; the song ends at 4333 and the epilogue runs on in silence.
export const Chronicle: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Starfield />
      <Track name="Acts">
        <Sequence name="Cold open" durationInFrames={51}>
          <ColdOpen />
        </Sequence>
        <Sequence name="I Genesis" from={51} durationInFrames={838}>
          <Genesis />
        </Sequence>
        <Sequence name="II Iteration" from={889} durationInFrames={808}>
          <Iteration />
        </Sequence>
        <Sequence name="III Ascension" from={1697} durationInFrames={836}>
          <Ascension />
        </Sequence>
        <Sequence name="IV Per Aspera" from={2533} durationInFrames={861}>
          <Constellations />
        </Sequence>
        <Sequence name="V Ad Astra" from={3394} durationInFrames={821}>
          <Astra />
        </Sequence>
        <Sequence name="Epilogue" from={4215} durationInFrames={EPILOGUE}>
          <Epilogue />
        </Sequence>
      </Track>
      <Overlay />
      <Hud />
      <Audio name="No Man's Land" src={staticFile("no-mans-land.mp3")} />
    </AbsoluteFill>
  );
};
