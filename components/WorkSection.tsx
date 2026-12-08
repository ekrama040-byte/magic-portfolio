"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Minus, Plus } from "lucide-react";

interface WorkSectionProps {
  isPlaying: boolean;
}

interface FeaturedProject {
  slug: string;
  title: string;
  tag: string;
  caption: string;
  color: string;
  baseImage: string;
}

const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    slug: "plant-manager",
    title: "Plant Manager",
    tag: "PLATFORM · AI · MOBILE",
    caption: "Making the complex feel second nature.",
    color: "#dde5c4",
    baseImage: "/image_1",
  },
  {
    slug: "the-app-chefs",
    title: "The App Chefs",
    tag: "IDENTITY · WEB · CREATIVE DEVELOPMENT",
    caption: "A distinct personality for ambitious ideas.",
    color: "#171323",
    baseImage: "/image_2",
  },
  {
    slug: "mygardensage",
    title: "MyGardenSage",
    tag: "LANDING PAGE · INTERACTION · VIDEO",
    caption: "From a little curiosity to a new growing companion.",
    color: "#f2efe5",
    baseImage: "/image_3",
  },
  {
    slug: "gardensage-app",
    title: "GardenSage App",
    tag: "APP · AI · PRODUCT DESIGN",
    caption: "A photo. A question. A clearer next step.",
    color: "#d8e8d6",
    baseImage: "/image_4",
  },
  {
    slug: "alere-cafe",
    title: "Alere Café",
    tag: "BRAND · DIGITAL EXPERIENCE",
    caption: "An identity built around the art of slowing down.",
    color: "#ede5d5",
    baseImage: "/image_5",
  },
  {
    slug: "vestmap",
    title: "VestMap",
    tag: "PRODUCT · AI · REAL ESTATE",
    caption: "From an address to an informed decision.",
    color: "#dce8e4",
    baseImage: "/image_6",
  },
];

