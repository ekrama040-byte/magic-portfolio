"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import SpellCursor from "@/components/SpellCursor";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import ContactFooter from "@/components/ContactFooter";

const DISPLAY_FONT =
  'var(--font-psychedelic), "Fraunces", "Playfair Display", Georgia, serif';

/* ---------------- Exact Data from /about ---------------- */

const RECOGNITION = [
  {
    id: "gsap-showcase",
    organization: "GSAP",
    label: "Selected for GSAP Showcase",
    date: "2026-10-26",
    dateLabel: "October 2026",
    url: "https://gsap.com/showcase/",
  },
  {
    id: "awwwards-nominee",
    organization: "Awwwards",
    label: "Awwwards Nominee",
    date: "2026-11-06",
    dateLabel: "November 2026",
    url: "https://www.awwwards.com/sites/maryl-gonzalez-portfolio",
  },
];

const EXPERIENCE = [
  {
    date: "Jan 2024 – Present",
    role: "Staff Product Designer, AI & Digital Experiences",
    badge: "SmartPlant",
    bullets: [
      "Lead design across GardenSage™ and Plant Manager, partnering with the CEO, product, and engineering teams on consumer and B2B experiences across web, iPhone, iPad, and Apple Watch.",
      "Led the evolution from Smart Plant Home to GardenSage by SmartPlant, including the brand experience, app redesign, and Sage, an AI guide character that makes plant care conversational.",
      "Designed Plant Manager from the ground up and led its redesign: guided plant-data import, review and approval, plant details, analytics, and reports for garden centers and growers.",
      "Designed account onboarding, team access and invitations, subscribable trend reports, and plant campaigns for retail partners.",
      "Drive AI product strategy and end-to-end UX from discovery and experimentation to delivery; mentor design processes, systems, and best practices.",
    ],
  },
  {
    date: "Jan 2021 – Dec 2023",
    role: "Senior Product Designer",
    badge: "SmartPlant",
    bullets: [
      "Expanded from UI/UX into product design across the Smart Plant Home app, web platform, and internal tools; led the 2023 app redesign with a new care calendar and photo-based plant identification in expert chat.",
      "Introduced GardenGenius, the product’s first AI horticultural companion, and designed the internal admin dashboard for managing content and users.",
      "Conducted user research, defined core features and user flows, and collaborated with stakeholders and developers throughout the product lifecycle.",
    ],
  },
  {
    date: "Jun 2020 – Dec 2020",
    role: "UX/UI Designer",
    badge: "SmartPlant",
    bullets: [
      "Designed the first Smart Plant Home app from UX flows and wireframes to high-fidelity UI, including the care calendar, ask-an-expert experience, plant details, and local retailers.",
      "Defined the early visual identity, color system, and logo, and designed responsive web and mobile interfaces with product and engineering teams.",
    ],
  },
];

const SKILLS = [
  { name: "UI/UX Design", pct: 96 },
  { name: "Front-end Development & UX/UI Design", pct: 93 },
  { name: "Design Systems & Branding", pct: 92 },
  { name: "JavaScript (React/Next.js)", pct: 78 },
];

interface CredentialItem {
  date: string;
  title: string;
  issuer: string;
  badge: string;
  location: string;
  certUrl?: string;
}

const CREDENTIALS: CredentialItem[] = [
  { date: "Sep 2024", title: "Webflow 101 Certification", issuer: "Webflow University", badge: "Certificate", location: "Online" },
  { date: "Jul 9, 2024", title: "Figma to Lottie Course", issuer: "LottieFiles", badge: "Certificate", location: "Online", certUrl: "/certificates/maryl-gonzalez-figma-to-lottie.png" },
  { date: "Nov 2021", title: "Empower Women Speakers for Your WordPress Events in Latin America (#WPDiversity)", issuer: "Ericka Barboza (@Pastelitocr) & Jill Binder (@jillbinder)", badge: "Workshop", location: "In person · San José, Costa Rica" },
  { date: "Oct 2019", title: "Product Owner Accredited Certification™", issuer: "International Scrum Institute™", badge: "Certificate", location: "Online" },
  { date: "Jan 2018", title: "Mastering Innovation & Design Thinking", issuer: "Massachusetts Institute of Technology (MIT)", badge: "Certificate", location: "In person · Boston, MA" },
  { date: "Jun 2017", title: "Scrum Master Accredited Certification™", issuer: "International Scrum Institute™", badge: "Certificate", location: "In person · Guadalajara" },
  { date: "Nov 2017", title: "Design Sprint for Voice Interface", issuer: "UX Digital Summit Guadalajara 2018", badge: "Course", location: "In person · Guadalajara" },
  { date: "Mar 2017", title: "Agile UX Masterclass", issuer: "UXPin", badge: "Course", location: "Online" },
  { date: "Jan 2017", title: "User Experience and Interaction Design Certification", issuer: "The Interaction Design Foundation", badge: "Certificate", location: "Online" },
  { date: "May 2013", title: "User Experience for the Web", issuer: "Open2Study", badge: "Course", location: "Online" },
  { date: "May 2012", title: "Cross-Platform Mobile Development with Appcelerator Titanium", issuer: "DWSoftware", badge: "Course", location: "In person · Guadalajara" },
  { date: "Sep 2012", title: "Test of English for International Communication (TOEIC)", issuer: "Interlingua México", badge: "Certificate", location: "In person · Guadalajara" },
];

interface TalkItem {
  date: string;
  title: string;
  subtitle?: string;
  venue: string;
  badge: "TALK" | "WORKSHOP";
  url?: string;
}

