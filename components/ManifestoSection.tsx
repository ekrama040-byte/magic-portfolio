"use client";

import { useEffect, useRef, useState } from "react";

interface ManifestoSectionProps {
  onProgressChange?: (progress: number) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sineInOut = (t: number) => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;

// Exact hero-dark (#1c142c) -> manifesto blush-cream (#f7eced) interpolation
function interpolateBg(t: number) {
  const r = Math.round(lerp(28, 247, t));
  const g = Math.round(lerp(20, 236, t));
  const b = Math.round(lerp(44, 237, t));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function ManifestoSection({
  onProgressChange,
}: ManifestoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mix, setMix] = useState(0);
  const [typeProgress, setTypeProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setMix(1);
      setTypeProgress(1);
      onProgressChange?.(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      // Matches reference atmosphere trigger: top 90% -> top 20% with sine.inOut
      const rawBg = clamp01((0.9 * vh - rect.top) / (0.7 * vh));
      const bgMix = sineInOut(rawBg);

      // Matches reference scroll-type reveal: top 85% -> bottom 55%
      const rawType = clamp01((0.85 * vh - rect.top) / Math.max(1, 0.55 * vh));

      setMix(bgMix);
      setTypeProgress(rawType);
      onProgressChange?.(bgMix);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onProgressChange]);

  // Progressive word opacity (0.18 -> 1) matching data-scroll-type
  const wordOpacity = (index: number, total = 7) => {
    const start = (index / total) * 0.65;
    const end = start + 0.35;
    const local = clamp01((typeProgress - start) / (end - start));
    return 0.18 + 0.82 * local;
  };

  const revealOpacity = clamp01((mix - 0.12) / 0.55);
  const revealY = lerp(24, 0, revealOpacity);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      data-manifesto="true"
      style={{ backgroundColor: interpolateBg(mix) }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-[6%] py-[82px] text-center md:py-[132px]"
    >
      {/* Subtle soft glow matching --journey-glow (#e7bcdb) */}
      <div
        aria-hidden="true"
        style={{ opacity: mix * 0.45 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(231,188,219,0.55),transparent_62%)]"
      />

      <div
        style={{
          opacity: revealOpacity,
          transform: `translate3d(0, ${revealY}px, 0)`,
        }}
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center will-change-transform"
      >
        {/* Eyebrow */}
        <p className="text-[7px] font-medium tracking-[0.08em] text-[#806479] uppercase md:text-[9px] md:tracking-[0.14em]">
          GOOD DESIGN MAKES SENSE. GREAT DESIGN MAKES YOU FEEL.
        </p>
         
        {/* Main Statement */}
        <h2 data-kinetic="true" data-scroll-type="true" className="mt-[25px] font-sans text-[8.2vw] leading-[1.25] font-normal tracking-[-0.05em] text-[#39273d] md:mt-[36px] md:text-[clamp(36px,4.5vw,78px)] md:leading-[1.17]">
          <span style={{ opacity: wordOpacity(0) }}>Equal </span>
          <span style={{ opacity: wordOpacity(1) }}>parts </span>
          <span
            style={{ opacity: wordOpacity(2) }}
            className="font-serif italic text-[#6741b6]"
          >
            intention,
          </span>
          <br />
          <span style={{ opacity: wordOpacity(3) }}>intuition </span>

          {/* Exact inline anchor slot where StarCompanion lands */}
          <span
            data-manifesto-star="true"
            data-journey-anchor="manifesto"
            aria-hidden="true"
            className="mx-[0.04em] inline-flex h-[0.7em] w-[0.7em] align-middle"
          />

          <span style={{ opacity: wordOpacity(4) }}> &amp; </span>
          <span style={{ opacity: wordOpacity(5) }}>a little</span>
          <br className="md:hidden" />{" "}
          <span
            style={{ opacity: wordOpacity(6) }}
            className="font-serif italic text-[#6741b6]"
          >
            unexpected.
          </span>
        </h2>

        {/* Supporting Note */}
        <p className="mt-[25px] text-[11px] leading-[1.7] text-[#806479] md:mt-[32px] md:text-[13px]">
          From the first idea to the tiniest interaction.
          <br />
          I design it. I build it. I make it feel right.
        </p>
      </div>
    </section>
  );
}