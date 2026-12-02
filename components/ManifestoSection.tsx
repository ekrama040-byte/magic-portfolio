"use client";

import { useEffect, useRef, useState } from "react";

interface ManifestoSectionProps {
  onProgressChange?: (progress: number) => void; // 0 = dark story, 1 = settled manifesto
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Dark cosmic violet (#191225) -> soft blush-cream (#efe3e5) matching the video
function interpolateManifestoBg(t: number) {
  const r = Math.round(lerp(25, 239, t));
  const g = Math.round(lerp(18, 227, t));
  const b = Math.round(lerp(37, 229, t));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function ManifestoSection({
  onProgressChange,
}: ManifestoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mix, setMix] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      // Begins shifting as the bottom section rises up and settles once centered
      const progress = smoothstep(vh * 0.92, vh * 0.22, rect.top);
      setMix(progress);
      onProgressChange?.(progress);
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

  // Subtle text reveal as the section arrives
  const textOpacity = smoothstep(0.18, 0.78, mix);
  const textY = lerp(18, 0, smoothstep(0.18, 0.85, mix));

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      style={{ backgroundColor: interpolateManifestoBg(mix) }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-28"
    >
      <div
        style={{
          opacity: textOpacity,
          transform: `translate3d(0, ${textY}px, 0)`,
        }}
        className="mx-auto flex max-w-5xl flex-col items-center text-center will-change-transform"
      >
        <p className="mb-8 text-[10px] font-medium tracking-[0.22em] text-[#7c6e8f] uppercase">
          GOOD DESIGN MAKES SENSE. GREAT DESIGN MAKES YOU FEEL.
        </p>

        <h2 className="font-serif text-4xl leading-[1.12] font-semibold tracking-[-0.02em] text-[#221731] sm:text-6xl md:text-[72px]">
          Equal parts{" "}
          <span className="font-normal italic text-[#5b3fd9]">intention,</span>
          <br />
          <span className="inline-block pr-12 sm:pr-20">intuition</span>{" "}
          <span className="font-normal italic text-[#221731]">&amp; a little</span>{" "}
          <span className="font-normal italic text-[#5b3fd9]">unexpected.</span>
        </h2>

        <p className="mt-8 max-w-md text-xs leading-relaxed text-[#7e728d] sm:text-sm">
          From the first idea to the tiniest interaction,
          <br />
          I design it, I build it, I make it feel right.
        </p>
      </div>
    </section>
  );
}