const ARCHIVE_PROJECTS = [
  { slug: "smartplant", title: "SmartPlant Website", tag: "Website · UX/UI · Interaction" },
  { slug: "wpbueno", title: "WPBueno", tag: "AI product · In progress" },
  { slug: "talexa", title: "Talexa", tag: "Platform · Founder" },
  { slug: "dayrosse", title: "Dayrosse", tag: "Brand · E-commerce" },
  { slug: "sous-chef", title: "Sous-Chef", tag: "Conversational AI" },
  { slug: "veromadrig", title: "VeroMadrig", tag: "UX/UI · Front-end" },
  { slug: "lattia", title: "Lattia", tag: "Editorial · Brand & web" },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function ProjectImage({ basePath, alt }: { basePath: string; alt: string }) {
  const exts = [".png", ".webp", ".jpg"];
  const [extIdx, setExtIdx] = useState(0);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${basePath}${exts[extIdx]}`}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (extIdx < exts.length - 1) setExtIdx((i) => i + 1);
      }}
      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
    />
  );
}

interface ProjectCardProps {
  project: FeaturedProject;
  index: number;
  isPlaying: boolean;
}

function ProjectCard({ project, index, isPlaying }: ProjectCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!isPlaying) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;

    el.style.transform = `perspective(1000px) rotateX(${(-11 * ny).toFixed(2)}deg) rotateY(${(13 * nx).toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;

    if (sheenRef.current) {
      const lx = ((nx + 0.5) * 100).toFixed(1);
      const ly = ((ny + 0.5) * 100).toFixed(1);
      sheenRef.current.style.background = `radial-gradient(circle at ${lx}% ${ly}%, rgba(255,255,255,0.62), transparent 60%)`;
      sheenRef.current.style.opacity = "1";
    }
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  return (
    <article className="min-w-0 md:flex-[0_0_clamp(330px,29.5vw,520px)]">
      <Link
        ref={cardRef}
        href={`#work-${project.slug}`}
        data-project-card="true"
        data-cursor="EXPLORE"
        aria-label={`Explore ${project.title}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          backgroundColor: project.color,
          transition:
            "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease",
        }}
        className="group relative block aspect-[8/5] w-full overflow-hidden rounded-[4px] shadow-[0_14px_40px_rgba(40,60,56,0.06)] will-change-transform hover:shadow-[0_24px_60px_rgba(73,59,229,0.14)]"
      >
        <ProjectImage
          basePath={project.baseImage}
          alt={`${project.title} — selected design work`}
        />

        {/* Cursor-following soft-light specular sheen */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500"
        />

        {/* Top-left index badge (01..06) */}
        <span className="absolute top-[14px] left-[14px] grid h-[28px] w-[28px] place-items-center rounded-full border border-[#29213a]/15 bg-[#fcfbf8]/55 text-[9px] font-medium text-[#283c38] backdrop-blur-md md:top-[20px] md:left-[20px] md:h-[32px] md:w-[32px] md:text-[10px]">
          0{index + 1}
        </span>

        {/* Bottom-right Explore project pill */}
        <span className="absolute right-[12px] bottom-[12px] inline-flex items-center gap-[12px] rounded-[40px] bg-[#fcfbf8]/95 px-[14px] py-[10px] text-[9px] font-medium text-[#283c38] shadow-sm transition-colors duration-300 group-hover:bg-[#493be5] group-hover:text-white md:right-[18px] md:bottom-[18px] md:gap-[18px] md:px-[18px] md:py-[13px] md:text-[10px]">
          <span>Explore project</span>
          <ArrowUpRight className="h-[15px] w-[15px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:h-[18px] md:w-[18px]" />
        </span>
      </Link>

      {/* Metadata below card */}
      <div className="mt-[14px] flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="block text-[7px] font-medium tracking-[0.11em] text-[#58766d] uppercase md:text-[8px]">
            {project.tag}
          </span>
          <h3 className="mt-[6px] text-[25px] leading-tight font-normal tracking-[-0.035em] text-[#283c38] transition-colors duration-300 hover:text-[#493be5] md:text-[28px]">
            <Link href={`#work-${project.slug}`}>{project.title}</Link>
          </h3>
        </div>
        <ArrowUpRight
          size={28}
          strokeWidth={1}
          aria-hidden="true"
          className="shrink-0 text-[#493be5]"
        />
      </div>

      <p className="mt-[5px] text-[11px] leading-relaxed text-[#58766d] md:text-[12px]">
        {project.caption}
      </p>
    </article>
  );
}

export default function WorkSection({ isPlaying }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapperRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [archiveOpen, setArchiveOpen] = useState(false);

  useEffect(() => {
    const wrapper = trackWrapperRef.current;
    const rail = railRef.current;
    const grid = gridRef.current;
    if (!wrapper || !rail || !grid) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let currentX = 0;

    const updateLayoutAndScroll = () => {
      const isDesktop = window.innerWidth >= 768;

      if (!isDesktop || reduceMotion || !isPlaying) {
        wrapper.style.height = "auto";
        grid.style.transform = "translate3d(0px, 0px, 0px)";
        setScrollProgress(0);
        return;
      }

      // Exact horizontal overflow distance so all 6 images finish before unpinning
      const maxTranslate = Math.max(0, grid.scrollWidth - rail.clientWidth);
      wrapper.style.height = `${window.innerHeight + maxTranslate}px`;

      const rect = wrapper.getBoundingClientRect();
      const progress =
        maxTranslate > 0 ? clamp01(-rect.top / maxTranslate) : 0;

      const targetX = -progress * maxTranslate;
      currentX += (targetX - currentX) * 0.22;
      if (Math.abs(targetX - currentX) < 0.25) currentX = targetX;

      grid.style.transform = `translate3d(${currentX.toFixed(2)}px, 0px, 0px)`;
      setScrollProgress(progress);
    };

    const tick = () => {
      updateLayoutAndScroll();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", updateLayoutAndScroll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateLayoutAndScroll);
    };
  }, [isPlaying]);

  const currentIndex = Math.min(
    FEATURED_PROJECTS.length,
    Math.floor(scrollProgress * FEATURED_PROJECTS.length) + 1
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative w-full bg-gradient-to-b from-[#f4eff2] via-[#e3f1e9] to-[#e3f1e9] px-[6%] pt-[15px] pb-[24px] md:px-[5.5%] md:pt-0"
    >
      {/* Subtle mint ambient glow matching --journey-glow (#a8ddd0) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_22%,rgba(168,221,208,0.45),transparent_58%)]"
      />

      {/* Scroll-driven sticky track for the 6 featured projects */}
      <div ref={trackWrapperRef} className="relative w-full">
        <div
          data-work-pin="true"
          className="relative z-10 flex flex-col justify-between md:sticky md:top-0 md:min-h-screen md:pt-[96px] md:pb-[20px]"
        >
          {/* Header Row */}
          <div className="mb-[28px] flex items-end justify-between gap-[20px] md:mb-[22px]">
            <div>
              <p className="mb-[10px] text-[7px] font-medium tracking-[0.14em] text-[#58766d] uppercase md:mb-[8px] md:text-[9px]">
                01 / SELECTED WORK
              </p>
              <h2 data-kinetic="true" className="text-[9vw] leading-[1.1] font-normal tracking-[-0.05em] text-[#283c38] md:text-[clamp(40px,3.6vw,58px)]">
                Ideas, made{" "}
                <em className="font-serif italic text-[#493be5]">real.</em>
              </h2>
            </div>

            <p className="mb-[5px] max-w-[115px] text-[9px] leading-[1.7] text-[#58766d] md:max-w-none md:text-[12px]">
              Different worlds.
              <br />
              The same attention to detail.
            </p>
          </div>

          {/* Horizontal Project Rail */}
          <div
            ref={railRef}
            data-work-rail="true"
            className="-my-[20px] overflow-hidden py-[20px]"
          >
            <div
              ref={gridRef}
              data-work-track="true"
              className="grid grid-cols-1 gap-y-[42px] will-change-transform md:flex md:gap-[4vw]"
            >
              {FEATURED_PROJECTS.map((project, idx) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={idx}
                  isPlaying={isPlaying}
                />
              ))}
            </div>
          </div>

          {/* Bottom Progress Indicator (Desktop) */}
          <div className="mt-[20px] hidden items-center gap-[30px] text-[9px] tracking-[0.12em] text-[#58766d] md:flex">
            <span>
              <b className="text-[15px] font-medium text-[#493be5]">
                {String(currentIndex).padStart(2, "0")}
              </b>{" "}
              / {String(FEATURED_PROJECTS.length).padStart(2, "0")}
            </span>

            <span className="inline-flex items-center gap-[14px]">
              SCROLL TO DISCOVER
              <ArrowRight className="h-[15px] w-[15px]" />
            </span>

            <div className="ml-auto h-px w-[17%] bg-[#493be5]/25">
              <i
                className="block h-full w-full origin-left bg-[#493be5]"
                style={{ transform: `scaleX(${scrollProgress})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Archive Footer Row (appears after all 6 images finish scrolling) */}
      <div className="relative z-10 mt-[38px] flex items-center justify-between gap-[20px] border-t border-[#29213a]/15 pt-[20px] text-[10px] text-[#283c38] md:mt-[24px] md:text-[12px]">
        <Link
          href="#all-projects"
          className="group inline-flex items-center gap-[14px] py-[4px] transition-colors hover:text-[#493be5]"
        >
          <span>View all 13 projects</span>
          <ArrowUpRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>

        <button
          type="button"
          onClick={() => setArchiveOpen((prev) => !prev)}
          aria-expanded={archiveOpen}
          aria-controls="work-archive"
          className="inline-flex cursor-pointer items-center gap-[14px] py-[4px] transition-colors hover:text-[#493be5]"
        >
          <span>{archiveOpen ? "Close archive" : "Explore the archive"}</span>
          {archiveOpen ? (
            <Minus className="h-[18px] w-[18px]" />
          ) : (
            <Plus className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>

      {archiveOpen && (
        <div
          id="work-archive"
          className="relative z-10 mt-[25px] grid grid-cols-1 gap-x-[24px] gap-y-[25px] sm:grid-cols-2 lg:grid-cols-3"
        >
          {ARCHIVE_PROJECTS.map((item, idx) => (
            <Link
              key={item.slug}
              href={`#work-${item.slug}`}
              className="group block border-b border-[#29213a]/10 pb-[22px] transition-colors hover:text-[#493be5]"
            >
              <div className="mb-[10px] flex items-center gap-[12px]">
                <span className="text-[10px] text-[#58766d]">
                  {String(idx + FEATURED_PROJECTS.length + 1).padStart(2, "0")}
                </span>
                <strong className="flex-1 text-[22px] font-normal tracking-[-0.03em]">
                  {item.title}
                </strong>
                <ArrowUpRight className="h-[20px] w-[20px] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="block text-[10px] text-[#58766d]">
                {item.tag}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}