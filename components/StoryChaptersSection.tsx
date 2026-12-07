"use client";

import { ArrowUpRight } from "lucide-react";

interface StoryChaptersSectionProps {
  /** Opacity of chapters 01, 02, 03 (driven by HeroExperience's timeline) */
  opacities: [number, number, number];
  shifts?: [number, number, number];
  /** Chapter highlighted in the bottom tracker */
  activeIdx: number;
  /** Bottom tracker visibility */
  barOpacity: number;
  /** Fill (0–1) of the two connector lines between 01→02 and 02→03 */
  segmentFill: number[];
}

export const CHAPTERS = [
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

export default function StoryChaptersSection({
  opacities,
  shifts,
  activeIdx,
  barOpacity,
  segmentFill,
}: StoryChaptersSectionProps) {
  return (
    <>
      {/* Right-column chapter copy */}
      <div
        id="human-by-design"
        className="pointer-events-none absolute inset-y-0 right-6 left-6 z-20 flex flex-col justify-center pt-10 md:left-auto md:right-12 md:w-[44%]"
      >
        <div className="relative min-h-[340px]">
          {CHAPTERS.map((ch, idx) => {
            const op = opacities[idx];
            const shiftY = shifts ? shifts[idx] : (1 - op) * 24;

            return (
              <section
                key={ch.num}
                aria-hidden={op < 0.2}
                style={{
                  opacity: op,
                  visibility: op < 0.01 ? "hidden" : "visible",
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
                    className="mt-8 inline-flex w-fit items-center gap-2 text-[14px] font-medium text-[#d3bfff] transition-colors hover:text-white"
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

      {/* Bottom story progress tracker */}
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
                  activeIdx === idx ? "font-semibold text-[#f4effa]" : "text-[#6e5f85]"
                }`}
              >
                {ch.num}
              </span>
              {idx < CHAPTERS.length - 1 && (
                <span className="relative block h-px w-8 overflow-hidden bg-white/15">
                  <span
                    className="block h-full origin-left bg-[#d3bfff]"
                    style={{ transform: `scaleX(${segmentFill[idx] ?? 0})` }}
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