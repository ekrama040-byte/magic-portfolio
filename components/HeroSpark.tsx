"use client";

import { useState } from "react";

export default function HeroSpark({ isPlaying }: { isPlaying: boolean }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0, spin: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!isPlaying) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt((prev) => ({
      ...prev,
      x: nx * 22,
      y: ny * 18,
    }));
  };

  return (
    <span
      data-hero-spark="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt((prev) => ({ ...prev, x: 0, y: 0 }))}
      onClick={() =>
        isPlaying && setTilt((prev) => ({ ...prev, spin: prev.spin + 90 }))
      }
      aria-hidden="true"
      className="absolute top-[88px] right-[3%] z-[1] block aspect-square w-[88px] cursor-pointer touch-pan-y select-none md:top-[25%] md:w-[clamp(220px,22vw,350px)]"
    >
      <span
        style={{
          transform: `translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(
            1
          )}px, 0) rotate(${(-12 + tilt.spin).toFixed(1)}deg)`,
          transition: "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className="relative block h-full w-full"
      >
        {/* Deep lilac offset shadow (5px 8px #a995c6) */}
        <svg
          viewBox="0 0 100 100"
          fill="currentColor"
          className="absolute inset-0 h-full w-full translate-x-[5px] translate-y-[8px] text-[#a995c6]/80"
        >
          <path d="M50 0C56 32 68 44 100 50C68 56 56 68 50 100C44 68 32 56 0 50C32 44 44 32 50 0Z" />
        </svg>

        {/* Soft highlight rim (2px 3px #ede6ff) */}
        <svg
          viewBox="0 0 100 100"
          fill="currentColor"
          className="absolute inset-0 h-full w-full translate-x-[2px] translate-y-[3px] text-[#ede6ff]"
        >
          <path d="M50 0C56 32 68 44 100 50C68 56 56 68 50 100C44 68 32 56 0 50C32 44 44 32 50 0Z" />
        </svg>

        {/* Main lavender 4-point star (#c9b7ff) */}
        <svg
          viewBox="0 0 100 100"
          fill="currentColor"
          className="relative h-full w-full text-[#c9b7ff] transition-transform duration-500 hover:scale-[1.04]"
        >
          <path d="M50 0C56 32 68 44 100 50C68 56 56 68 50 100C44 68 32 56 0 50C32 44 44 32 50 0Z" />
        </svg>
      </span>
    </span>
  );
}