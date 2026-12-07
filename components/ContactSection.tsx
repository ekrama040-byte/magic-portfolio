"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import StarSlot from "./StarSlot";

const EMAIL = "hello@example.com"; // placeholder

const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

function Letters({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text.split("").map((ch, i) =>
        ch === " " ? (
          <span key={i}>&nbsp;</span>
        ) : (
          <span key={i} data-letter className={`inline-block transition-colors duration-500 ${className}`}>
            {ch}
          </span>
        )
      )}
    </>
  );
}

export default function ContactSection() {
  const headRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  // Letters near the pointer turn violet and fade back as it moves away
  const onMove = (e: React.PointerEvent) => {
    const head = headRef.current;
    if (!head) return;
    head.querySelectorAll<HTMLElement>("[data-letter]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      const k = Math.max(0, 1 - d / 110);
      el.style.color = k > 0.02 ? `rgb(${mix(42, 91, k)}, ${mix(31, 63, k)}, ${mix(22, 217, k)})` : "";
    });
  };
  const onLeave = () => headRef.current?.querySelectorAll<HTMLElement>("[data-letter]").forEach((el) => (el.style.color = ""));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col justify-between px-6 pt-28 pb-10 md:px-12">
      <div className="flex items-start justify-between text-[8px] tracking-[0.18em] text-[#8a7f70] uppercase">
        <span>Have something in mind?</span>
        <span>Good things start with a conversation.</span>
      </div>

      <div className="relative py-16">
        <StarSlot id="contact-star" size={110} glossy trail="up" className="absolute top-[4%] right-[8%]" />
        <h2
          ref={headRef}
          data-cursor="blob"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className="font-magic text-[clamp(3.4rem,9vw,8.4rem)] leading-[1.02] font-bold tracking-[-0.03em] text-[#2a1f16]"
        >
          <span className="block">
            <Letters text="Let’s make" />
          </span>
          <span className="block pl-[8%]">
            <Letters text="a little " />
            <em className="font-magic text-[#5b3fd9]">
              <Letters text="magic." />
            </em>
            <a href="mailto:hello@example.com" aria-label="Email me" className="ml-6 inline-block align-middle text-[#5b3fd9]">
              <ArrowUpRight className="h-[0.45em] w-[0.45em]" strokeWidth={1.3} />
            </a>
          </span>
        </h2>
      </div>

      <div>
        <div className="flex items-center justify-between text-[11px] text-[#2a1f16]">
          <button type="button" onClick={copy} className="inline-flex items-center gap-2">
            {EMAIL}
            {copied ? <Check size={12} className="text-[#5b3fd9]" /> : <Copy size={12} />}
          </button>
          <div className="flex gap-6">
            {["LinkedIn", "Instagram", "Journal"].map((s) => (
              <a key={s} href="#contact" className="inline-flex items-center gap-1">
                {s} <ArrowUpRight size={10} />
              </a>
            ))}
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-[#2a1f16]/10 pt-4 text-[7px] tracking-[0.18em] text-[#8a7f70] uppercase">
          <span>Your name</span>
          <span>Crafted with intention &amp; a little magic</span>
        </div>
      </div>
    </section>
  );
}