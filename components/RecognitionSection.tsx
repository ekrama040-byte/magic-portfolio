"use client";

import { ArrowUpRight } from "lucide-react";

interface RecognitionItem {
  id: string;
  organization: string;
  project: string;
  label: string;
  date: string;
  dateLabel: string;
  projectUrl: string;
}

const RECOGNITION_ITEMS: RecognitionItem[] = [
  {
    id: "gsap-showcase",
    organization: "GSAP",
    project: "Maryl Gonzalez — Portfolio",
    label: "Selected for GSAP Showcase",
    date: "2026-10-26",
    dateLabel: "October 2026",
    projectUrl: "https://gsap.com/showcase/",
  },
  {
    id: "awwwards-nominee",
    organization: "Awwwards",
    project: "Maryl Gonzalez — Portfolio",
    label: "Awwwards Nominee",
    date: "2026-11-06",
    dateLabel: "November 2026",
    projectUrl: "https://www.awwwards.com/sites/maryl-gonzalez-portfolio",
  },
];

export default function RecognitionSection() {
  return (
    <section
      id="recognition"
      aria-labelledby="recognition-title"
      className="relative w-full bg-[#e3f1e9] px-[6%] py-[72px] text-[#283c38] md:px-[5.5%] md:py-[112px]"
    >
      {/* Subtle mint ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_35%,rgba(168,221,208,0.42),transparent_60%)]"
      />

      <div className="relative z-10 grid grid-cols-1 items-start gap-y-[44px] md:grid-cols-12 md:gap-x-[4vw]">
        {/* Left Column: Heading & Intro */}
        <div className="md:col-span-5">
          <p className="mb-[12px] text-[7px] font-medium tracking-[0.14em] text-[#58766d] uppercase md:text-[9px]">
            RECOGNITION / 2026
          </p>

          <h2
            id="recognition-title"
            className="text-[9.5vw] leading-[1.08] font-normal tracking-[-0.05em] text-[#283c38] md:text-[clamp(42px,3.8vw,62px)]"
          >
            A little magic,
            <br />
            <em className="font-serif italic text-[#493be5]">noticed.</em>
          </h2>

          <p className="mt-[22px] max-w-[330px] text-[11px] leading-[1.7] text-[#58766d] md:mt-[26px] md:text-[13px]">
            Thoughtfully designed. Independently built. Recognized by the
            creative web community.
          </p>
        </div>

        {/* Right Column: Recognition Records */}
        <div className="md:col-span-7 md:pt-[4px]">
          <p className="mb-[18px] text-[7px] font-medium tracking-[0.14em] text-[#58766d] uppercase md:text-[9px]">
            MARYL GONZALEZ — PORTFOLIO
          </p>

          <ul className="divide-y divide-[#283c38]/15 border-y border-[#283c38]/15">
            {RECOGNITION_ITEMS.map((item) => (
              <li key={item.id} className="py-[28px] md:py-[36px]">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[28px] leading-tight font-normal tracking-[-0.035em] text-[#283c38] md:text-[36px]">
                    {item.organization}
                  </h3>
                  <time
                    dateTime={item.date}
                    className="text-[10px] text-[#58766d] md:text-[12px]"
                  >
                    {item.dateLabel}
                  </time>
                </div>

                <a
                  href={item.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.label} — ${item.project} (opens in a new tab)`}
                  className="group mt-[14px] inline-flex items-center gap-[12px] text-[12px] text-[#283c38] transition-colors hover:text-[#493be5] md:text-[13px]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}