const TALKS: TalkItem[] = [
  { date: "Jan 2025", title: "Introduction to No-Code (Web Development Without Code)", subtitle: "Introducción al No-Code (Desarrollo Web sin código)", venue: "GeekGirl Meetup · Wizeline Guadalajara", badge: "TALK" },
  { date: "2020", title: "WordCamp México 2020: Closing Session", subtitle: "Acto de Clausura", venue: "WordCamp México 2020 (panel, 15 speakers)", badge: "TALK", url: "https://wordpress.tv/2021/01/02/wordcamp-mexico-2020-clausura/" },
  { date: "Apr 2020", title: "How to Take In-Person Businesses Online", subtitle: "Cómo llevar negocios presenciales a internet", venue: "WordPress Meetup Guadalajara · with Jean Saldaña", badge: "TALK", url: "https://wordpress.tv/2020/04/02/jean-saldana-maryl-gonzalez-como-llevar-negocios-presenciales-a-internet/" },
  { date: "Nov 2019", title: "Meetup #21: Design Workflow, Design Process with WordPress", subtitle: "Meetup #21: Design Workflow: Proceso de diseño con WordPress", venue: "WordPress Guadalajara", badge: "TALK", url: "https://wordpress.tv/2019/12/14/maryl-gonzalez-design-workflow-proceso-de-diseno-con-wordpress/" },
  { date: "Oct 2019", title: "How to Work with Remote Teams (The New Normal)", subtitle: "Cómo trabajar con equipos remotos (Nueva normalidad)", venue: "WordCamp Guadalajara", badge: "TALK", url: "https://wordpress.tv/2021/02/27/maryl-gonzalez-como-trabajar-con-equipos-remotos-nueva-normalidad/" },
  { date: "Jan 2018", title: "Design Thinking for New Development Teams", venue: "Women Who Code Boston · Boston, MA", badge: "TALK" },
  { date: "May 2017", title: "TECH & Women", venue: "WordCamp Mexico City 2017 (WordCamp CDMX)", badge: "TALK", url: "https://mexicocity.wordcamp.org/2017/session/tech-women/" },
  { date: "Sep 2017", title: "How to Start a WordPress Community in Your City", subtitle: "Cómo iniciar una comunidad de WordPress en tu localidad", venue: "WordCamp Bogotá 2017 · Colombia", badge: "TALK", url: "https://wordpress.tv/2018/09/13/maryl-gonzalez-como-comenzar-tu-comunidad-de-wordpress-en-tu-localidad/" },
  { date: "Jul 2017", title: "WordPress Basics: Workshop & Meetup", subtitle: "WordPress Básico (Workshop & Meetup)", venue: "Campus Party México", badge: "WORKSHOP" },
  { date: "Jul 2017", title: "Web Design Patterns & Trends 2017", subtitle: "Patrones y tendencias de diseño Web 2017", venue: "Talent Woman · Campus Party México", badge: "TALK" },
  { date: "Jun 2017", title: "How to Build Your Website with WordPress from Scratch", subtitle: "Cómo crear tu sitio Web con WordPress desde 0", venue: "TechWo Community", badge: "TALK" },
  { date: "Jun 2017", title: "How to Build Your Website with WordPress from Scratch (Workshop)", subtitle: "Cómo crear tu sitio Web con WordPress desde 0: Workshop", venue: "TechWo Community", badge: "WORKSHOP" },
  { date: "Jun 2017", title: "1st Meetup: Introduction to WordPress Guadalajara", subtitle: "1er Meetup: Introducción a WordPress Guadalajara", venue: "WordPress Guadalajara", badge: "TALK" },
  { date: "Feb 2017", title: "UX Nights GDL: UI Design Patterns & Trends", subtitle: "UX Nights GDL: Patrones y Tendencias de diseño UI", venue: "UX Nights GDL", badge: "TALK" },
  { date: "Sep 2016", title: "#devHangout: Design Thinking", venue: "devHangout", badge: "TALK" },
  { date: "Jul 2016", title: "Campus Party 2016: Design Thinking", venue: "Campus Party México", badge: "TALK" },
  { date: "May 2016", title: "Design Thinking (Workshop)", venue: "Tech Women Community", badge: "WORKSHOP" },
  { date: "Mar 2016", title: "Technovation Challenge Masterclass: How to Monetize Your App", venue: "Technovation Challenge", badge: "WORKSHOP" },
  { date: "Jun 2015", title: "Mobile App Design & Development (Native & Hybrid)", subtitle: "Diseño y desarrollo de Apps Móviles (Nativas e Híbridas)", venue: "Campus Party 2015 · UdeG & Tech Women Community", badge: "TALK" },
];

const STUDIO_EXPERIMENTS = [
  { image: "/images/wip/luuvi-brand.webp", label: "Luuvi", hint: "Brand identity" },
  { image: "/images/wip/flowsuite-brand.webp", label: "FlowSuite", hint: "Brand identity" },
  { image: "/images/wip/wpbueno-mascot.webp", label: "WPBueno", hint: "Mascot illustration" },
  { image: "/images/wip/gardensage-app.webp", label: "GardenSage™", hint: "Mobile app screens" },
  { image: "/images/wip/lattia-portrait-hero.webp", label: "Lattia", hint: "Hero visual" },
  { image: "/images/wip/lattia-aurea-portrait.webp", label: "Lattia", hint: "Áurea, AI collaborator" },
  { image: "/images/wip/flowsuite-landing.webp", label: "FlowSuite", hint: "Landing page" },
  { image: "/images/wip/wpbueno-landing.webp", label: "WPBueno", hint: "Landing hero" },
  { image: "/images/wip/wpbueno-onboarding.webp", label: "WPBueno", hint: "Onboarding flow" },
  { image: "/images/wip/lattia-reality-eye.webp", label: "Lattia", hint: "Editorial art" },
];

