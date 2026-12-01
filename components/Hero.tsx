"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, Sparkles } from "lucide-react";

export default function Hero() {
  const [magicActive, setMagicActive] = useState(false);

  return (
    <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1440px] flex-col justify-between px-6 pt-10 pb-12 md:px-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-0">
      {/* Subtle ambient background glow */}
      <div
        className="pointer-events-none absolute top-1/2 right-[15%] -z-10 h-[520px] w-[520px] -translate-y-1/2 rounded-full opacity-35 blur-[130px] transition-all duration-700"
        style={{
          background: magicActive
            ? "radial-gradient(circle, rgba(167,139,250,0.65) 0%, rgba(94,234,212,0.45) 55%, transparent 75%)"
            : "radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(45,212,191,0.18) 60%, transparent 75%)",
        }}
      />

      {/* LEFT COLUMN: Eyebrow, Display Headline, Subcopy + Explore CTA */}
      <div className="relative z-20 flex flex-col justify-between lg:col-span-7 lg:py-12">
        {/* Eyebrow */}
        <div className="mb-8 flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6155f5] shadow-[0_0_8px_#6155f5]" />
          <span>Maryl Gonzalez</span>
          <span className="inline-block h-px w-4 bg-white/25" />
          <span>Design Technologist</span>
        </div>

        {/* Display Headline */}
        <div className="relative">
          <h1 className="font-magic text-[clamp(3.2rem,6.8vw,6.2rem)] leading-[0.98] font-bold tracking-[-0.025em]">
            <span className="block text-[#f5f0fa]">Thoughtful</span>
            <span className="relative inline-block text-[#f5f0fa]">
              by design.
              {/* Floating indigo accent dot to the right of "by design." */}
              <span className="hidden md:inline-block absolute -right-24 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#5b52f5] shadow-[0_0_12px_rgba(91,82,245,0.8)]" />
            </span>
            <span className="mt-1 block pl-6 sm:pl-14 md:pl-20 italic font-semibold text-[#d3bfff]">
              A little magic.
            </span>
          </h1>
        </div>

        {/* Bottom subcopy + Explore button */}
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

      {/* RIGHT COLUMN: Circular Portrait, Concentric Rings, Ribbons & Badges */}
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

          {/* Main Circular Portrait Container */}
          <div className="relative h-full w-full overflow-hidden rounded-full border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
            <Image
              src="/profile.png"
              alt="Maryl Gonzalez, illuminated by violet and mint reflections"
              fill
              priority
              sizes="(max-width: 768px) 340px, 510px"
              className={`object-cover object-center transition-transform duration-700 ${
                magicActive ? "scale-105 saturate-125" : "scale-100"
              }`}
            />

            {/* Optional interactive prism overlay when "Release the magic" is toggled */}
            <div
              className={`pointer-events-none absolute inset-0 transition-opacity duration-700 mix-blend-screen ${
                magicActive ? "opacity-75" : "opacity-0"
              }`}
              style={{
                background:
                  "linear-gradient(125deg, rgba(167,139,250,0.45) 0%, rgba(94,234,212,0.4) 45%, rgba(244,114,182,0.25) 100%)",
              }}
            />
          </div>

          {/* Glossy Iridescent Ribbon Arc + 4-Point Ringed Sparkle (Top-Right) */}
          <svg
            viewBox="0 0 560 560"
            className="pointer-events-none absolute -inset-6 z-20 h-[calc(100%+3rem)] w-[calc(100%+3rem)] animate-float-slow"
            fill="none"
          >
            <defs>
              <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b8b5ff" />
                <stop offset="45%" stopColor="#ffffff" />
                <stop offset="80%" stopColor="#d8c3ff" />
                <stop offset="100%" stopColor="#9482e8" />
              </linearGradient>
              <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#d6c2ff" />
                <stop offset="100%" stopColor="#9c83f5" />
              </linearGradient>
            </defs>

            {/* Thick sweeping iridescent arc around top-right rim */}
            <path
              d="M 225 46 A 245 245 0 0 1 516 285"
              stroke="url(#ribbonGrad)"
              strokeWidth="26"
              strokeLinecap="butt"
              opacity="0.95"
            />

            {/* Orbit halo ring around the 4-point star */}
            <ellipse
              cx="458"
              cy="128"
              rx="52"
              ry="20"
              transform="rotate(-22 458 128)"
              stroke="#e9dcff"
              strokeWidth="2.5"
              opacity="0.9"
            />

            {/* 4-point glossy sparkle star */}
            <path
              d="M458 76 C462 110 474 122 508 128 C474 134 462 146 458 180 C454 146 442 134 408 128 C442 122 454 110 458 76 Z"
              fill="url(#starGrad)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>

          {/* Glossy Mint Pearl Sphere (Bottom-Left of Portrait) */}
          <div
            className="pointer-events-none absolute bottom-[12%] -left-5 z-20 h-12 w-12 rounded-full animate-float-pearl shadow-[0_10px_28px_rgba(125,245,220,0.35)]"
            style={{
              background:
                "radial-gradient(circle at 32% 30%, #ffffff 0%, #d8fff6 28%, #9ce8dc 62%, #4a787e 100%)",
            }}
          />

          {/* Vertical Pill Label on Far Right Edge */}
          <div className="hidden sm:flex absolute right-0 top-[62%] z-30 -translate-y-1/2 translate-x-3 flex-col items-center gap-2 rounded-full border border-white/10 bg-[#2a1d3a]/90 px-2 py-4 backdrop-blur-md shadow-lg">
            <span className="text-[10px] text-[#d3bfff]">✦</span>
            <span className="[writing-mode:vertical-rl] text-[9px] font-medium tracking-[0.22em] text-[#cfc4de] uppercase">
              The human behind the pixels
            </span>
          </div>

          {/* "Release the magic" Pill Button (Bottom Center of Portrait) */}
          <button
            type="button"
            onClick={() => setMagicActive((prev) => !prev)}
            className="absolute -bottom-3 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/40 bg-[#e6dcf8]/90 px-5 py-2.5 text-[12px] font-semibold text-[#2d1e42] backdrop-blur-md shadow-[0_8px_30px_rgba(198,171,255,0.35)] transition-all hover:scale-105 hover:bg-white cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#5b52f5]" />
            <span>{magicActive ? "Magic released" : "Release the magic"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}