"use client";

interface HumanByDesignSectionProps {
  progress: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function HumanByDesignSection({
  progress,
}: HumanByDesignSectionProps) {
  const reveal = smoothstep(0.62, 0.94, progress);
  const shiftY = (1 - reveal) * 28;

  return (
    <section
      id="human-by-design"
      aria-labelledby="human-by-design-title"
      className="absolute inset-y-0 right-6 left-6 z-20 flex flex-col justify-center pt-16 md:left-auto md:right-12 md:w-[44%] will-change-transform"
      style={{
        opacity: reveal,
        transform: `translate3d(0, ${shiftY}px, 0)`,
        pointerEvents: reveal > 0.35 ? "auto" : "none",
      }}
    >
      <span className="mb-5 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
        THE HUMAN · IT STARTED AT FOURTEEN
      </span>

      <h2
        id="human-by-design-title"
        className="font-magic text-[clamp(3rem,5.6vw,5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-[#f5f0fa]"
      >
        <span className="block">Human by</span>
        <em className="block font-semibold italic text-[#d3bfff]">design.</em>
      </h2>

      <p className="mt-6 max-w-[460px] text-[15px] leading-[1.7] text-[#bfb3cf]">
        I built my first websites at fourteen, captivated by the magic of Flash
        sites and their incredible effects. They sparked a curiosity I still
        follow today: what happens when technology meets creativity?
      </p>
    </section>
  );
}