const TESTIMONIALS = [
  {
    quote:
      "The App Chefs' team helped us transform our website, providing an e-Commerce solution far superior to our previous site with a streamlined user experience.",
    name: "Gabrielle Richardson",
    role: "Marketing Manager · Ten Minutes by Tractor",
    url: "https://www.tenminutesbytractor.com.au/",
  },
  {
    quote:
      "Ash, Maryl and team don't just become your Dev/Design partner, but also your friend. They are 110% committed to the success of your web, app, or software launch.",
    name: "Weston Woodward",
    role: "Founder · Woodward Media",
  },
  {
    quote:
      "The team's work is genuinely deep and thoughtfully crafted. Both the GardenSage™ app and our new site generated positive feedback from every direction: our team, our users, and our partners.",
    name: "Bert Wahlen",
    role: "Founder · SmartPlant®",
    url: "https://www.smartplanthome.com/",
  },
];

const JOURNAL_POSTS = [
  {
    slug: "the-91gb-file-my-ai-assistant-left-behind",
    title: "The 91 GB File My AI Assistant Left on My Laptop",
    excerpt:
      "My disk hit 98% full and I blamed the WordPress migration. The project was 584 MB. One Codex session file was 91.5 GiB of base64 PNGs. How I found it, what I deleted, and the five habits I picked up after.",
    date: "August 22, 2026",
    readTime: "6 min read",
    tags: ["AI-Native", "Dev Tools"],
    coverImage: "/images/blog/blog-91gb-2026.webp",
    fallbackLabel: "91 GB",
  },
  {
    slug: "design-md-real-example-wpbueno",
    title: "How I Write a DESIGN.md Before Writing Any Code",
    excerpt:
      "The real DESIGN.md (colors, type scale, component specs, and all) that keeps WPBueno's landing page, dashboard, and Storybook system speaking the same visual language. Real tokens, real reasoning, copy-paste structure.",
    date: "August 9, 2026",
    readTime: "7 min read",
    tags: ["AI-Native", "Design Systems"],
    coverImage: "/images/blog/blog-design-md-2026.webp",
    fallbackLabel: "✦",
  },
];

const RECORD_THEMES = [
  { accent: "#7652ba", tint: "#ece3fc", wash: "#ece3fc55" },
  { accent: "#28786d", tint: "#d5eee4", wash: "#d5eee455" },
  { accent: "#a35040", tint: "#f7dfd3", wash: "#f7dfd355" },
  { accent: "#436ca5", tint: "#dce8fa", wash: "#dce8fa55" },
];

const ATMOSPHERE_STOPS = [
  { trigger: "[data-hero]", bg: "#f1edfc", ink: "#29213a", muted: "#776586", accent: "#493be5", glow: "#c9b5f4", x: 22, rotation: -25 },
  { trigger: "#about", bg: "#f0e9fa", ink: "#30253e", muted: "#78638a", accent: "#493be5", glow: "#b9a3e5", x: 28, rotation: 210 },
  { trigger: "#credentials", bg: "#e5efe9", ink: "#283c38", muted: "#58766d", accent: "#493be5", glow: "#a8ddd0", x: -25, rotation: 240 },
  { trigger: "#talks", bg: "#eee6f8", ink: "#30253e", muted: "#78638a", accent: "#493be5", glow: "#c9b5f4", x: 25, rotation: 270 },
  { trigger: "#studio", bg: "#e4eef6", ink: "#283240", muted: "#63778a", accent: "#493be5", glow: "#b8cdef", x: -25, rotation: 245 },
  { trigger: "#kind-words", bg: "#eee5f6", ink: "#38243d", muted: "#81617e", accent: "#493be5", glow: "#c9b5f4", x: 25, rotation: 275 },
  { trigger: "#journal", bg: "#e5eee7", ink: "#283c38", muted: "#58766d", accent: "#493be5", glow: "#a8ddd0", x: -20, rotation: 305 },
  { trigger: "#contact", bg: "#f1dfe9", ink: "#38243d", muted: "#81617e", accent: "#493be5", glow: "#d5acec", x: -20, rotation: 275 },
];

/* ---------------- Helpers ---------------- */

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
            <span key={cIdx} className="magic-letter relative inline-block" aria-hidden="true">
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

function SectionHeading({
  label,
  title,
  accent,
}: {
  label: string;
  title: string;
  accent: string;
}) {
  return (
    <div data-reveal="true">
      <p className="text-[8px] leading-[1.6] tracking-[0.15em] text-[var(--journey-muted,#78638a)] md:text-[9px]">
        {label}
      </p>
      <h2
        data-kinetic="true"
        aria-label={`${title} ${accent}`}
        className="mt-[20px] cursor-default text-[10.5vw] leading-[1.1] font-normal tracking-[-0.04em] md:text-[clamp(40px,5vw,78px)]"
      >
        <span className="mr-[0.26em] inline-block">
          <KineticWords text={title} />
        </span>
        <em
          style={{ fontFamily: DISPLAY_FONT }}
          className="font-normal italic text-[var(--journey-accent,#493be5)]"
        >
          <KineticWords text={accent} />
        </em>
      </h2>
    </div>
  );
}

