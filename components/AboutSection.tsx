"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative w-full bg-[#e3f1e9] px-[6%] py-[84px] text-[#283c38] md:px-[5.5%] md:py-[128px]"
    >
      {/* Soft mint ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_32%_48%,rgba(168,221,208,0.42),transparent_60%)]"
      />

      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-y-[64px] md:grid-cols-12 md:gap-x-[5vw]">
        {/* Left Column: Arched Constellation Portrait + Overlapping Yellow Note */}
        <div className="relative mx-auto w-full max-w-[430px] md:col-span-6 md:max-w-[470px]">
          <div
            data-about-visual="true"
            data-cursor="A CLOSER LOOK"
            className="group relative aspect-[4/4.85] w-full -rotate-[5deg] overflow-hidden rounded-t-[240px] rounded-b-[6px] bg-[#160f24] shadow-[0_24px_60px_rgba(32,22,44,0.16)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-rotate-[3.5deg]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/profile_3.png"
              alt="Maryl Gonzalez"
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
            />
          </div>

          {/* Overlapping Yellow Sticky Badge + Companion Star Anchor */}
          <div className="relative z-20 -mt-[46px] ml-auto w-[210px] rotate-[3deg] rounded-[2px] bg-[#f6df98] px-[24px] py-[20px] text-[#3c3422] shadow-[0_14px_34px_rgba(40,60,56,0.12)] md:-mr-[18px] md:-mt-[54px] md:w-[235px] md:px-[28px] md:py-[24px]">
            {/* Anchor point where StarCompanion shrinks & docks as you scroll */}
            <span
              data-journey-anchor="about"
              aria-hidden="true"
              className="pointer-events-none absolute -top-[22px] left-[22px] inline-block h-[42px] w-[42px]"
            />

            <span className="block text-[11px] leading-[1.55] font-normal tracking-[-0.01em] md:text-[12px]">
              A curious mind.
              <br />A hands-on maker.
            </span>
          </div>

          <span className="mt-[22px] block text-center text-[7px] font-medium tracking-[0.16em] text-[#58766d] uppercase md:text-left md:text-[8px]">
            DESIGNED WITH INTENTION. BUILT BY MARYL.
          </span>
        </div>

        {/* Right Column: Editorial Bio Copy */}
        <div className="md:col-span-6 md:pl-[1vw]">
          <p className="mb-[14px] text-[7px] font-medium tracking-[0.14em] text-[#58766d] uppercase md:text-[9px]">
            02 / THE PERSON BEHIND THE MAGIC
          </p>

          <h2
            data-kinetic="true"
            id="about-title"
            className="text-[9vw] leading-[1.12] font-normal tracking-[-0.05em] text-[#283c38] md:text-[clamp(38px,3.6vw,58px)]"
          >
            A designer&rsquo;s eye.
            <br />A builder&rsquo;s mind.
            <br />
            <em className="font-serif italic text-[#493be5]">A curious soul.</em>
          </h2>

          <p className="mt-[26px] max-w-[430px] text-[12px] leading-[1.75] text-[#455e57] md:text-[14px]">
            I&rsquo;m Maryl, a design engineer connecting product design,
            branding, and creative development.
          </p>

          <p className="mt-[18px] max-w-[445px] text-[12px] leading-[1.75] text-[#455e57] md:text-[14px]">
            For 13+ years, I&rsquo;ve shaped digital experiences, founded
            Talexa, and co-founded The App Chefs. Today, I bring that same care
            to how things look, work, and move.
          </p>

          <div className="mt-[34px] flex items-center justify-between gap-6 border-t border-[#283c38]/12 pt-[20px] text-[12px] md:max-w-[445px] md:text-[13px]">
            <Link
              href="#about-story"
              className="group inline-flex items-center gap-[14px] font-medium text-[#283c38] transition-colors hover:text-[#493be5]"
            >
              <span>My story, talks &amp; credentials</span>
              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <a
              href="https://www.linkedin.com/in/marylgonzalez"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Maryl on LinkedIn"
              className="font-serif text-[15px] italic text-[#493be5] transition-opacity hover:opacity-75"
            >
              in ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}