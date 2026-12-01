"use client";

import { useRef, useState } from "react";

interface MagicTextProps {
  text: string;
  isPlaying: boolean;
  className?: string;
}

interface CharStyle {
  y: number;
  rotate: number;
  scale: number;
  intensity: number;
}

const DEFAULT_CHAR: CharStyle = { y: 0, rotate: 0, scale: 1, intensity: 0 };

export default function MagicText({
  text,
  isPlaying,
  className = "",
}: MagicTextProps) {
  const chars = Array.from(text);
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [styles, setStyles] = useState<CharStyle[]>(() =>
    chars.map(() => DEFAULT_CHAR)
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (!isPlaying) return;

    const mx = e.clientX;
    const my = e.clientY;
    const radius = 125;

    const next = chars.map((ch, idx) => {
      if (ch === " ") return DEFAULT_CHAR;
      const el = spanRefs.current[idx];
      if (!el) return DEFAULT_CHAR;

      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - mx;
      const dy = cy - my;
      const dist = Math.hypot(dx, dy);

      if (dist >= radius) return DEFAULT_CHAR;

      // Smooth cosine falloff so neighboring letters form a fluid wave
      const falloff = Math.cos((dist / radius) * (Math.PI / 2));
      const power = falloff * falloff;

      // Alternate tilt subtly while pushing letters outward from cursor
      const dir = dx >= 0 ? 1 : -1;
      return {
        y: -14 * power,
        rotate: dir * 11 * power,
        scale: 1 + 0.08 * power,
        intensity: power,
      };
    });

    setStyles(next);
  };

  const handleMouseLeave = () => {
    setStyles(chars.map(() => DEFAULT_CHAR));
  };

  return (
    <span
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block cursor-default select-none ${className}`}
    >
      {chars.map((char, idx) => {
        const s = isPlaying ? styles[idx] ?? DEFAULT_CHAR : DEFAULT_CHAR;

        // Blend from #d3bfff (soft lavender) toward #7c6bff (vivid indigo-violet)
        const r = Math.round(211 + (124 - 211) * s.intensity);
        const g = Math.round(191 + (107 - 191) * s.intensity);
        const b = 255;

        return (
          <span
            key={idx}
            ref={(el) => {
              spanRefs.current[idx] = el;
            }}
            style={{
              display: "inline-block",
              whiteSpace: char === " " ? "pre" : "normal",
              transform: `translate3d(0, ${s.y.toFixed(2)}px, 0) rotate(${s.rotate.toFixed(
                2
              )}deg) scale(${s.scale.toFixed(3)})`,
              color: `rgb(${r}, ${g}, ${b})`,
              textShadow:
                s.intensity > 0.05
                  ? `0 0 ${Math.round(22 * s.intensity)}px rgba(124, 107, 255, ${(
                      0.75 * s.intensity
                    ).toFixed(2)})`
                  : "none",
              transition:
                "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms ease, text-shadow 220ms ease",
              willChange: "transform",
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}