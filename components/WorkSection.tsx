"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import StarShape from "./StarShape";

/** Placeholder projects: swap the copy and the `art` gradients/images for your own work. */
const PROJECTS = [
  { tag: "PLATFORM · UI · MOBILE", title: "Project One", caption: "The complex feels second nature.", from: "#16352a", to: "#0b1f18", accent: "#e7efe8" },
  { tag: "IDENTITY · WEB · CREATIVE DEVELOPMENT", title: "Project Two", caption: "A distinct personality for ambitious ideas.", from: "#1c1233", to: "#080611", accent: "#7c5cff" },
  { tag: "LANDING PAGE · INTERACTION · VIDEO", title: "Project Three", caption: "From a little curiosity to a new growing companion.", from: "#e9e4d3", to: "#9a9a8f", accent: "#3f5b3a" },
  { tag: "APP · AI · PRODUCT DESIGN", title: "Project Four", caption: "A photo. A question. A clearer next step.", from: "#2f4f3a", to: "#0e0f0e", accent: "#f5f3ea" },
  { tag: "BRAND · DIGITAL EXPERIENCE", title: "Project Five", caption: "An identity built around the art of slowing down.", from: "#eadcc8", to: "#b98a5a", accent: "#2a1b10" },
  { tag: "PRODUCT · AI · REAL ESTATE", title: "Project Six", caption: "From an address to an informed decision.", from: "#262a2e", to: "#0a0b0c", accent: "#9fb3c4" },
];

export default function WorkSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);

  // Pinned horizontal scroll: vertical scroll → x translation of the card row
  useEffect(() => {
    const track = trackRef.current;
    const rail = railRef.current;
    const grid = gridRef.current;
    if (!track || !rail || !grid) return;

    let distance = 0;
    const measure = () => {
      distance = Math.max(0, grid.scrollWidth - rail.clientWidth);
      track.style.height = `${window.innerHeight + distance}px`;
    };
    measure();
    window.addEventListener("resize", measure);

    let current = 0;
    let rafId = 0;
    let last = performance.now();
    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = track.getBoundingClientRect();
      const target = Math.max(0, Math.min(1, -r.top / Math.max(1, distance)));
      current += (target - current) * Math.min(1, dt * 9);
      if (Math.abs(target - current) < 0.0004) current = target;
      grid.style.transform = `translate3d(${-current * distance}px,0,0)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${current})`;
      if (currentRef.current) {
        currentRef.current.textContent = String(Math.min(PROJECTS.length, Math.floor(current * PROJECTS.length) + 1)).padStart(2, "0");
      }
    };
    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section
      id="work"
      className="relative w-full"
      style={{ background: "linear-gradient(180deg,#f0e7ea 0%,#e9eeec 18%,#e3f1ea 55%,#e3f1ea 100%)" }}
    >
      <div ref={trackRef} className="relative">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-20 pb-10">
          <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between px-6 md:px-12">
            <div>
              <p className="mb-3 text-[9px] font-medium tracking-[0.2em] text-[#7a7090] uppercase">01 / Selected work</p>
              <h2 className="text-4xl leading-none tracking-[-0.02em] text-[#221731] md:text-6xl">
                Ideas, made <em className="font-semibold text-[#4a2fd0]">real.</em>
              </h2>
            </div>
            <div className="relative hidden text-right text-xs leading-relaxed text-[#6a5f80] md:block">
              Different worlds.
              <br />
              The same attention to detail.
              {/* landing spot for the journey star */}
              <span data-work-star className="absolute -top-14 -right-2 block h-10 w-10 opacity-0 md:-right-4">
                <StarShape id="work-star" tone="mint" className="h-full w-full" />
              </span>
            </div>
          </div>

          <div ref={railRef} className="mt-8 w-full overflow-visible pl-6 md:pl-12">
            <div ref={gridRef} className="flex w-max gap-6 pr-12 will-change-transform md:gap-9">
              {PROJECTS.map((p, i) => (
                <article key={p.title} className="w-[78vw] shrink-0 sm:w-[42vw] lg:w-[29vw] xl:w-[27vw]">
                  <a
                    href="#work"
                    data-cursor-label="Explore"
                    aria-label={`Explore ${p.title}`}
                    className="group relative block aspect-[1.55] overflow-hidden rounded-[10px]"
                    style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
                  >
                    {/* abstract device mock-up placeholder */}
                    <span
                      className="absolute top-[16%] left-[14%] h-[58%] w-[72%] rounded-md border border-white/10 shadow-2xl transition-transform duration-700 group-hover:scale-[1.04]"
                      style={{ background: `linear-gradient(160deg, ${p.accent}22, ${p.accent}08)` }}
                    >
                      <span className="absolute top-3 left-3 h-1.5 w-1/3 rounded-full" style={{ background: `${p.accent}66` }} />
                      <span className="absolute top-8 left-3 h-1.5 w-1/2 rounded-full" style={{ background: `${p.accent}33` }} />
                      <span className="absolute right-3 bottom-3 h-8 w-16 rounded" style={{ background: `${p.accent}55` }} />
                    </span>
                    <span className="absolute top-3 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-black/35 text-[8px] text-white/80 backdrop-blur">
                      0{i + 1}
                    </span>
                    <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-medium text-[#221731] transition-colors group-hover:bg-[#5246f5] group-hover:text-white">
                      Explore project <ArrowUpRight size={11} />
                    </span>
                  </a>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[8px] font-medium tracking-[0.18em] text-[#7a7090] uppercase">{p.tag}</span>
                      <h3 className="mt-1 text-lg text-[#221731] md:text-xl">{p.title}</h3>
                    </div>
                    <ArrowUpRight size={22} strokeWidth={1} className="mt-3 text-[#4a2fd0]" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-[11px] text-[#7a7090]">{p.caption}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-8 flex w-full max-w-[1440px] items-center gap-6 px-6 text-[9px] tracking-[0.18em] text-[#6a5f80] uppercase md:px-12">
            <span>
              <b ref={currentRef as React.RefObject<HTMLElement>} className="text-[#221731]">01</b> / {String(PROJECTS.length).padStart(2, "0")}
            </span>
            <span className="flex items-center gap-2">
              Scroll to discover <ArrowRight size={13} />
            </span>
            <span className="relative block h-px flex-1 overflow-hidden bg-[#6a5f80]/20">
              <i ref={barRef as React.RefObject<HTMLElement>} className="absolute inset-0 origin-left scale-x-0 bg-[#5b3fd9]" />
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] items-center justify-between border-t border-[#221731]/10 px-6 py-8 text-sm text-[#221731] md:px-12">
        <a href="#work" className="flex items-center gap-1">
          View all {PROJECTS.length} projects <ArrowUpRight size={16} />
        </a>
        <a href="#work" className="flex items-center gap-1">
          Explore the archive <Plus size={16} />
        </a>
      </div>
    </section>
  );
}