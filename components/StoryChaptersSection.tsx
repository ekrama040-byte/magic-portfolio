"use client";

import { ArrowUpRight } from "lucide-react";

interface StoryChaptersSectionProps {
  heroProgress: number;  // 0 -> 1 as portrait glides from right to left
  storyProgress: number; // 0 -> 1 across Chapters 01, 02, and 03
}

const CHAPTERS = [
  {
    num: "01",
    label: "THE HUMAN · IT STARTED AT FOURTEEN",
    titleTop: "Human by",
    titleItalic: "design.",
    body: "I built my first websites at fourteen, captivated by the magic of Flash sites and their incredible effects. They sparked a curiosity I still follow today: what happens when technology meets creativity?",
  },
  {
    num: "02",
    label: "THE BUILDER · PROFESSIONAL WEB WORK SINCE 2013",
    titleTop: "Magic by",
    titleItalic: "code.",
    body: "13+ years shaping digital experiences. Today, I connect product design, AI, and creative development—from GardenSage and Plant Manager to the companies I’ve helped build.",
  },
  {
    num: "03",
    label: "THE CREATOR · LATTIA MEDIA & LATTIA MUSIC",
    titleTop: "More than",
    titleItalic: "pixels.",
    body: "I make documentaries and compose original music as an independent amateur producer and singer. Story, rhythm, and emotion find their way into everything I create.",
    cta: "Explore what I make",
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function StoryChaptersSection({
  heroProgress,
  storyProgress,
}: StoryChaptersSectionProps) {
  // Chapter 01 enters once portrait settles on left, then fades out cleanly before Stardust peaks
  const ch0In = smoothstep(0.68, 0.96, heroProgress);
  const ch0Out = 1 - smoothstep(0.12, 0.24, storyProgress);
  const ch0 = ch0In * ch0Out;

  // Chapter 02 fades in as Stardust organizes into the 3D Code Grid, then fades out before the Wave
  const ch1 =
    smoothstep(0.34, 0.46, storyProgress) *
    (1 - smoothstep(0.64, 0.74, storyProgress));

  // Chapter 03 fades in as the 3D Audio Wave forms
  const ch2 = smoothstep(0.78, 0.9, storyProgress);

  const opacities = [ch0, ch1, ch2];
  const activeIdx = storyProgress < 0.3 ? 0 : storyProgress < 0.72 ? 1 : 2;
  const barOpacity = smoothstep(0.72, 0.98, heroProgress);

  return (
    <>
      {/* Right-Column Chapter Copy */}
      <div
        id="human-by-design"
        className="pointer-events-none absolute inset-y-0 right-6 left-6 z-20 flex flex-col justify-center pt-10 md:left-auto md:right-12 md:w-[44%]"
      >
        <div className="relative min-h-[340px]">
          {CHAPTERS.map((ch, idx) => {
            const op = opacities[idx];
            const shiftY = (1 - op) * 24;

            return (
              <section
                key={ch.num}
                aria-hidden={op < 0.2}
                style={{
                  opacity: op,
                  transform: `translate3d(0, ${shiftY}px, 0)`,
                  pointerEvents: op > 0.35 ? "auto" : "none",
                }}
                className="absolute inset-0 flex flex-col justify-center will-change-transform"
              >
                <span className="mb-5 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
                  {ch.label}
                </span>

                <h2 className="font-magic text-[clamp(2.9rem,5.5vw,4.9rem)] leading-[1.02] font-bold tracking-[-0.02em] text-[#f5f0fa]">
                  <span className="block">{ch.titleTop}</span>
                  <em className="block font-semibold italic text-[#d3bfff]">
                    {ch.titleItalic}
                  </em>
                </h2>

                <p className="mt-6 max-w-[460px] text-[15px] leading-[1.7] text-[#bfb3cf]">
                  {ch.body}
                </p>

                {ch.cta && (
                  <a
                    href="#work"
                    className="mt-8 inline-flex w-fit items-center gap-2 text-[14px] font-medium text-[#d3bfff] hover:text-white transition-colors"
                  >
                    <span>{ch.cta}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* Bottom Story Progress Bar */}
      <div
        style={{ opacity: barOpacity }}
        className="pointer-events-none absolute right-6 bottom-8 left-6 z-20 mx-auto hidden max-w-[1440px] items-center justify-between md:flex md:px-12"
      >
        <span className="pl-44 text-[10px] font-medium tracking-[0.2em] text-[#8d7ea1] uppercase">
          A little of my story
        </span>

        <div className="flex items-center gap-4 text-[11px] font-medium tracking-[0.16em]">
          {CHAPTERS.map((ch, idx) => (
            <div key={ch.num} className="flex items-center gap-4">
              <span
                className={`transition-colors duration-300 ${
                  activeIdx === idx
                    ? "text-[#f4effa] font-semibold"
                    : "text-[#6e5f85]"
                }`}
              >
                {ch.num}
              </span>
              {idx < CHAPTERS.length - 1 && (
                <span className="relative block h-px w-8 overflow-hidden bg-white/15">
                  <span
                    className="block h-full bg-[#d3bfff] transition-transform duration-300 origin-left"
                    style={{
                      transform: `scaleX(${
                        activeIdx > idx
                          ? 1
                          : activeIdx === idx
                          ? clamp01((storyProgress - idx * 0.45) / 0.45)
                          : 0
                      })`,
                    }}
                  />
                </span>
              )}
            </div>
          ))}
        </div>

        <span className="pr-36 text-[10px] font-medium tracking-[0.2em] text-[#8d7ea1] uppercase">
          Scroll to unfold ↓
        </span>
      </div>
    </>
  );
}