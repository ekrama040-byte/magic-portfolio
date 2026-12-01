"use client";

import { useState } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
import PortraitWebGL from "./PortraitWebGL";
import MagicText from "./MagicText";
import HeroOrnaments3D from "./HeroOrnaments3D";

interface HeroProps {
  isPlaying: boolean;
}

export default function Hero({ isPlaying }: HeroProps) {
  const [magicActive, setMagicActive] = useState(false);
  const [magicBurstKey, setMagicBurstKey] = useState(0);

  const handleReleaseMagic = () => {
    setMagicActive((prev) => !prev);
    setMagicBurstKey((k) => k + 1);
  };

  return (
    <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1440px] flex-col justify-between px-6 pt-10 pb-12 md:px-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-0">
      {/* Ambient violet & mint radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 right-[15%] -z-10 h-[520px] w-[520px] -translate-y-1/2 rounded-full opacity-35 blur-[130px] transition-all duration-700"
        style={{
          background: magicActive
            ? "radial-gradient(circle, rgba(167,139,250,0.65) 0%, rgba(94,234,212,0.45) 55%, transparent 75%)"
            : "radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(45,212,191,0.18) 60%, transparent 75%)",
        }}
      />

      {/* LEFT COLUMN */}
      <div className="relative z-20 flex flex-col justify-between lg:col-span-7 lg:py-12">
        <div className="mb-8 flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6155f5] shadow-[0_0_8px_#6155f5]" />
          <span>Maryl Gonzalez</span>
          <span className="inline-block h-px w-4 bg-white/25" />
          <span>Design Technologist</span>
        </div>

        <div className="relative">
          <h1 className="font-magic text-[clamp(3.2rem,6.8vw,6.2rem)] leading-[0.98] font-bold tracking-[-0.025em]">
            <span className="block text-[#f5f0fa]">Thoughtful</span>
            <span className="block text-[#f5f0fa]">by design.</span>
            <span className="mt-1 block pl-6 sm:pl-14 md:pl-20 italic font-semibold">
              <MagicText text="A little magic." isPlaying={isPlaying} />
            </span>
          </h1>
        </div>

        <div className="mt-14 flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
          <p className="max-w-[270px] text-[15px] leading-[1.6] text-[#a99cb9]">
            I turn complex ideas into digital experiences that feel beautifully
            simple.
          </p>

          <a
            href="#work"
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

      {/* RIGHT COLUMN: WebGL Portrait + 3D Three.js Ornaments */}
      <div className="relative mt-14 flex items-center justify-center lg:col-span-5 lg:mt-0 lg:justify-end">
        <div className="relative h-[340px] w-[340px] sm:h-[440px] sm:w-[440px] lg:h-[510px] lg:w-[510px]">
          {/* Concentric Orbital Rings */}
          <svg
            viewBox="0 0 600 600"
            className="pointer-events-none absolute -inset-12 h-[calc(100%+6rem)] w-[calc(100%+6rem)] animate-spin-slow"
            fill="none"
          >
            <circle cx="290" cy="300" r="285" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <circle cx="295" cy="300" r="258" stroke="rgba(211,191,255,0.12)" strokeWidth="1" />
            <circle cx="300" cy="300" r="232" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
          </svg>

          {/* Interactive Three.js Liquid Portrait */}
          <div className="relative h-full w-full overflow-hidden rounded-full border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
            <PortraitWebGL
              src="/profile.png"
              isPlaying={isPlaying}
              magicBurstKey={magicBurstKey}
              magicActive={magicActive}
            />
          </div>

          {/* 3D Glossy Ribbon, Ringed Star & Mint Pearl (replaces the old SVGs) */}
          <HeroOrnaments3D isPlaying={isPlaying} magicActive={magicActive} />

          {/* Vertical Edge Pill */}
          <div className="hidden sm:flex absolute right-0 top-[62%] z-30 -translate-y-1/2 translate-x-3 flex-col items-center gap-2 rounded-full border border-white/10 bg-[#2a1d3a]/90 px-2 py-4 backdrop-blur-md shadow-lg">
            <span className="text-[10px] text-[#d3bfff]">✦</span>
            <span className="[writing-mode:vertical-rl] text-[9px] font-medium tracking-[0.22em] text-[#cfc4de] uppercase">
              The human behind the pixels
            </span>
          </div>

          {/* "Release the magic" Pill Button */}
          <button
            type="button"
            onClick={handleReleaseMagic}
            className="absolute -bottom-3 left-1/2 z-30 inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-[#e6dcf8]/90 px-5 py-2.5 text-[12px] font-semibold text-[#2d1e42] backdrop-blur-md shadow-[0_8px_30px_rgba(198,171,255,0.35)] transition-all hover:scale-105 hover:bg-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#5b52f5]" />
            <span>{magicActive ? "Magic active" : "Release the magic"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}