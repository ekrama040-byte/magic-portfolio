"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Check, Copy } from "lucide-react";

function KineticText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wIdx) => (
        <span
          key={wIdx}
          className={`inline-block ${
            wIdx < words.length - 1 ? "mr-[0.24em]" : ""
          } ${className}`}
        >
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={cIdx}
              className="footer-magic-letter relative inline-block will-change-transform"
              aria-hidden="true"
            >
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

export default function ContactFooter({
  isPlaying,
}: {
  isPlaying: boolean;
}) {
  const titleRef = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState(false);
  const [year, setYear] = useState(2026);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Self-contained kinetic letter wave hover effect (works on every page)
  useEffect(() => {
    const el = titleRef.current;
    if (!el || !isPlaying) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars = Array.from(
      el.querySelectorAll<HTMLElement>(".footer-magic-letter")
    );
    if (!chars.length) return;

    let centers: number[] = [];

    const onEnter = () => {
      centers = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    const onMove = (e: PointerEvent) => {
      chars.forEach((c, i) => {
        const dx = e.clientX - centers[i];
        const a = Math.exp(-(dx * dx) / 10000);
        gsap.to(c, {
          y: -(19 * a),
          rotation: a * dx * 0.08,
          color: a > 0.5 ? "#8170df" : "",
          duration: 0.55,
          ease: "power3.out",
          overwrite: true,
        });
      });
    };

    const onLeave = () => {
      gsap.to(chars, {
        y: 0,
        rotation: 0,
        clearProps: "color",
        duration: 0.8,
        ease: "elastic.out(1, 0.5)",
        overwrite: true,
      });
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(chars);
      gsap.set(chars, { clearProps: "transform,color" });
    };
  }, [isPlaying]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("maryl@theappchefs.com");
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = "mailto:maryl@theappchefs.com";
    }
  };

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: isPlaying ? "smooth" : "instant" });
  };

  return (
    <footer
      id="contact"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#f6f0e6] via-[#f5ecea] to-[#f2e8eb] px-[6%] pt-[72px] pb-[32px] text-[#29213a] md:px-[5.5%] md:pt-[110px] md:pb-[38px]"
    >
      {/* Soft lavender-blush ambient halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_52%,rgba(216,192,248,0.42),transparent_56%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px]">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-[7px] font-medium tracking-[0.14em] text-[#78638a] uppercase md:text-[9px]">
          <p>HAVE SOMETHING IN MIND?</p>
          <span>GOOD THINGS START WITH A CONVERSATION.</span>
        </div>

        {/* Display Headline with Kinetic Wave + Companion Star Target */}
        <div className="relative mt-[36px] flex flex-col justify-between gap-8 md:mt-[54px] md:flex-row md:items-center">
          <a
            ref={titleRef}
            href="mailto:maryl@theappchefs.com"
            aria-label="Let’s make a little magic."
            className="group inline-block text-[13vw] leading-[1.03] font-normal tracking-[-0.055em] text-[#29213a] sm:text-[11vw] md:text-[clamp(64px,7.8vw,122px)]"
          >
            <span className="block">
              <KineticText text="Let’s make" />
            </span>

            <span className="mt-[4px] inline-flex flex-wrap items-baseline">
              <KineticText text="a little" className="mr-[0.26em]" />
              <em className="font-serif font-normal italic text-[#493be5]">
                <KineticText text="magic." />
              </em>
              <ArrowUpRight
                strokeWidth={0.9}
                aria-hidden="true"
                className="ml-[0.14em] inline-block h-[0.72em] w-[0.72em] translate-y-[0.06em] text-[#493be5] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-hover:-translate-y-2"
              />
            </span>
          </a>

          {/* Anchor where StarCompanion lands on the home page */}
          <div
            data-contact-star="true"
            aria-hidden="true"
            className="relative mr-[4vw] ml-auto flex h-[130px] w-[130px] shrink-0 items-center justify-center md:mr-[6vw] md:h-[150px] md:w-[150px]"
          >
            <span
              data-journey-anchor="contact"
              className="inline-block h-[130px] w-[130px]"
            />
          </div>
        </div>

        {/* Contact Email + Social Links Row */}
        <div className="mt-[56px] flex flex-col justify-between gap-6 border-b border-[#29213a]/12 pb-[28px] sm:flex-row sm:items-center md:mt-[76px]">
          <div className="flex items-center gap-3">
            <a
              href="mailto:maryl@theappchefs.com"
              className="text-[14px] font-normal tracking-[-0.01em] text-[#29213a] transition-colors hover:text-[#493be5] md:text-[16px]"
            >
              maryl@theappchefs.com
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={copied ? "Email copied" : "Copy email address"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#29213a]/15 bg-white/50 text-[#29213a] transition-all hover:border-[#493be5]/50 hover:text-[#493be5]"
            >
              {copied ? (
                <Check size={15} className="text-emerald-600" />
              ) : (
                <Copy size={15} />
              )}
            </button>

            <span
              role="status"
              className="text-[11px] font-medium text-[#493be5]"
            >
              {copied ? "Copied!" : ""}
            </span>
          </div>

          <div className="flex items-center gap-7 text-[12px] text-[#29213a] md:text-[13px]">
            <a
              href="https://www.linkedin.com/in/marylgonzalez"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#493be5]"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://instagram.com/maryl_"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#493be5]"
            >
              Instagram ↗
            </a>
            <Link
              href="/blog"
              className="transition-colors hover:text-[#493be5]"
            >
              Journal ↗
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top Bar */}
        <div className="mt-[24px] flex flex-wrap items-center justify-between gap-4 text-[8px] tracking-[0.14em] text-[#78638a] uppercase md:text-[9px]">
          <div className="relative h-[26px] w-[40px] shrink-0">
            <Image
              src="/logo.svg"
              alt="Maryl Gonzalez"
              fill
              className="object-contain opacity-80 brightness-0"
            />
          </div>

          <span>&copy; {year} MARYL GONZALEZ</span>

          <span className="hidden sm:inline">
            CRAFTED WITH INTENTION &amp; A LITTLE MAGIC
          </span>

          <a
            href="#top"
            onClick={scrollToTop}
            className="font-medium text-[#29213a] transition-colors hover:text-[#493be5]"
          >
            BACK TO TOP ↑
          </a>
        </div>
      </div>
    </footer>
  );
}