"use client";

import { useCallback, useState } from "react";
import { Sparkles } from "lucide-react";
import PortraitScene3D from "./PortraitScene3D";

interface PortraitStageProps {
  isPlaying: boolean;
  glideProgress: number;
  scrollSignal: number;
  storySignal: number;
  manifestoProgress?: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function PortraitStage({
  isPlaying,
  glideProgress,
  scrollSignal,
  storySignal,
  manifestoProgress = 0,
}: PortraitStageProps) {
  const [released, setReleased] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const handleReady = useCallback(() => setWebglReady(true), []);

  const badgeOpacity =
    (1 - smoothstep(0.0, 0.38, glideProgress)) * (1 - manifestoProgress);
  const translateX = -47 * glideProgress;
  const scale = 1 - 0.22 * glideProgress;

  return (
    <div
      data-hero-portrait="true"
      className="pointer-events-auto absolute top-[19%] right-[5%] z-10 h-[67%] max-h-[580px] w-[34%] min-w-[300px] will-change-transform"
      style={{
        transform: `translate3d(${translateX}vw, 0, 0) scale(${scale})`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-[5%_1%] overflow-hidden bg-[#30213c] transition-opacity duration-500"
        style={{
          borderRadius: "48% 48% 47% 47% / 38% 39% 47% 47%",
          transform: "rotate(-7deg)",
          opacity: webglReady && isPlaying ? 0 : 1,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/profile.png"
          alt="Maryl Gonzalez, illuminated by violet and mint reflections"
          className="h-full w-full scale-[1.035] object-cover object-[50%_48%]"
        />
      </div>

      <PortraitScene3D
        closedSrc="/profile.png"
        openSrc="/profile_1.png"
        isPlaying={isPlaying}
        released={released}
        scrollSignal={scrollSignal}
        storySignal={storySignal}
        manifestoProgress={manifestoProgress}
        onReady={handleReady}
      />

      <button
        type="button"
        data-portrait-hit="true"
        data-cursor={released ? "RETURN" : "RELEASE"}
        aria-label={
          released ? "Reassemble the portrait" : "Transform portrait into stardust"
        }
        aria-pressed={released}
        onClick={() => setReleased((prev) => !prev)}
        style={{
          opacity: badgeOpacity,
          pointerEvents: badgeOpacity > 0.15 ? "auto" : "none",
        }}
        className="absolute inset-y-0 -inset-x-[5%] z-[4] cursor-pointer rounded-full bg-transparent"
      />

      <span
        aria-hidden="true"
        style={{ opacity: badgeOpacity }}
        className="pointer-events-none absolute top-[42%] -right-[8%] z-[7] hidden rounded-[20px] bg-[#271a3de6] px-[5px] py-[8px] text-[8px] tracking-[0.14em] text-[#e4d6ff] backdrop-blur-md [writing-mode:vertical-rl] sm:block"
      >
        ✦ &nbsp; THE HUMAN BEHIND THE PIXELS
      </span>

      <button
        type="button"
        onClick={() => setReleased((prev) => !prev)}
        style={{
          opacity: badgeOpacity,
          pointerEvents: badgeOpacity > 0.15 ? "auto" : "none",
        }}
        className="absolute -bottom-[1%] left-[23%] z-[5] inline-flex cursor-pointer items-center gap-2.5 rounded-[40px] border border-white/60 bg-[#fcfbf8b5] px-[19px] py-[12px] text-[12px] font-medium text-[#36254e] shadow-[0_8px_25px_rgba(67,48,108,0.12)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-white"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#493be5]" />
        <span>{released ? "Bring me back" : "Release the magic"}</span>
      </button>
    </div>
  );
}