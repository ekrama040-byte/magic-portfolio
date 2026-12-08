"use client";

import { useEffect, useRef, useState } from "react";

interface CapabilityItem {
  num: string;
  title: string;
  description: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    num: "01",
    title: "Think it through.",
    description: "Product strategy, user experience & design systems.",
  },
  {
    num: "02",
    title: "Make it distinct.",
    description: "Brand identity, art direction & interface design.",
  },
  {
    num: "03",
    title: "Bring it to life.",
    description: "Creative development, motion & interaction.",
  },
];

const STAR_PATH =
  "M60 37C64 52 68 56 83 60C68 64 64 68 60 83C56 68 52 64 37 60C52 56 56 52 60 37Z";

function CapabilityIcon({
  kind,
  active,
  isPlaying,
}: {
  kind: number;
  active: boolean;
  isPlaying: boolean;
}) {
  const ease = isPlaying
    ? "transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    : "";

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-[88px] w-[88px] overflow-visible md:h-[104px] md:w-[104px]"
    >
      {/* Soft ambient circular halo */}
      <circle
        cx="60"
        cy="60"
        r="48"
        className={`fill-[#9d8be0]/10 ${ease} ${
          active ? "scale-100 opacity-100" : "scale-90 opacity-60"
        }`}
        style={{ transformOrigin: "60px 60px" }}
      />

      {kind === 0 && (
        <>
          {/* Dashed orbit ring */}
          <circle
            cx="60"
            cy="60"
            r="38"
            stroke="#9a88cf"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="2 6"
          />

          {/* 3 curved connector lines */}
          <g stroke="#7c68cc" strokeWidth="1.4" strokeLinecap="round">
            <path
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={active ? 0 : 1}
              className={ease}
              d="M30 35Q31 58 60 60"
            />
            <path
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={active ? 0 : 1}
              className={ease}
              style={{ transitionDelay: "90ms" }}
              d="M91 37Q67 36 60 60"
            />
            <path
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={active ? 0 : 1}
              className={ease}
              style={{ transitionDelay: "180ms" }}
              d="M76 95Q91 73 60 60"
            />
          </g>

          {/* 3 satellite nodes */}
          <circle
            cx="30"
            cy="35"
            r="7"
            className={`fill-[#b7a6f8] stroke-[#5b46d9] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "30px 35px",
              transform: active ? "scale(1)" : "scale(0.65)",
            }}
          />
          <circle
            cx="91"
            cy="37"
            r="6"
            className={`fill-[#9be3d1] stroke-[#3a8f7b] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "91px 37px",
              transitionDelay: "90ms",
              transform: active ? "scale(1)" : "scale(0.65)",
            }}
          />
          <circle
            cx="76"
            cy="95"
            r="5"
            className={`fill-[#c5b7fa] stroke-[#5b46d9] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "76px 95px",
              transitionDelay: "180ms",
              transform: active ? "scale(1)" : "scale(0.65)",
            }}
          />

          {/* Central 4-point star */}
          <path
            d={STAR_PATH}
            className={`fill-[#9c88ef] stroke-[#493be5] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "60px 60px",
              transitionDelay: "140ms",
              transform: active
                ? "scale(1.06) rotate(0deg)"
                : "scale(0.75) rotate(-35deg)",
            }}
          />
        </>
      )}

      {kind === 1 && (
        <>
          {/* Back tilted card */}
          <g
            className={ease}
            style={{
              transformOrigin: "52.5px 52.5px",
              transform: active
                ? "translateX(0px) rotate(0deg)"
                : "translateX(-5px) rotate(-18deg)",
            }}
          >
            <rect
              x="23"
              y="23"
              width="59"
              height="59"
              rx="15"
              transform="rotate(-15 52.5 52.5)"
              className="fill-[#9be3d1]/55 stroke-[#479c88] stroke-[1.3]"
            />
          </g>

          {/* Front tilted card */}
          <g
            className={ease}
            style={{
              transformOrigin: "67.5px 67.5px",
              transitionDelay: "80ms",
              transform: active
                ? "translateX(0px) rotate(0deg)"
                : "translateX(5px) rotate(22deg)",
            }}
          >
            <rect
              x="38"
              y="38"
              width="59"
              height="59"
              rx="15"
              transform="rotate(15 67.5 67.5)"
              className="fill-[#dcd3ff]/80 stroke-[#5b46d9] stroke-[1.3]"
            />
          </g>

          {/* Corner viewfinder brackets */}
          <path
            d="M15 23V15H23M97 105H105V97"
            stroke="#7c68cc"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Central 4-point star */}
          <path
            d={STAR_PATH}
            className={`fill-[#9c88ef] stroke-[#493be5] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "60px 60px",
              transitionDelay: "160ms",
              transform: active
                ? "scale(1.08) rotate(0deg)"
                : "scale(0.7) rotate(-45deg)",
            }}
          />
        </>
      )}

      {kind === 2 && (
        <>
          {/* Orbital arcs */}
          <path
            d="M27 92C51 108 83 97 96 73M23 45C33 19 61 14 82 26"
            stroke="#7c68cc"
            strokeOpacity="0.55"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Left & right code brackets < > */}
          <path
            d="M32 43L17 60L32 77"
            stroke="#493be5"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={ease}
            style={{
              transform: active ? "translateX(0px)" : "translateX(7px)",
            }}
          />
          <path
            d="M88 43L103 60L88 77"
            stroke="#493be5"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={ease}
            style={{
              transform: active ? "translateX(0px)" : "translateX(-7px)",
            }}
          />

          {/* Central 4-point star */}
          <path
            d={STAR_PATH}
            className={`fill-[#9c88ef] stroke-[#493be5] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "60px 60px",
              transitionDelay: "100ms",
              transform: active
                ? "scale(1.06) rotate(0deg)"
                : "scale(0.6) rotate(-90deg)",
            }}
          />

          {/* 2 satellite dots */}
          <circle
            cx="83"
            cy="26"
            r="5"
            className={`fill-[#89dec9] stroke-[#3a8f7b] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "83px 26px",
              transitionDelay: "180ms",
              transform: active ? "scale(1)" : "scale(0)",
            }}
          />
          <circle
            cx="36"
            cy="96"
            r="3.5"
            className={`fill-[#b7a6f8] stroke-[#5b46d9] stroke-[1.3] ${ease}`}
            style={{
              transformOrigin: "36px 96px",
              transitionDelay: "240ms",
              transform: active ? "scale(1)" : "scale(0)",
            }}
          />
        </>
      )}
    </svg>
  );
}

