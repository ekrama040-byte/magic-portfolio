"use client";

import { useEffect, useRef, useState } from "react";
import HeroSection from "./HeroSection";
import PortraitStage from "./PortraitStage";
import StoryChaptersSection from "./StoryChaptersSection";

interface HeroExperienceProps {
  isPlaying: boolean;
  manifestoProgress?: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const power2InOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

export default function HeroExperience({
  isPlaying,
  manifestoProgress = 0,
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

  const t = progress * 6.0;
  const glideProgress = power2InOut((t - 0.1) / 1.1);
  const heroProgress = clamp01((t - 0.1) / 0.7);

  const scrollLead = clamp01((t - 1.0) / 1.2) * 0.03;
  const scrollMain = power2InOut((t - 2.4) / 1.2) * 0.97;
  const scrollSignal = clamp01(scrollLead + scrollMain);

  const storyPart1 = power2InOut((t - 2.4) / 1.2) * 0.5;
  const storyPart2 = power2InOut((t - 4.2) / 1.2) * 0.5;
  const storySignal = clamp01(storyPart1 + storyPart2);

  const storyProgress = clamp01((t - 1.0) / 5.0);

  return (
    <div ref={trackRef} id="top" className="relative h-[420vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="relative mx-auto h-full max-w-[1440px] px-6 md:px-12">
          <HeroSection isPlaying={isPlaying} progress={heroProgress} />
          <PortraitStage
            isPlaying={isPlaying}
            glideProgress={glideProgress}
            scrollSignal={scrollSignal}
            storySignal={storySignal}
            manifestoProgress={manifestoProgress}
          />
          <StoryChaptersSection
            heroProgress={glideProgress}
            storyProgress={storyProgress}
          />
        </div>
      </div>
    </div>
  );
}