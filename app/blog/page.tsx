"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroSpark from "@/components/HeroSpark";
import SpellCursor from "@/components/SpellCursor";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import ContactFooter from "@/components/ContactFooter";
import { BLOG_POSTS, type BlogPost } from "@/lib/blogPosts";

const TOPICS = [
  "All",
  "AI-Native",
  "Design Systems",
  "Front-End",
  "Behind the Magic",
];

const ATMOSPHERE_STOPS = [
  {
    trigger: "[data-hero]",
    bg: "#f1edfc",
    ink: "#29213a",
    muted: "#776586",
    accent: "#493be5",
    glow: "#c9b5f4",
    x: 22,
    rotation: -25,
  },
  {
    trigger: "#journal",
    bg: "#e5eee7",
    ink: "#283c38",
    muted: "#58766d",
    accent: "#493be5",
    glow: "#a8ddd0",
    x: -20,
    rotation: 305,
  },
  {
    trigger: "#contact",
    bg: "#f1dfe9",
    ink: "#38243d",
    muted: "#81617e",
    accent: "#493be5",
    glow: "#d5acec",
    x: -20,
    rotation: 275,
  },
];

function stopVars(s: (typeof ATMOSPHERE_STOPS)[number]) {
  return {
    "--journey-bg": s.bg,
    "--journey-ink": s.ink,
    "--journey-muted": s.muted,
    "--journey-accent": s.accent,
    "--journey-glow": s.glow,
  };
}

function KineticWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wIdx) => (
        <span
          key={wIdx}
          className={`inline-block ${wIdx < words.length - 1 ? "mr-[0.26em]" : ""}`}
        >
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={cIdx}
              className="blog-magic-letter relative inline-block will-change-transform"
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

function BlogCard({
  post,
  isPaused,
  onNavigate,
}: {
  post: BlogPost;
  isPaused: boolean;
  onNavigate: (href: string, subtitle?: string) => void;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [failed, setFailed] = useState(false);

  // Elastic 3D pointer wave on image hover + synced footer-style kinetic wave on title
  useEffect(() => {
    const card = cardRef.current;
    const imgWrap = imageWrapRef.current;
    const titleEl = titleRef.current;
    if (!card || !imgWrap || !titleEl || isPaused) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars = Array.from(
      titleEl.querySelectorAll<HTMLElement>(".blog-magic-letter")
    );
    let imgRect: DOMRect | null = null;
    let charCenters: number[] = [];

    const measure = () => {
      imgRect = imgWrap.getBoundingClientRect();
      charCenters = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    const onImgEnter = () => {
      measure();
    };

    const onImgMove = (e: PointerEvent) => {
      if (!imgRect) measure();
      if (!imgRect) return;

      const nx = (e.clientX - imgRect.left) / imgRect.width - 0.5;
      const ny = (e.clientY - imgRect.top) / imgRect.height - 0.5;

      // Elastic float + 3D tilt on the image itself
      gsap.to(imgWrap, {
        y: -12,
        rotationY: nx * 12,
        rotationX: -(ny * 10),
        rotationZ: nx * 2.2,
        scale: 1.025,
        transformPerspective: 1000,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
      imgWrap.style.setProperty("--light-x", `${(nx + 0.5) * 100}%`);
      imgWrap.style.setProperty("--light-y", `${(ny + 0.5) * 100}%`);

      // Footer-style kinetic letter wave synced to cursor X across the image
      chars.forEach((c, i) => {
        const dx = e.clientX - charCenters[i];
        const a = Math.exp(-(dx * dx) / 12000);
        gsap.to(c, {
          y: -(14 * a),
          rotation: a * dx * 0.06,
          color: a > 0.45 ? "#8170df" : "",
          duration: 0.55,
          ease: "power3.out",
          overwrite: true,
        });
      });
    };

    const onImgLeave = () => {
      gsap.to(imgWrap, {
        y: 0,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        scale: 1,
        duration: 0.9,
        ease: "elastic.out(1, 0.5)",
        overwrite: "auto",
      });
      gsap.to(chars, {
        y: 0,
        rotation: 0,
        clearProps: "color",
        duration: 0.8,
        ease: "elastic.out(1, 0.5)",
        overwrite: true,
      });
    };

    const onTitleMove = (e: PointerEvent) => {
      if (!charCenters.length) measure();
      chars.forEach((c, i) => {
        const dx = e.clientX - charCenters[i];
        const a = Math.exp(-(dx * dx) / 10000);
        gsap.to(c, {
          y: -(16 * a),
          rotation: a * dx * 0.07,
          color: a > 0.5 ? "#8170df" : "",
          duration: 0.55,
          ease: "power3.out",
          overwrite: true,
        });
      });
    };

    const onTitleLeave = () => {
      gsap.to(chars, {
        y: 0,
        rotation: 0,
        clearProps: "color",
        duration: 0.8,
        ease: "elastic.out(1, 0.5)",
        overwrite: true,
      });
    };

    imgWrap.addEventListener("pointerenter", onImgEnter);
    imgWrap.addEventListener("pointermove", onImgMove);
    imgWrap.addEventListener("pointerleave", onImgLeave);
    titleEl.addEventListener("pointerenter", measure);
    titleEl.addEventListener("pointermove", onTitleMove);
    titleEl.addEventListener("pointerleave", onTitleLeave);

    return () => {
      imgWrap.removeEventListener("pointerenter", onImgEnter);
      imgWrap.removeEventListener("pointermove", onImgMove);
      imgWrap.removeEventListener("pointerleave", onImgLeave);
      titleEl.removeEventListener("pointerenter", measure);
      titleEl.removeEventListener("pointermove", onTitleMove);
      titleEl.removeEventListener("pointerleave", onTitleLeave);
      gsap.killTweensOf([imgWrap, ...chars]);
      gsap.set([imgWrap, ...chars], { clearProps: "transform,color" });
    };
  }, [isPaused]);

  return (
    <Link
      ref={cardRef}
      href={`/blog/${post.slug}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(`/blog/${post.slug}`, "FIELD NOTES · MARYL GONZALEZ");
      }}
      data-cursor="READ"
      className="group block"
    >
      <div
        ref={imageWrapRef}
        className="relative flex aspect-[1.6] items-center justify-center overflow-hidden rounded-[4px] bg-[radial-gradient(at_25%_20%,#d7b5ed,transparent_65%),#ded8f5] text-[#493be5] will-change-transform [transform-style:preserve-3d]"
      >
        {failed || !post.coverImage ? (
          <>
            <span className="font-serif text-[26vw] tracking-[-0.05em] transition-transform duration-700 group-hover:scale-[1.045] md:text-[clamp(40px,8vw,140px)]">
              {post.fallbackLabel}
            </span>
            <span className="absolute bottom-[22px] left-[25px] text-[8px] tracking-[0.12em]">
              FIELD NOTES / MARYL GONZALEZ
            </span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt={post.title}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
          />
        )}

        {/* Specular light sheen following pointer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(circle at var(--light-x, 50%) var(--light-y, 50%), rgba(255,255,255,0.6), transparent 60%)",
          }}
        />
      </div>

      <p className="mt-[25px] text-[8px] leading-[1.6] tracking-[0.15em] text-[var(--journey-muted,#78638a)] md:text-[9px]">
        {post.tags.slice(0, 3).join(" / ")}
      </p>

      <h3
        ref={titleRef}
        aria-label={post.title}
        className="my-[14px] font-serif text-[30px] leading-[1.15] font-normal transition-colors md:text-[clamp(25px,2.6vw,40px)]"
      >
        <KineticWords text={post.title} />
      </h3>

      <p className="text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)]">
        {post.excerpt}
      </p>

      <span className="mt-[25px] flex items-center gap-[12px] text-[10px]">
        <time dateTime={post.dateISO}>{post.date}</time>
        <span>·</span>
        <span>{post.readTime}</span>
        <ArrowUpRight
          size={18}
          aria-hidden="true"
          className="ml-auto transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
        />
      </span>
    </Link>
  );
}

export default function BlogPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<((subtitle?: string) => Promise<void>) | null>(
    null
  );

  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [topic, setTopic] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      BLOG_POSTS.filter(
        (post) =>
          (topic === "All" || post.tags.includes(topic)) &&
          `${post.title} ${post.excerpt} ${post.tags.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [topic, query]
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
      if (href === "/blog") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        router.push(href);
      }
    },
    [router]
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [filtered]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      gsap.from("[data-page-title]", {
        opacity: 0,
        y: 45,
        duration: 1.1,
        ease: "power3.out",
      });

      gsap.to("[data-scroll-progress]", {
        scaleX: 1,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, root);

    if (window.matchMedia("(pointer: fine)").matches) {
      root.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
        if (el.matches("[data-cursor='READ']")) return;
        let rect: DOMRect | null = null;
        const onEnter = () => {
          rect = el.getBoundingClientRect();
        };
        const onMove = (e: PointerEvent) => {
          if (!rect) return;
          gsap.to(el, {
            x: (e.clientX - rect.left - rect.width / 2) * 0.16,
            y: (e.clientY - rect.top - rect.height / 2) * 0.2,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        const onLeave = () => {
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        };

        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(el, "x,y");
          gsap.set(el, { clearProps: "transform" });
        });
      });
    }

    const halo = root.querySelector<HTMLElement>("[data-atmosphere-halo]");
    const sineEase = gsap.parseEase("sine.inOut");
    const activeStops = [
      ATMOSPHERE_STOPS[0],
      ...ATMOSPHERE_STOPS.slice(1).filter((s) => root.querySelector(s.trigger)),
    ];
    const transitions = activeStops.slice(1).map((next, idx) => ({
      node: root.querySelector<HTMLElement>(next.trigger)!,
      colors: gsap.utils.interpolate(stopVars(activeStops[idx]), stopVars(next)),
      previous: activeStops[idx],
      next,
    }));

    const updateAtmosphere = () => {
      const vh = window.innerHeight || 1;
      let blended = stopVars(activeStops[0]);
      let x = activeStops[0].x;
      let rotation = activeStops[0].rotation;
      let pulse = 0;

      for (const t of transitions) {
        const top = t.node.getBoundingClientRect().top;
        if (top > 0.9 * vh) break;
        const raw = gsap.utils.clamp(0, 1, (0.9 * vh - top) / (0.7 * vh));
        const eased = sineEase(raw);
        blended = t.colors(eased);
        x = gsap.utils.interpolate(t.previous.x, t.next.x, eased);
        rotation = gsap.utils.interpolate(
          t.previous.rotation,
          t.next.rotation,
          eased
        );
        pulse = Math.sin(raw * Math.PI);
      }

      Object.entries(blended).forEach(([key, val]) =>
        root.style.setProperty(key, val)
      );
      if (halo) {
        halo.style.transform = `translate3d(${x}%, 0px, 0px) rotate(${rotation}deg) scale(${
          1 + 0.25 * pulse
        })`;
        halo.style.opacity = String(0.28 + 0.42 * pulse);
      }
    };

    const atmosTrigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: updateAtmosphere,
    });
    ScrollTrigger.addEventListener("refresh", updateAtmosphere);
    updateAtmosphere();

    return () => {
      atmosTrigger.kill();
      ScrollTrigger.removeEventListener("refresh", updateAtmosphere);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [isPaused]);

  return (
    <div
      ref={rootRef}
      data-motion={isPaused ? "paused" : "on"}
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--journey-bg,#f1edfc)] text-[var(--journey-ink,#29213a)] [isolation:isolate]"
      style={
        {
          "--journey-bg": "#f1edfc",
          "--journey-ink": "#29213a",
          "--journey-muted": "#776586",
          "--journey-accent": "#493be5",
          "--journey-glow": "#c9b5f4",
        } as CSSProperties
      }
    >
      {!isPaused && (
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            data-atmosphere-halo="true"
            className="absolute -top-[17%] -left-[8%] h-[135vh] w-[115vw] rounded-full opacity-[0.28] blur-[22px] will-change-transform"
            style={{
              background:
                "conic-gradient(from 15deg, transparent 10%, var(--journey-glow) 24%, #e4fff1aa 30%, transparent 42%, var(--journey-glow) 68%, #dfb9ef99 77%, transparent 89%)",
              WebkitMaskImage:
                "radial-gradient(#0000 30%, #000 48% 53%, #0000 69%)",
              maskImage: "radial-gradient(#0000 30%, #000 48% 53%, #0000 69%)",
            }}
          />
        </div>
      )}

      <div
        data-scroll-progress="true"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[110] h-[3px] w-full origin-left scale-x-0 bg-[#493be5]"
      />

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
          navigateWithMagic("/about", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onJournalClick={() =>
          navigateWithMagic("/blog", "ANOTHER WORLD, THE SAME WONDER.")
        }
      />

      <main id="content" className="relative z-10 w-full">
        {/* 1. Journal Hero */}
        <header
          data-hero="true"
          className="relative overflow-hidden px-[6%] pt-[130px] pb-[65px] md:px-[7%] md:pt-[180px] md:pb-[100px]"
        >
          <HeroSpark isPlaying={!isPaused} />

          <p className="relative z-10 text-[9px] tracking-[0.16em] text-[var(--journey-muted,#78638a)]">
            FIELD NOTES / MARYL GONZALEZ
          </p>

          <h1
            data-page-title="true"
            className="relative z-10 mt-[28px] max-w-[78%] font-serif text-[13vw] leading-[1.04] font-normal tracking-[-0.04em] md:mt-[40px] md:max-w-[72%] md:text-[clamp(65px,8.5vw,142px)]"
          >
            Thinking out loud.
            <br />
            <em className="italic text-[#493be5]">Making as I go.</em>
          </h1>

          <div className="relative z-10 mt-[28px] flex flex-col justify-between gap-8 md:mt-[40px] md:flex-row md:items-end md:gap-[50px]">
            <p className="max-w-[500px] text-[14px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[16px]">
              Notes on design, code, AI, and the small discoveries that turn
              into something worth sharing.
            </p>
            <a
              href="#journal"
              className="w-fit shrink-0 border-b border-[#796692]/35 pb-[7px] text-[12px] transition-colors duration-300 hover:border-[var(--journey-accent,#493be5)] hover:text-[var(--journey-accent,#493be5)]"
            >
              Explore the journal ↓
            </a>
          </div>
        </header>

        {/* 2. Search, Topic Filters & Story Grid */}
        <section
          id="journal"
          className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]"
        >
          <label className="mb-[30px] flex max-w-[420px] items-center gap-[15px] border-b border-[#796692]/35 transition-colors focus-within:border-[#493be5]">
            <Search
              size={18}
              aria-hidden="true"
              className="shrink-0 text-[var(--journey-muted,#78638a)]"
            />
            <input
              type="search"
              aria-label="Search journal"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a thought, a tool, an idea…"
              className="w-full bg-transparent py-[14px] text-[14px] outline-none placeholder:text-[var(--journey-muted,#78638a)]/70"
            />
          </label>

          <div
            role="group"
            aria-label="Filter journal by topic"
            className="mb-[40px] flex flex-wrap gap-[10px]"
          >
            {TOPICS.map((t) => {
              const active = topic === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(t)}
                  className={`min-h-[44px] cursor-pointer rounded-[30px] border px-[14px] py-[9px] text-[11px] transition-colors duration-200 md:min-h-0 md:px-[18px] md:py-[11px] md:text-[12px] ${
                    active
                      ? "border-[#493be5] bg-[#493be5] text-white"
                      : "border-[#796692]/25 bg-transparent hover:border-[#493be5] hover:text-[#493be5]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <p
            role="status"
            className="mb-[30px] text-[11px] text-[var(--journey-muted,#78638a)]"
          >
            {filtered.length} {filtered.length === 1 ? "story" : "stories"}
            {query ? ` matching “${query}”` : ""}
          </p>

          <div className="grid grid-cols-1 gap-[36px] md:grid-cols-2 md:gap-x-[5%] md:gap-y-[70px]">
            {filtered.map((post) => (
              <BlogCard
                key={post.slug}
                post={post}
                isPaused={isPaused}
                onNavigate={navigateWithMagic}
              />
            ))}
          </div>

          {!filtered.length && (
            <div className="mt-[25px] max-w-[580px] text-[15px] leading-[1.8] text-[var(--journey-muted,#78638a)]">
              <p>No stories match this search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setTopic("All");
                }}
                className="mt-[18px] inline-flex cursor-pointer items-center gap-[18px] border-b border-current py-[12px] text-[12px] text-[var(--journey-ink,#29213a)] hover:text-[var(--journey-accent,#493be5)]"
              >
                Show all stories ↗
              </button>
            </div>
          )}
        </section>

        <ContactFooter isPlaying={!isPaused} />
      </main>
    </div>
  );
}