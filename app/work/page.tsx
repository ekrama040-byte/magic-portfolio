"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import HeroSpark from "@/components/HeroSpark";
import SpellCursor from "@/components/SpellCursor";

interface WorkProject {
  slug: string;
  title: string;
  tag: string;
  caption: string;
  color: string;
  baseImage?: string;
}

const ALL_PROJECTS: WorkProject[] = [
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
  {
    slug: "smartplant",
    title: "SmartPlant Website",
    tag: "WEBSITE · UX/UI · INTERACTION",
    caption: "One connected world, from plant people to the industry.",
    color: "#e5ebdf",
  },
  {
    slug: "wpbueno",
    title: "WPBueno",
    tag: "PRODUCT · AI · DESIGN SYSTEM",
    caption: "An AI operating assistant for WordPress and WooCommerce.",
    color: "#f2e7dc",
  },
  {
    slug: "sous-chef",
    title: "Sous-Chef",
    tag: "CONVERSATIONAL AI · PRODUCT",
    caption: "The AI chatbot that converts visitors into briefed leads.",
    color: "#241738",
  },
  {
    slug: "talexa",
    title: "Talexa",
    tag: "FOUNDER · PLATFORM · BRAND",
    caption: "Connecting skilled Mexican tech talent with global opportunities.",
    color: "#e4def1",
  },
  {
    slug: "dayrosse",
    title: "Dayrosse",
    tag: "BRAND · COMMERCE · WEB",
    caption: "A luxury florist boutique and Flower Bar event experience.",
    color: "#efe0df",
  },
  {
    slug: "veromadrig",
    title: "VeroMadrig",
    tag: "IDENTITY · UX · FRONT-END",
    caption: "A Japandi-inspired studio site and AI web editor panel.",
    color: "#e8dfd6",
  },
  {
    slug: "lattia",
    title: "Lattia",
    tag: "EDITORIAL · AI · ART DIRECTION",
    caption: "A personal media platform exploring consciousness and the unknown.",
    color: "#15141b",
  },
];

function WorkCardImage({
  basePath,
  title,
  dark,
}: {
  basePath?: string;
  title: string;
  dark: boolean;
}) {
  const exts = [".png", ".webp", ".jpg"];
  const [extIdx, setExtIdx] = useState(0);
  const [failed, setFailed] = useState(!basePath);

  if (failed || !basePath) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center p-8 text-center font-serif text-[clamp(24px,2.4vw,38px)] italic ${
          dark ? "text-[#d7cbff]/75" : "text-[#29213a]/45"
        }`}
      >
        {title}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${basePath}${exts[extIdx]}`}
      alt={`${title} — selected work`}
      loading="lazy"
      onError={() => {
        if (extIdx < exts.length - 1) setExtIdx((i) => i + 1);
        else setFailed(true);
      }}
      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.035]"
    />
  );
}

