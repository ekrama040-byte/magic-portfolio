"use client";

import { ArrowDown } from "lucide-react";
import MagicText from "./MagicText";

interface HeroSectionProps {
  isPlaying: boolean;
  progress: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function HeroSection({ isPlaying, progress }: HeroSectionProps) {
  const fadeOut = smoothstep(0.05, 0.42, progress);
  const opacity = 1 - fadeOut;
  const shiftY = fadeOut * -60;

  return (
    <div
      className="absolute inset-y-0 left-6 right-6 z-20 flex flex-col justify-center pt-16 md:left-12 md:right-auto md:w-[54%] will-change-transform"
      style={{
        opacity,
        transform: `translate3d(0, ${shiftY}px, 0)`,
        pointerEvents: opacity > 0.15 ? "auto" : "none",
      }}
    >
      {/* Eyebrow */}
      <div className="mb-8 flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-[#6155f5] shadow-[0_0_8px_#6155f5]" />
        <span>Maryl Gonzalez</span>
        <span className="inline-block h-px w-4 bg-white/25" />
        <span>Design Technologist</span>
      </div>

      {/* Main Display Headline */}
      <h1 className="font-magic text-[clamp(3.1rem,6.5vw,6rem)] leading-[0.98] font-bold tracking-[-0.025em]">
        <span className="block text-[#f5f0fa]">Thoughtful</span>
        <span className="block text-[#f5f0fa]">by design.</span>
        <span data-kinetic="true" className="mt-1 block pl-6 sm:pl-14 md:pl-20 italic font-semibold">
          <MagicText text="A little magic." isPlaying={isPlaying} />
        </span>
      </h1>

      {/* Subcopy + Explore CTA */}
      <div className="mt-12 flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
        <p className="max-w-[270px] text-[15px] leading-[1.6] text-[#a99cb9]">
          I turn complex ideas into digital experiences that feel beautifully
          simple.
        </p>

        <a
          href="#human-by-design"
          className="group inline-flex items-center gap-4 text-[13px] font-medium text-[#e9e2f2]"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/[0.02] transition-all duration-300 group-hover:scale-105 group-hover:border-[#d3bfff]/60 group-hover:bg-[#d3bfff]/10">
            <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </span>
          <span className="leading-[1.35]">
            Explore
            <br />
            my work
          </span>
        </a>
      </div>
    </div>
  );
}