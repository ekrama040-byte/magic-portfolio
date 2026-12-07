"use client";

import { useEffect, useRef, useState } from "react";
import HeroSection from "./HeroSection";
import PortraitStage from "./PortraitStage";
import StoryChaptersSection from "./StoryChaptersSection";

interface HeroExperienceProps {
  isPlaying: boolean;
  useCompanionStar?: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const power2InOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const ramp = (from: number, to: number, t: number) =>
  power2InOut((t - from) / (to - from));

const T = {
  fadeStart: 0.0,
  fadeEnd: 0.75,
  glideStart: 0.1,
  glideEnd: 1.5,
  ch1In: [1.0, 1.5],
  ch1Out: [2.4, 3.0],
  burstStart: 2.9,
  burstEnd: 3.7,
  ch2In: [3.0, 3.75],
  ch2Out: [4.5, 5.25],
  waveStart: 4.3,
  waveEnd: 5.1,
  ch3In: [5.0, 5.4],
} as const;

export default function HeroExperience({
  isPlaying,
  useCompanionStar = true,
}: HeroExperienceProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let target = 0;
    let current = 0;
    let rafId = 0;

    const readScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      target = clamp01(-rect.top / maxScroll);
    };

    const tick = () => {
      readScroll();
      const diff = target - current;
      if (Math.abs(diff) > 0.0003) {
        current += diff * 0.1;
        setProgress(current);
      } else if (current !== target) {
        current = target;
        setProgress(current);
      }
      rafId = requestAnimationFrame(tick);
    };

    readScroll();
    current = target;
    setProgress(current);
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  const t = progress * 6;

  const heroFade = clamp01(
    (t - T.fadeStart) / ((T.fadeEnd - T.fadeStart) / 0.42)
  );
  const glideProgress = ramp(T.glideStart, T.glideEnd, t);

  const scrollLead =
    clamp01((t - T.glideEnd) / (T.burstStart - T.glideEnd)) * 0.03;
  const scrollMain = ramp(T.burstStart, T.burstEnd, t) * 0.97;
  const scrollSignal = clamp01(scrollLead + scrollMain);

  const storySignal = clamp01(
    ramp(T.burstStart, T.burstEnd, t) * 0.5 +
      ramp(T.waveStart, T.waveEnd, t) * 0.5
  );

  const ch1 =
    smoothstep(T.ch1In[0], T.ch1In[1], t) *
    (1 - smoothstep(T.ch1Out[0], T.ch1Out[1], t));
  const ch2 =
    smoothstep(T.ch2In[0], T.ch2In[1], t) *
    (1 - smoothstep(T.ch2Out[0], T.ch2Out[1], t));
  const ch3 = smoothstep(T.ch3In[0], T.ch3In[1], t);

  const shifts: [number, number, number] = [
    t < T.ch1Out[0] ? (1 - ch1) * 30 : -(1 - ch1) * 25,
    t < T.ch2Out[0] ? (1 - ch2) * 30 : -(1 - ch2) * 25,
    (1 - ch3) * 30,
  ];
  const activeIdx =
    t < (T.ch1Out[1] + T.ch2In[0]) / 2
      ? 0
      : t < (T.ch2Out[1] + T.ch3In[0]) / 2
        ? 1
        : 2;

  const barOpacity = smoothstep(T.glideEnd, T.ch1In[1], t);
  const segmentFill = [
    clamp01((t - T.ch1In[0]) / (T.ch2In[0] - T.ch1In[0])),
    clamp01((t - T.ch2In[0]) / (T.ch3In[0] - T.ch2In[0])),
  ];

  return (
    <div ref={trackRef} id="top" data-hero="true" className="relative h-[420vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="relative mx-auto h-full max-w-[1440px] px-6 md:px-12">
          <HeroSection isPlaying={isPlaying} progress={heroFade} />
          <PortraitStage
            isPlaying={isPlaying}
            heroFade={heroFade}
            glideProgress={glideProgress}
            scrollSignal={scrollSignal}
            storySignal={storySignal}
            hideLocalStar={useCompanionStar}
          />
          <StoryChaptersSection
            opacities={[ch1, ch2, ch3]}
            shifts={shifts}
            activeIdx={activeIdx}
            barOpacity={barOpacity}
            segmentFill={segmentFill}
          />
        </div>
      </div>
    </div>
  );
}