"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function IntentionSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const starRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const star = starRef.current;
    if (!section || !star) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Gentle continuous rock, scale pulse, and float on the inline star
      gsap.to(star, {
        rotation: 16,
        scale: 1.12,
        y: -4,
        duration: 2.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      // Subtle scroll-linked drift & reveal as the section enters view
      gsap.fromTo(
        section.querySelectorAll("[data-reveal]"),
        { y: 24, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            end: "top 35%",
            scrub: 0.8,
          },
        }
      );

      gsap.to(star, {
        y: -18,
        rotation: 28,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="intention-heading"
      className="relative flex min-h-[75vh] w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center"
      style={{
        background:
          "linear-gradient(180deg, #cfc5e8 0%, #e7dce8 52%, #efe3e4 100%)",
      }}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6">
        <p
          data-reveal
          className="text-[11px] font-medium tracking-[0.18em] text-[#6d647a] uppercase"
        >
          Good design makes sense. Great design makes you feel.
        </p>

        <h2
          id="intention-heading"
          data-reveal
          className="font-serif text-4xl leading-[1.15] font-normal tracking-[-0.02em] text-[#5c498e] sm:text-6xl md:text-[64px]"
        >
          <span>Equal parts </span>
          <em className="italic">intention,</em>
          <br />
          <em className="italic">intuition</em>
          <svg
            ref={starRef}
            viewBox="0 0 32 32"
            aria-hidden="true"
            className="mx-3 inline-block h-8 w-8 -translate-y-1 text-[#b5a7f5] drop-shadow-[0_2px_10px_rgba(124,99,224,0.35)] will-change-transform sm:h-10 sm:w-10"
          >
            <path
              fill="currentColor"
              d="M16 1C17.4 10.6 21.4 14.6 31 16C21.4 17.4 17.4 21.4 16 31C14.6 21.4 10.6 17.4 1 16C10.6 14.6 14.6 10.6 16 1Z"
            />
          </svg>
          <span> &amp; a little </span>
          <em className="italic">unexpected.</em>
        </h2>

        <p
          data-reveal
          className="mt-2 max-w-md text-sm leading-relaxed text-[#7c7388] sm:text-base"
        >
          From the first idea to the finest interaction.
          <br />
          I design it. I build it. I make it feel right.
        </p>
      </div>
    </section>
  );
}