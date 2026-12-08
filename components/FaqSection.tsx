"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do you offer custom design and development?",
    answer:
      "Yes. I design and build custom products end to end, from brand and UX/UI to a production-ready front-end. Because I pair with AI (Claude Code and Codex), I move from concept to shipped much faster than a traditional design-then-dev handoff.",
  },
  {
    question: "What kind of clients do you usually work with?",
    answer:
      "Founders, startups, and small teams who want something thoughtful and distinctive: SaaS products, brands, and e-commerce. Through The App Chefs I’ve partnered with everyone from early-stage founders to established brands.",
  },
  {
    question: "How do you usually start a new project?",
    answer:
      "We start with discovery: understanding your users, goals, and constraints. From there I frame a clear direction, then move into design, build, and launch, always in small, reviewable steps so you’re never in the dark.",
  },
  {
    question: "How do we communicate during the project?",
    answer:
      "Whatever works best for you, but I lean on an Agile rhythm with regular check-ins and shared progress, so feedback is easy and the work stays aligned with your vision.",
  },
  {
    question: "Can you help define the scope if I'm not sure what I need?",
    answer:
      "Absolutely. A lot of the value is in shaping the idea. If you’re unsure, we’ll talk it through and I’ll help turn a fuzzy concept into a clear, buildable plan.",
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Mint (#e3f1e9) -> Warm beige/parchment (#f6f0e6) matching the original FAQ atmosphere
function interpolateFaqBg(t: number) {
  const r = Math.round(lerp(227, 246, t));
  const g = Math.round(lerp(241, 240, t));
  const b = Math.round(lerp(233, 230, t));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndices, setOpenIndices] = useState<number[]>([]);
  const [scrollMix, setScrollMix] = useState(0);

  const hasAnyOpen = openIndices.length > 0;

  useEffect(() => {
    let rafId = 0;
    const updateBg = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = clamp01(
        (0.65 * vh - rect.top) / Math.max(1, rect.height * 0.7)
      );
      setScrollMix(progress);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateBg);
    };

    updateBg();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  // Immediately shift & lock to warm beige (#f6f0e6) when any "+" is opened,
  // or smoothly transition on scroll
  const activeBgMix = hasAnyOpen ? 1 : scrollMix;

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-labelledby="faq-title"
      style={{ backgroundColor: interpolateFaqBg(activeBgMix) }}
      className="relative w-full overflow-hidden px-[6%] py-[84px] text-[#29213a] transition-colors duration-500 ease-out md:px-[5.5%] md:py-[132px]"
    >
      {/* Soft center lavender glow seen behind the open FAQ list */}
      <div
        aria-hidden="true"
        style={{ opacity: hasAnyOpen ? 0.85 : activeBgMix * 0.6 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(226,204,246,0.55),transparent_62%)] transition-opacity duration-500"
      />

      <div className="relative z-10 mx-auto max-w-[1160px]">
        <p className="mb-[14px] text-[7px] font-medium tracking-[0.14em] text-[#7a6d62] uppercase md:text-[9px]">
          BEFORE WE BEGIN
        </p>

        <h2
          data-kinetic="true"
          id="faq-title"
          className="text-[9.5vw] leading-[1.08] font-normal tracking-[-0.05em] text-[#29213a] md:text-[clamp(42px,4.2vw,66px)]"
        >
          A little{" "}
          <em className="font-serif italic text-[#493be5]">clarity.</em>
        </h2>

        {/* Accordion List */}
        <div className="mt-[44px] divide-y divide-[#29213a]/14 border-y border-[#29213a]/14 md:mt-[56px]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndices.includes(idx);
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                  className="group flex w-full cursor-pointer items-center justify-between gap-6 py-[24px] text-left md:py-[30px]"
                >
                  <span className="text-[18px] leading-snug font-normal tracking-[-0.025em] text-[#29213a] transition-opacity duration-300 group-hover:opacity-75 md:text-[23px]">
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center text-[#29213a] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "rotate-45" : "group-hover:rotate-90"
                    }`}
                  >
                    <Plus className="h-[19px] w-[19px]" strokeWidth={1.4} />
                  </span>
                </button>

                {/* Smooth height & opacity transition */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[740px] pb-[28px] text-[13px] leading-[1.75] text-[#7b6d5e] md:pb-[34px] md:text-[14.5px]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA under FAQ */}
        <div className="mt-[28px] inline-block border-b border-[#29213a]/25 pb-[6px]">
          <Link
            href="#contact"
            className="group inline-flex items-center gap-[14px] text-[12px] font-medium text-[#29213a] transition-colors hover:text-[#493be5] md:text-[13px]"
          >
            <span>Have something else in mind? Let&rsquo;s talk</span>
            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}