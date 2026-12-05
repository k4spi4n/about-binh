import React from "react";
import { Composition } from "remotion";
import { Chronicle } from "./Chronicle";
import { EPILOGUE } from "./scenes/Astra";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Chronicle"
      component={Chronicle}
      durationInFrames={4215 + EPILOGUE}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