function JournalCover({
  src,
  alt,
  fallback,
}: {
  src: string;
  alt: string;
  fallback: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <>
        <span
          style={{ fontFamily: DISPLAY_FONT }}
          className="text-[26vw] tracking-[-0.05em] transition-transform duration-700 group-hover:scale-[1.045] md:text-[clamp(40px,8vw,140px)]"
        >
          {fallback}
        </span>
        <span className="absolute bottom-[22px] left-[25px] text-[8px] tracking-[0.12em]">
          FIELD NOTES / MARYL GONZALEZ
        </span>
      </>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
    />
  );
}

/* ---------------- About Page ---------------- */

export default function AboutPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<((subtitle?: string) => Promise<void>) | null>(null);

  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showAllStudio, setShowAllStudio] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const registerTrigger = useCallback((fn: (subtitle?: string) => Promise<void>) => {
    transitionRef.current = fn;
  }, []);

  const navigateWithMagic = useCallback(
    async (href: string, subtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      await transitionRef.current?.(subtitle);
      if (href === "/about") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        router.push(href);
      }
    },
    [router]
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [showAllStudio]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      gsap.from("[data-page-title]", { opacity: 0, y: 45, duration: 1.1, ease: "power3.out" });

      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 30,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-skill-bar]", root).forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: { trigger: bar, start: "top 92%", once: true },
          }
        );
      });

      gsap.to("[data-scroll-progress]", {
        scaleX: 1,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
      });
    }, root);

    if (window.matchMedia("(pointer: fine)").matches) {
      root.querySelectorAll<HTMLElement>("[data-kinetic]").forEach((el) => {
        const chars = Array.from(el.querySelectorAll<HTMLElement>(".magic-letter"));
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
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(chars);
        });
      });

      root.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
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
          gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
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

      // 3D tilt on portrait & studio images
      root.querySelectorAll<HTMLElement>("[data-about-visual]").forEach((el) => {
        let rect: DOMRect | null = null;
        const onEnter = () => {
          rect = el.getBoundingClientRect();
        };
        const onMove = (e: PointerEvent) => {
          if (!rect) return;
          const rx = (e.clientX - rect.left) / rect.width - 0.5;
          const ry = (e.clientY - rect.top) / rect.height - 0.5;
          gsap.to(el, {
            rotationY: 13 * rx,
            rotationX: -(11 * ry),
            transformPerspective: 1000,
            scale: 1.025,
            duration: 0.65,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        const onLeave = () => {
          gsap.to(el, {
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            duration: 1,
            ease: "elastic.out(1, 0.6)",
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
          gsap.killTweensOf(el);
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
        rotation = gsap.utils.interpolate(t.previous.rotation, t.next.rotation, eased);
        pulse = Math.sin(raw * Math.PI);
      }

      Object.entries(blended).forEach(([key, val]) => root.style.setProperty(key, val));
      if (halo) {
        halo.style.transform = `translate3d(${x}%, 0px, 0px) rotate(${rotation}deg) scale(${1 + 0.25 * pulse})`;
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

  const activeQuote = TESTIMONIALS[quoteIdx];
  const visibleStudio = showAllStudio ? STUDIO_EXPERIMENTS : STUDIO_EXPERIMENTS.slice(0, 4);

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
      {/* Fixed Rotating Conic Halo */}
      {!isPaused && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div
            data-atmosphere-halo="true"
            className="absolute -top-[17%] -left-[8%] h-[135vh] w-[115vw] rounded-full opacity-[0.28] blur-[22px] will-change-transform"
            style={{
              background:
                "conic-gradient(from 15deg, transparent 10%, var(--journey-glow) 24%, #e4fff1aa 30%, transparent 42%, var(--journey-glow) 68%, #dfb9ef99 77%, transparent 89%)",
              WebkitMaskImage: "radial-gradient(#0000 30%, #000 48% 53%, #0000 69%)",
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

      <MagicTransitionOverlay isPlaying={!isPaused} playOnMount={false} onRegisterTrigger={registerTrigger} />
      <SpellCursor isPlaying={!isPaused} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isLightSurface
        onHomeClick={() => navigateWithMagic("/", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")}
        onWorkClick={() => navigateWithMagic("/work", "ANOTHER WORLD, THE SAME WONDER.")}
        onServicesClick={() => navigateWithMagic("/service", "ANOTHER WORLD, THE SAME WONDER.")}
        onAboutClick={() => navigateWithMagic("/about", "ANOTHER WORLD, THE SAME WONDER.")}
      />

      <main id="content" className="relative z-10 w-full">
        {/* 1. Hero */}
        <header
          data-hero="true"
          className="relative overflow-hidden px-[6%] pt-[130px] pb-[65px] md:px-[7%] md:pt-[180px] md:pb-[100px]"
        >
          <p className="text-[9px] tracking-[0.16em] text-[var(--journey-muted,#78638a)]">
            THE HUMAN BEHIND THE PIXELS
          </p>

          <h1
            data-page-title="true"
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-[28px] text-[13vw] leading-[1.04] font-normal tracking-[-0.04em] md:mt-[40px] md:text-[clamp(65px,8.5vw,142px)]"
          >
            A curious mind.
            <br />
            <em className="italic text-[#493be5]">A hands-on maker.</em>
          </h1>

          <div className="mt-[28px] flex flex-col justify-between gap-8 md:mt-[40px] md:flex-row md:items-end md:gap-[50px]">
            <p className="max-w-[500px] text-[14px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[16px]">
              I’m Maryl Gonzalez, a Product Designer &amp; Design Engineer based
              in Kansas City, KS, originally from Guadalajara, México.
            </p>
            <nav aria-label="About chapters" className="flex flex-wrap gap-[20px] text-[12px] md:gap-[25px]">
              <a href="#about" className="border-b border-[#796692]/35 pb-[7px] hover:border-[#493be5] hover:text-[#493be5]">
                My story ↓
              </a>
              <a href="#experience" className="border-b border-[#796692]/35 pb-[7px] hover:border-[#493be5] hover:text-[#493be5]">
                Experience ↓
              </a>
              <a href="#credentials" className="border-b border-[#796692]/35 pb-[7px] hover:border-[#493be5] hover:text-[#493be5]">
                Credentials ↓
              </a>
              <a href="#talks" className="border-b border-[#796692]/35 pb-[7px] hover:border-[#493be5] hover:text-[#493be5]">
                Talks ↓
              </a>
            </nav>
          </div>
        </header>

        {/* 2. Biography */}
        <section
          id="about"
          className="grid grid-cols-1 items-start gap-[60px] px-[7%] pt-[25px] pb-[50px] md:grid-cols-[0.85fr_1.15fr] md:gap-[12%] md:pt-[75px] md:pb-[80px]"
        >
          <div className="mx-auto w-[80%] md:sticky md:top-[130px] md:w-full">
            <div
              data-about-visual="true"
              className="-rotate-4 overflow-hidden rounded-t-[48%] rounded-b-[3px] bg-[#d8c9e8]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="./profile_3.png"
                alt="Maryl Gonzalez, with violet and mint light across her portrait"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/portrait.jpg";
                }}
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <p className="mt-[30px] text-[8px] tracking-[0.12em]">
              DESIGNER. FOUNDER. ALWAYS CURIOUS.
            </p>
            <a
              href="/maryl-gonzalez-resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="mt-[15px] inline-flex items-center gap-[18px] border-b border-current py-[12px] text-[12px] hover:text-[var(--journey-accent,#493be5)]"
            >
              Download my résumé ↗
            </a>
          </div>

          <div className="text-[14px] leading-[1.95] text-[var(--journey-muted,#78638a)] md:text-[15px]">
            <SectionHeading label="HEY! THAT’S ME." title="A little more" accent="human." />

            <p className="mt-[25px]">
              With 13+ years across product design and branding, I now build
              products end-to-end by pairing with Claude Code and Codex.
            </p>
            <p className="mt-[25px]">
              Founder of Talexa and Co-Founder of The App Chefs, and that
              founder-level ownership is what I bring to every product I touch.
            </p>
            <p className="mt-[25px]">
              At SmartPlant, I’ve grown from UX/UI Designer in 2020 to Senior
              Product Designer and now Staff Product Designer, AI &amp; Digital
              Experiences. I lead design across GardenSage and Plant Manager,
              shaping consumer and B2B products with the CEO, product, and
              engineering teams.
            </p>

            <a
              href="#experience"
              className="mt-[25px] inline-flex items-center gap-[18px] border-b border-current py-[12px] text-[12px] text-[var(--journey-ink,#29213a)] hover:text-[var(--journey-accent,#493be5)]"
            >
              My journey at SmartPlant ↓
            </a>

            <p className="mt-[25px]">
              I’m a product designer, entrepreneur, and builder passionate about
              creating technology that feels intuitive, beautiful, and genuinely
              meaningful.
            </p>
            <p className="mt-[25px]">
              Since starting my professional design career in 2010 and working
              professionally in web from 2013, I’ve worked at the intersection
              of design, engineering, AI, and business, helping startups and
              growing companies transform ambitious ideas into products people
              love to use. My work spans UX strategy, visual design, branding,
              design systems, front-end development, and AI-native experiences,
              always with one goal: turning complexity into clarity.
            </p>
            <p className="mt-[25px]">
              I believe great products aren’t just functional: they create
              trust, inspire curiosity, and make people’s lives a little better
              every time they’re used.
            </p>
            <p className="mt-[25px]">
              That belief has led me to build companies, launch digital
              products, mentor teams, create communities, and explore how
              thoughtful design can bridge technology with human connection.
              Whether I’m designing an AI-powered platform, crafting a brand
              identity, or imagining a physical space where people gather, I’m
              always asking the same question:
            </p>

            <blockquote
              style={{ fontFamily: DISPLAY_FONT }}
              className="my-[36px] text-[28px] leading-[1.35] font-normal text-[var(--journey-accent,#493be5)] md:text-[32px]"
            >
              How can this experience make someone feel seen, empowered, and
              delighted?
            </blockquote>

            <p className="mt-[25px]">
              My process blends systems thinking with craftsmanship. I care
              deeply about the details (interaction, typography, motion,
              storytelling, and visual hierarchy), but I never lose sight of the
              bigger picture. Every interface is part of a larger experience.
              Every product is part of someone’s story.
            </p>
            <p className="mt-[25px]">
              I built my first websites at fourteen. Back then, I was captivated
              by the magic behind popular Flash websites—their movement, playful
              interactions, and incredible effects. They inspired me to explore
              the intersection of technology and creativity, a curiosity that
              still shapes everything I make.
            </p>
            <p className="mt-[25px]">
              Outside of work, I’m endlessly curious. I’m inspired by emerging
              technology, thoughtful architecture, editorial photography,
              psychology, spirituality, and the small moments where design
              quietly improves everyday life. I also create documentaries under
              Lattia Media and compose original music under Lattia Music,
              exploring storytelling as an independent amateur producer and
              singer. Those influences shape not only how I design, but also how
              I lead, collaborate, and build.
            </p>

            <blockquote
              style={{ fontFamily: DISPLAY_FONT }}
              className="my-[36px] text-[28px] leading-[1.35] font-normal text-[var(--journey-accent,#493be5)] md:text-[32px]"
            >
              I don’t just enjoy creating products.
              <br />I love creating experiences that people remember.
            </blockquote>

            <a
              href="https://www.linkedin.com/in/marylgonzalez"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-[18px] border-b border-current py-[12px] text-[12px] text-[var(--journey-ink,#29213a)] hover:text-[var(--journey-accent,#493be5)]"
            >
              Find me on LinkedIn ↗
            </a>
          </div>
        </section>

        {/* 3. Compact Recognition */}
        <section
          id="recognition"
          aria-labelledby="recognition-title"
          className="grid grid-cols-1 items-start gap-[40px] px-[6%] py-[56px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-[clamp(40px,8vw,140px)] md:px-[5.5%] md:py-[70px]"
        >
          <div data-reveal="true">
            <p className="text-[10px] tracking-[0.14em] text-[var(--journey-muted,#78638a)]">
              RECOGNITION / 2026
            </p>
            <h2
              id="recognition-title"
              className="mt-[24px] text-[clamp(36px,4vw,56px)] leading-[1.08] font-normal tracking-[-0.05em]"
            >
              Selected &amp;{" "}
              <em
                style={{ fontFamily: DISPLAY_FONT }}
                className="font-normal italic text-[var(--journey-accent,#493be5)]"
              >
                recognized.
              </em>
            </h2>
            <p className="mt-[24px] max-w-[330px] text-[14px] leading-[1.85] text-[var(--journey-muted,#78638a)]">
              Thoughtfully designed. Independently built. Recognized by the
              creative web community.
            </p>
          </div>

          <div data-reveal="true">
            <p className="pb-[24px] text-[10px] tracking-[0.14em]">
              MARYL GONZALEZ — PORTFOLIO
            </p>
            <ul className="m-0 list-none p-0">
              {RECOGNITION.map((rec) => (
                <li key={rec.id} className="border-t border-current/25 py-[24px] last:border-b">
                  <div className="flex flex-wrap items-baseline justify-between gap-[12px_24px]">
                    <h3 className="text-[clamp(30px,3vw,44px)] leading-[1.2] font-normal tracking-[-0.04em]">
                      {rec.organization}
                    </h3>
                    <time dateTime={rec.date} className="text-[12px]">
                      {rec.dateLabel}
                    </time>
                  </div>
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-[8px] inline-flex min-h-[44px] items-center gap-[16px] text-[13px] underline decoration-transparent underline-offset-[5px] hover:decoration-current"
                  >
                    <span>{rec.label}</span>
                    <ArrowUpRight
                      size={17}
                      className="transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Experience — Growing with SmartPlant. */}
        <section id="experience" className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="SELECTED EXPERIENCE · JUN 2020–PRESENT"
            title="Growing with"
            accent="SmartPlant."
          />
          <p className="mt-[25px] max-w-[580px] text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[15px]">
            From the first Smart Plant Home app to GardenSage and Plant Manager:
            designing the tools, systems, and AI experiences that help people
            and plant businesses grow.
          </p>

          <div className="mt-[55px] space-y-4">
            {EXPERIENCE.map((item, idx) => {
              const theme = RECORD_THEMES[idx % RECORD_THEMES.length];
              return (
                <article
                  key={item.role}
                  style={{ background: `linear-gradient(100deg, ${theme.wash}, transparent 65%)` }}
                  className="group grid grid-cols-1 gap-[18px] rounded-[12px] border-t border-[#796692]/15 p-[25px_18px] transition-all duration-400 md:grid-cols-[190px_1fr] md:gap-[40px] md:p-[30px_24px]"
                >
                  <div className="flex items-center gap-[13px] md:items-start">
                    <span
                      style={{ color: theme.accent }}
                      className="shrink-0 text-[24px] leading-none transition-transform duration-500 group-hover:scale-110 group-hover:rotate-90 md:text-[29px]"
                    >
                      ✦
                    </span>
                    <time className="text-[11px] leading-[1.7] text-[#625572] md:pt-[4px]">
                      {item.date}
                    </time>
                  </div>

                  <div>
                    <h3 className="text-[22px] font-normal tracking-[-0.025em] md:text-[24px]">
                      {item.role}
                    </h3>
                    <span
                      style={{ backgroundColor: theme.tint, color: theme.accent }}
                      className="mt-[12px] inline-flex rounded-[30px] px-[12px] py-[7px] text-[10px] tracking-[0.06em]"
                    >
                      {item.badge}
                    </span>
                    <ul className="mt-[20px] max-w-[850px] list-disc space-y-3 pl-[18px] text-[13px] leading-[1.85] text-[var(--journey-muted,#78638a)] md:text-[14px]">
                      {item.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. Skills — The Practice */}
        <section className="px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="THE PRACTICE"
            title="Skills that connect"
            accent="the dots."
          />

          <div className="mt-[50px] grid grid-cols-1 gap-x-[8%] gap-y-[40px] md:grid-cols-2">
            {SKILLS.map((skill) => (
              <div key={skill.name} className="flex flex-wrap justify-between gap-[15px] text-[14px]">
                <span>{skill.name}</span>
                <b className="text-[12px] font-normal">{skill.pct}%</b>
                <div className="h-[4px] w-full bg-[#796692]/15">
                  <i
                    data-skill-bar="true"
                    style={{ width: `${skill.pct}%` }}
                    className="block h-full origin-left bg-gradient-to-r from-[#c9c2ff] to-[#493be5]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Credentials — 12 Items */}
        <section id="credentials" className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="ALWAYS LEARNING"
            title="Certifications &"
            accent="education."
          />

          <div className="mt-[55px] space-y-3">
            {CREDENTIALS.map((rec, idx) => {
              const theme = RECORD_THEMES[idx % RECORD_THEMES.length];
              return (
                <article
                  key={`${rec.date}-${rec.title}`}
                  style={{ background: `linear-gradient(100deg, ${theme.wash}, transparent 65%)` }}
                  className="group grid grid-cols-1 gap-[18px] rounded-[12px] border-t border-[#796692]/15 p-[25px_18px] transition-all duration-400 md:grid-cols-[150px_1fr] md:gap-[40px] md:p-[30px_24px]"
                >
                  <div className="flex items-center gap-[13px] md:items-start">
                    <span
                      style={{ color: theme.accent }}
                      className="shrink-0 text-[24px] leading-none transition-transform duration-500 group-hover:scale-110 group-hover:rotate-90 md:text-[29px]"
                    >
                      ✦
                    </span>
                    <time className="text-[11px] leading-[1.7] text-[#625572] md:pt-[4px]">
                      {rec.date}
                    </time>
                  </div>

                  <div>
                    <h3 className="text-[22px] font-normal tracking-[-0.025em] md:text-[24px]">
                      {rec.title}
                    </h3>
                    <p className="mt-[8px] text-[13px] leading-[1.7] text-[var(--journey-muted,#78638a)]">
                      {rec.issuer}
                    </p>
                    <div className="mt-[14px] flex flex-wrap items-center gap-[12px]">
                      <span
                        style={{ backgroundColor: theme.tint, color: theme.accent }}
                        className="inline-flex rounded-[30px] px-[12px] py-[7px] text-[10px] tracking-[0.06em]"
                      >
                        {rec.badge}
                      </span>
                      <span className="text-[10px] tracking-[0.04em] text-[var(--journey-muted,#78638a)]">
                        {rec.location}
                      </span>
                    </div>
                    {rec.certUrl && (
                      <a
                        href={rec.certUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-[15px] inline-block text-[11px] underline underline-offset-4 hover:text-[var(--journey-accent,#493be5)]"
                      >
                        View certificate ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 7. Talks & Workshops — 19 Items */}
        <section id="talks" className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="SHARING IS CARING"
            title="Talks &"
            accent="workshops."
          />
          <p className="mt-[25px] max-w-[580px] text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[15px]">
            I love sharing what I learn with agencies, companies, and tech
            communities.
          </p>

          <div className="mt-[55px] space-y-3">
            {TALKS.map((talk, idx) => {
              const theme = RECORD_THEMES[idx % RECORD_THEMES.length];
              return (
                <article
                  key={`${talk.date}-${talk.title}`}
                  style={{ background: `linear-gradient(100deg, ${theme.wash}, transparent 65%)` }}
                  className="group grid grid-cols-1 gap-[18px] rounded-[12px] border-t border-[#796692]/15 p-[25px_18px] transition-all duration-400 md:grid-cols-[150px_1fr] md:gap-[40px] md:p-[30px_24px]"
                >
                  <div className="flex items-center gap-[13px] md:items-start">
                    <span
                      style={{ color: theme.accent }}
                      className="shrink-0 text-[24px] leading-none transition-transform duration-500 group-hover:scale-110 group-hover:rotate-90 md:text-[29px]"
                    >
                      ✦
                    </span>
                    <time className="text-[11px] leading-[1.7] text-[#625572] md:pt-[4px]">
                      {talk.date}
                    </time>
                  </div>

                  <div>
                    <h3 className="text-[22px] font-normal tracking-[-0.025em] md:text-[24px]">
                      {talk.url ? (
                        <a
                          href={talk.url}
                          target="_blank"
                          rel="noreferrer"
                          className="transition-colors hover:text-[var(--journey-accent,#493be5)]"
                        >
                          {talk.title} ↗
                        </a>
                      ) : (
                        talk.title
                      )}
                    </h3>
                    {talk.subtitle && (
                      <p className="mt-[8px] text-[13px] leading-[1.7] text-[var(--journey-muted,#78638a)]">
                        <em>{talk.subtitle}</em>
                      </p>
                    )}
                    <p className="mt-[6px] text-[13px] leading-[1.7] text-[var(--journey-muted,#78638a)]">
                      {talk.venue}
                    </p>
                    <span
                      style={{ backgroundColor: theme.tint, color: theme.accent }}
                      className="mt-[12px] inline-flex rounded-[30px] px-[12px] py-[7px] text-[10px] tracking-[0.06em]"
                    >
                      {talk.badge}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 8. Studio — Currently conjuring. */}
        <section id="studio" className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="BEHIND THE MAGIC"
            title="Currently"
            accent="conjuring."
          />
          <p className="mt-[25px] max-w-[580px] text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[15px]">
            A peek behind the curtain, where brand systems, products, and visuals
            are taking shape in the studio.
          </p>

          <div className="mt-[50px] mb-[35px] grid grid-cols-1 gap-[36px] md:grid-cols-2 md:gap-x-[5%] md:gap-y-[65px]">
            {visibleStudio.map((item, idx) => (
              <figure key={item.image} className={idx % 2 === 1 ? "md:pt-[55px]" : ""}>
                <div
                  data-about-visual="true"
                  className="group relative aspect-[1.6] overflow-hidden bg-[#e8e5ff]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={`${item.label}: ${item.hint}`}
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                  />
                  <span className="absolute top-[20px] left-[20px] rounded-[25px] bg-[#fcfbf8]/90 px-[15px] py-[10px] text-[8px] tracking-[0.08em] text-[#493b68]">
                    IN THE MAKING · {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <figcaption className="mt-[20px] flex items-baseline justify-between">
                  <h3 className="text-[25px] font-normal md:text-[28px]">{item.label}</h3>
                  <p className="text-[10px] text-[var(--journey-muted,#78638a)] md:text-[12px]">
                    {item.hint}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <button
            type="button"
            aria-expanded={showAllStudio}
            onClick={() => setShowAllStudio((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-[18px] border-b border-current py-[12px] text-[12px] hover:text-[var(--journey-accent,#493be5)]"
          >
            {showAllStudio
              ? "Show fewer experiments"
              : `Explore all ${STUDIO_EXPERIMENTS.length} experiments`}
            <Plus size={18} className={`transition-transform duration-300 ${showAllStudio ? "rotate-45" : ""}`} />
          </button>
        </section>

        {/* 9. Kind Words */}
        <section id="kind-words" className="scroll-mt-[86px] px-[6%] py-[75px] text-center md:px-[5.5%] md:py-[115px]">
          <SectionHeading
            label="KIND WORDS"
            title="Good work starts with"
            accent="good people."
          />
          <p className="mx-auto mt-[25px] max-w-[580px] text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)] md:text-[15px]">
            Words from clients I’ve partnered with through The App Chefs, the
            design &amp; development studio I co-founded.
          </p>

          <div className="mx-auto mt-[60px] min-h-[310px] max-w-[1060px]" aria-live="polite" aria-atomic="true">
            <figure key={quoteIdx}>
              <blockquote
                style={{ fontFamily: DISPLAY_FONT }}
                className="text-[29px] leading-[1.3] font-normal tracking-[-0.02em] md:text-[clamp(28px,3.5vw,53px)]"
              >
                “{activeQuote.quote}”
              </blockquote>
              <figcaption className="mt-[35px] flex flex-col gap-[8px] text-[12px]">
                <strong>{activeQuote.name}</strong>
                {activeQuote.url ? (
                  <a
                    href={activeQuote.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[var(--journey-muted,#78638a)] hover:text-[var(--journey-accent,#493be5)]"
                  >
                    {activeQuote.role} ↗
                  </a>
                ) : (
                  <span className="text-[11px] text-[var(--journey-muted,#78638a)]">
                    {activeQuote.role}
                  </span>
                )}
              </figcaption>
            </figure>
          </div>

          <div className="mt-[35px] flex items-center justify-center gap-[28px] text-[10px]">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setQuoteIdx((prev) => (prev + TESTIMONIALS.length - 1) % TESTIMONIALS.length)}
              className="cursor-pointer rounded-full border border-[#796692]/25 p-[14px] transition-colors hover:bg-[#c9c2ff]/55"
            >
              <ArrowLeft size={20} />
            </button>
            <span>0{quoteIdx + 1} / 0{TESTIMONIALS.length}</span>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
              className="cursor-pointer rounded-full border border-[#796692]/25 p-[14px] transition-colors hover:bg-[#c9c2ff]/55"
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </section>

        {/* 10. Journal */}
        <section id="journal" className="scroll-mt-[86px] px-[6%] py-[75px] md:px-[5.5%] md:py-[115px]">
          <div className="flex flex-col justify-between gap-[22px] md:flex-row md:items-end md:gap-[35px]">
            <SectionHeading
              label="NOTES FROM MY CORNER OF THE INTERNET"
              title="The"
              accent="journal."
            />
            <Link
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                navigateWithMagic("/blog", "ANOTHER WORLD, THE SAME WONDER.");
              }}
              className="inline-flex w-fit items-center gap-[18px] border-b border-current py-[12px] text-[12px] hover:text-[var(--journey-accent,#493be5)]"
            >
              All stories <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="mt-[50px] grid grid-cols-1 gap-[36px] md:grid-cols-2 md:gap-[5%]">
            {JOURNAL_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                data-cursor="READ"
                className="group block"
              >
                <div className="relative flex aspect-[1.6] items-center justify-center overflow-hidden bg-[radial-gradient(at_25%_20%,#d7b5ed,transparent_65%),#ded8f5] text-[#493be5]">
                  <JournalCover
                    src={post.coverImage}
                    alt={post.title}
                    fallback={post.fallbackLabel}
                  />
                </div>
                <p className="mt-[25px] text-[9px] tracking-[0.15em] text-[var(--journey-muted,#78638a)]">
                  {post.tags.join(" / ")}
                </p>
                <h3
                  style={{ fontFamily: DISPLAY_FONT }}
                  className="my-[14px] text-[30px] leading-[1.15] font-normal md:text-[clamp(25px,2.6vw,40px)]"
                >
                  {post.title}
                </h3>
                <p className="text-[13px] leading-[1.8] text-[var(--journey-muted,#78638a)]">
                  {post.excerpt}
                </p>
                <span className="mt-[25px] flex items-center gap-[12px] text-[10px]">
                  {post.date} · {post.readTime}
                  <ArrowUpRight size={18} className="ml-auto" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 11. Shared Contact Footer */}
        <ContactFooter isPlaying={!isPaused} />
      </main>
    </div>
  );
}