export default function CapabilitiesSection({
  isPlaying,
}: {
  isPlaying: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      data-capabilities="true"
      aria-label="What I bring to a project"
      className="relative w-full bg-[#e3f1e9] px-[6%] pt-[36px] pb-[96px] text-[#283c38] md:px-[5.5%] md:pt-[56px] md:pb-[140px]"
    >
      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 gap-y-[48px] md:grid-cols-3 md:gap-x-[4vw]">
        {CAPABILITIES.map((item, idx) => {
          const isActive = inView || hoveredIdx === idx;
          return (
            <div
              key={item.num}
              data-capability={item.num}
              onPointerEnter={() => setHoveredIdx(idx)}
              onPointerLeave={() => setHoveredIdx(null)}
              className="group border-t border-[#283c38]/12 pt-[26px] transition-colors duration-300 hover:border-[#493be5]/40"
            >
              <div className="mb-[34px] flex items-start justify-between">
                <CapabilityIcon
                  kind={idx}
                  active={isActive}
                  isPlaying={isPlaying}
                />
                <span className="font-serif text-[12px] italic text-[#58766d] transition-colors duration-300 group-hover:text-[#493be5]">
                  {item.num} /
                </span>
              </div>

              <h3 data-kinetic="true" className="text-[28px] leading-[1.15] font-normal tracking-[-0.04em] text-[#283c38] transition-colors duration-300 group-hover:text-[#493be5] md:text-[clamp(28px,2.4vw,38px)]">
                {item.title}
              </h3>

              <p className="mt-[14px] max-w-[310px] text-[12px] leading-[1.7] text-[#58766d] md:text-[13px]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}