export default function WorkPage() {
  const router = useRouter();
  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const transitionRef = useRef<((subtitle?: string) => Promise<void>) | null>(
    null
  );

  const registerTrigger = useCallback(
    (fn: (subtitle?: string) => Promise<void>) => {
      transitionRef.current = fn;
    },
    []
  );

  const navigateWithMagic = useCallback(
    async (href: string, subtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      await transitionRef.current?.(subtitle);
      if (href === "/work") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        router.push(href);
      }
    },
    [router]
  );

  return (
    <div
      data-motion={isPaused ? "paused" : "on"}
      className="relative min-h-screen w-full overflow-x-clip bg-[#f1edfc] text-[#29213a]"
    >
      <MagicTransitionOverlay
        isPlaying={!isPaused}
        playOnMount={false}
        onRegisterTrigger={registerTrigger}
      />

      <SpellCursor isPlaying={!isPaused} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isLightSurface
        onHomeClick={() =>
          navigateWithMagic("/", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")
        }
        onWorkClick={() =>
          navigateWithMagic("/work", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onServicesClick={() =>
          navigateWithMagic("/service", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onAboutClick={() =>
          navigateWithMagic("/#about", "ANOTHER WORLD, THE SAME WONDER.")
        }
      />

      <main className="relative w-full">
        {/* Work Hero */}
        <section className="relative overflow-hidden px-[6%] pt-[130px] pb-[50px] md:px-[7%] md:pt-[180px] md:pb-[75px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(at_88%_18%,rgba(216,204,255,0.45),transparent_52%),radial-gradient(at_18%_88%,rgba(220,235,255,0.4),transparent_58%)]"
          />

          <HeroSpark isPlaying={!isPaused} />

          <div className="relative z-10">
            <p className="text-[9px] font-medium tracking-[0.16em] text-[#78638a] uppercase">
              THE WORK / MARYL GONZALEZ
            </p>

            <h1 className="mt-[28px] max-w-[80%] font-serif text-[13vw] leading-[1.04] font-normal tracking-[-0.04em] text-[#29213a] md:mt-[40px] md:max-w-[75%] md:text-[clamp(65px,8.5vw,142px)]">
              Ideas, made
              <br />
              <em className="italic text-[#493be5]">real.</em>
            </h1>

            <div className="mt-[28px] flex flex-col justify-between gap-[36px] md:mt-[40px] md:flex-row md:items-end md:gap-[50px]">
              <p className="max-w-[500px] text-[14px] leading-[1.8] text-[#78638a] md:text-[16px]">
                Products with purpose. Brands with personality.
                <br />
                Different worlds, the same care for how things look, work, and
                feel.
              </p>

              <a
                href="#projects"
                data-cursor="↗"
                className="group inline-flex w-fit shrink-0 items-center gap-[18px] border-b border-[#796692]/35 pb-[7px] text-[12px] font-medium text-[#29213a] transition-colors hover:border-[#493be5] hover:text-[#493be5]"
              >
                <span>Explore {ALL_PROJECTS.length} projects</span>
                <ArrowDown
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-y-1"
                />
              </a>
            </div>
          </div>
        </section>

        {/* 2-Column Collection Grid */}
        <section
          id="projects"
          className="scroll-mt-[90px] px-[6%] pb-[65px] md:scroll-mt-[115px] md:px-[7%] md:pb-[100px]"
        >
          <div className="flex flex-col items-start justify-between gap-[12px] border-t border-[#796692]/20 pt-[25px] pb-[30px] md:flex-row md:items-center md:gap-[25px] md:pb-[40px]">
            <h2 className="text-[15px] font-normal text-[#29213a] md:text-[16px]">
              Selected collection
            </h2>
            <span className="text-[9px] font-medium tracking-[0.12em] text-[#78638a] uppercase">
              {String(ALL_PROJECTS.length).padStart(2, "0")} PROJECTS · 2018–2026
            </span>
          </div>

          <div className="grid grid-cols-1 gap-y-[45px] md:grid-cols-2 md:gap-x-[35px] md:gap-y-[75px]">
            {ALL_PROJECTS.map((project, idx) => {
              const isDark =
                project.slug === "the-app-chefs" ||
                project.slug === "sous-chef" ||
                project.slug === "lattia";

              return (
                <article key={project.slug} className="min-w-0">
                  <Link
                    href={`#project-${project.slug}`}
                    data-cursor="EXPLORE"
                    className="group block rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#493be5]"
                  >
                    <div
                      style={{ backgroundColor: project.color }}
                      className="relative aspect-[8/5] w-full overflow-hidden rounded-[6px]"
                    >
                      <WorkCardImage
                        basePath={project.baseImage}
                        title={project.title}
                        dark={isDark}
                      />

                      <span className="absolute right-[12px] bottom-[12px] grid h-[35px] w-[35px] place-items-center rounded-full bg-[#faf8ff] text-[#30253e] opacity-100 shadow-sm transition-all duration-300 md:right-[18px] md:bottom-[18px] md:h-[45px] md:w-[45px] md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>

                    <div className="flex items-start gap-[12px] pt-[19px] md:gap-[15px] md:pt-[24px]">
                      <span className="pt-[3px] text-[10px] text-[#78638a]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <span className="block text-[8px] leading-[1.6] tracking-[0.08em] text-[#78638a] uppercase md:text-[9px]">
                          {project.tag}
                        </span>
                        <h3 className="mt-[9px] text-[29px] leading-[1.2] font-normal tracking-[-0.035em] text-[#29213a] transition-colors group-hover:text-[#493be5] md:text-[clamp(25px,2.5vw,38px)]">
                          {project.title}
                        </h3>
                        <p className="mt-[12px] max-w-[450px] text-[13px] leading-[1.8] text-[#78638a]">
                          {project.caption}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={22}
                        strokeWidth={1.3}
                        className="mt-[23px] shrink-0 text-[#493be5] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        <ContactFooter isPlaying={!isPaused} />
      </main>
    </div>
  );
}