"use client";

import { useEffect, useRef, useState } from "react";
import HeroSection from "./HeroSection";
import PortraitStage from "./PortraitStage";
import StoryChaptersSection from "./StoryChaptersSection";

interface HeroExperienceProps {
  isPlaying: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function HeroExperience({ isPlaying }: HeroExperienceProps) {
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
        current += diff * 0.085;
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

  // 0.00 -> 0.28 of total track: Hero -> Chapter 01 glide & eye-open/blink
  const heroProgress = clamp01(progress / 0.28);
  // 0.28 -> 1.00 of total track: Ch 01 Portrait -> Stardust -> 3D Code Grid -> 3D Audio Wave
  const storyProgress = clamp01((progress - 0.28) / 0.72);

  return (
    <div ref={trackRef} id="top" className="relative h-[520vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="relative mx-auto h-full max-w-[1440px] px-6 md:px-12">
          <HeroSection isPlaying={isPlaying} progress={heroProgress} />
          <PortraitStage
            isPlaying={isPlaying}
            heroProgress={heroProgress}
            storyProgress={storyProgress}
          />
          <StoryChaptersSection
            heroProgress={heroProgress}
            storyProgress={storyProgress}
          />
        </div>
      </div>
    </div>
  );
}