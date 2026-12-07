"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface MagicTransitionOverlayProps {
  isPlaying: boolean;
  /** Play automatically when the home page first loads (default: true) */
  playOnMount?: boolean;
  /** How long to hold before bursting open on initial load in ms (default: 1600) */
  holdDurationMs?: number;
  /** Registers the trigger function for page/section transitions */
  onRegisterTrigger?: (triggerFn: (subtitle?: string) => Promise<void>) => void;
}

const STAR_COUNT = 32;
const BURST_COLORS = ["#d7c6ff", "#b3e6db", "#eac5ed"];

export default function MagicTransitionOverlay({
  isPlaying,
  playOnMount = true,
  holdDurationMs = 1600,
  onRegisterTrigger,
}: MagicTransitionOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const statusLabelRef = useRef<HTMLSpanElement>(null);
  const statusIconRef = useRef<HTMLSpanElement>(null);

  const [isInitialIntro, setIsInitialIntro] = useState(true);
  const [subtitle, setSubtitle] = useState(
    "THOUGHTFULLY MADE. BEAUTIFULLY FELT."
  );

  const busyRef = useRef(false);
  const activeRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const revealFnRef = useRef<(fast?: boolean) => void>(() => {});
  const ctxRef = useRef<gsap.Context | null>(null);
  const prevOverflowRef = useRef<string>("");

  const unlockScroll = useCallback(() => {
    document.body.style.overflow = prevOverflowRef.current;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Core GSAP sequence matching intro-module + experience-module CSS & math
  const runSequence = useCallback(
    ({
      initial,
      customSubtitle,
      holdMs,
      onMidpoint,
    }: {
      initial: boolean;
      customSubtitle: string;
      holdMs: number;
      onMidpoint?: () => void;
    }) => {
      const overlay = overlayRef.current;
      const burst = burstRef.current;
      if (!overlay) {
        onMidpoint?.();
        return;
      }

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (!isPlaying || reduceMotion) {
        overlay.style.display = "none";
        onMidpoint?.();
        return;
      }

      clearTimer();
      ctxRef.current?.revert();

      busyRef.current = true;
      activeRef.current = true;
      setIsInitialIntro(initial);
      setSubtitle(customSubtitle);

      prevOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const isMobile = window.innerWidth < 768;
      let revealed = false;

      if (statusLabelRef.current) {
        statusLabelRef.current.textContent = "GATHERING A LITTLE WONDER…";
      }
      if (statusIconRef.current) {
        statusIconRef.current.textContent = "✦";
      }

      const ctx = gsap.context(() => {
        if (initial) {
          overlay.removeAttribute("data-phase");
          gsap.set(overlay, {
            display: "grid",
            opacity: 1,
            clipPath: "none",
            "--portal": "0%",
          });
        } else {
          // Page-to-page transition enters via expanding circle clip-path
          overlay.removeAttribute("data-phase");
          gsap.set(overlay, {
            display: "grid",
            opacity: 1,
            "--portal": "0%",
            clipPath: "circle(0% at 50% 48%)",
          });
          gsap.to(overlay, {
            clipPath: "circle(150% at 50% 48%)",
            duration: isMobile ? 0.45 : 0.65,
            ease: "power3.inOut",
          });
        }

        // Logo blur-in
        gsap.fromTo(
          "[data-intro-logo]",
          {
            opacity: 0,
            scale: 0.65,
            filter: "blur(15px) brightness(2.8) saturate(.5)",
          },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px) brightness(2.8) saturate(.5)",
            duration: initial ? (isMobile ? 0.8 : 1.2) : 0.55,
            ease: "power3.out",
          }
        );

        // Ring 1 & Ring 2 entrance sweep + continuous opposing circulation
        gsap.fromTo(
          "[data-intro-ring='one']",
          { rotation: -80, scale: 0.7, opacity: 0 },
          {
            rotation: 35,
            scale: 1,
            opacity: 1,
            duration: initial ? (isMobile ? 1.4 : 2.3) : 0.9,
            ease: "power2.out",
            onComplete: () => {
              gsap.to("[data-intro-ring='one']", {
                rotation: "+=360",
                duration: 24,
                repeat: -1,
                ease: "none",
              });
            },
          }
        );

        gsap.fromTo(
          "[data-intro-ring='two']",
          { rotation: 65, scale: 0.7, opacity: 0 },
          {
            rotation: -25,
            scale: 1,
            opacity: 1,
            duration: initial ? (isMobile ? 1.4 : 2.3) : 0.9,
            ease: "power2.out",
            onComplete: () => {
              gsap.to("[data-intro-ring='two']", {
                rotation: "-=360",
                duration: 18,
                repeat: -1,
                ease: "none",
              });
            },
          }
        );

        // 32 golden-angle stars
        gsap.fromTo(
          "[data-intro-star]",
          { opacity: 0, scale: 0, x: 0, y: 0 },
          {
            opacity: 0.8,
            scale: 1,
            x: (i: number) => Math.cos(2.399 * i) * (100 + (i % 5) * 38),
            y: (i: number) => Math.sin(2.399 * i) * (80 + (i % 7) * 23),
            duration: initial ? (isMobile ? 0.95 : 1.6) : 0.65,
            stagger: initial ? (isMobile ? 0.012 : 0.018) : 0.008,
            ease: "power3.out",
          }
        );

        // Headline & eyebrow copy
        gsap.fromTo(
          "[data-intro-copy]",
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: initial ? (isMobile ? 0.6 : 0.9) : 0.45,
            delay: initial ? (isMobile ? 0.25 : 0.45) : 0.12,
            ease: "power3.out",
          }
        );
      }, overlay);

      ctxRef.current = ctx;

      const finishReveal = (fast = false) => {
        if (revealed) return;
        revealed = true;

        onMidpoint?.();
        window.dispatchEvent(new Event("maryl:intro-reveal"));

        if (statusLabelRef.current) {
          statusLabelRef.current.textContent = "A LITTLE MAGIC, READY TO UNFOLD.";
        }
        if (statusIconRef.current) {
          statusIconRef.current.textContent = "READY";
        }

        overlay.setAttribute("data-phase", "reveal");

        ctx.add(() => {
          // Star burst on separate unmasked z-[151] layer
          const burstNodes = burst?.children;
          if (burst && burstNodes && !fast) {
            gsap.set(burst, { display: "block" });
            gsap.fromTo(
              burstNodes,
              {
                x: (i: number) => Math.cos(2.399 * i) * (100 + (i % 5) * 38),
                y: (i: number) => Math.sin(2.399 * i) * (80 + (i % 7) * 23),
                opacity: 1,
                scale: 0.7,
                rotation: 0,
              },
              {
                x: (i: number) =>
                  Math.cos(2.399 * i) * window.innerWidth * (0.5 + (i % 4) * 0.13),
                y: (i: number) =>
                  Math.sin(2.399 * i) * window.innerHeight * (0.55 + (i % 5) * 0.1),
                scale: (i: number) => 1.2 + (i % 3) * 0.4,
                rotation: (i: number) => (i % 2 ? 1 : -1) * 140,
                duration: 1.65,
                stagger: 0.003,
                ease: "power3.out",
              }
            );
            gsap.to(burstNodes, {
              opacity: 0,
              duration: 0.8,
              delay: 0.65,
              stagger: 0.003,
              onComplete: () => {
                burst.style.display = "none";
              },
            });
          }

          // Portal mask reveal (--portal: 0% -> 150%)
          gsap
            .timeline({
              onComplete: () => {
                overlay.style.display = "none";
                overlay.removeAttribute("data-phase");
                activeRef.current = false;
                busyRef.current = false;
                unlockScroll();
              },
            })
            .to("[data-intro-star]", { opacity: 0, duration: 0.1 }, 0)
            .to(
              "[data-intro-copy], [data-intro-logo], [data-intro-ring]",
              {
                opacity: 0,
                scale: 0.85,
                duration: fast ? 0.15 : isMobile ? 0.35 : 0.55,
                ease: "power2.in",
              },
              0.1
            )
            .to(
              overlay,
              {
                "--portal": "150%",
                duration: fast ? 0.25 : isMobile ? 0.65 : 1.1,
                ease: "power3.inOut",
              },
              fast ? 0.1 : isMobile ? 0.15 : 0.25
            );
        });
      };

      revealFnRef.current = finishReveal;
      timerRef.current = window.setTimeout(() => finishReveal(false), holdMs);
    },
    [clearTimer, isPlaying, unlockScroll]
  );

  // Page-to-page trigger registered for Navbar / links
  const triggerTransition = useCallback(
    (customSubtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      return new Promise<void>((resolve) => {
        if (!isPlaying || busyRef.current) {
          resolve();
          return;
        }
        runSequence({
          initial: false,
          customSubtitle,
          holdMs: 800,
          onMidpoint: resolve,
        });
      });
    },
    [isPlaying, runSequence]
  );

  useEffect(() => {
    onRegisterTrigger?.(triggerTransition);
  }, [onRegisterTrigger, triggerTransition]);

  // Initial Home Page Load (1.6s desktop / 1.0s mobile)
  useEffect(() => {
    if (!playOnMount) return;
    const isMobile = window.innerWidth < 768;
    runSequence({
      initial: true,
      customSubtitle: "THOUGHTFULLY MADE. BEAUTIFULLY FELT.",
      holdMs: isMobile ? Math.min(1000, holdDurationMs) : holdDurationMs,
    });

    return () => {
      clearTimer();
      ctxRef.current?.revert();
      unlockScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Interactive pointer parallax on the central portal while visible
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!activeRef.current || !centerRef.current) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      gsap.to(centerRef.current, {
        x: nx * 18,
        y: ny * 14,
        rotateY: nx * 8,
        rotateX: -ny * 6,
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <>
      <div
        ref={overlayRef}
        className="magic-portal-overlay"
        aria-label="A little magic introduction"
      >
        <div className="magic-portal-top">
          <span>MARYL GONZALEZ</span>
          {isInitialIntro && (
            <button
              type="button"
              onClick={() => {
                clearTimer();
                revealFnRef.current(true);
              }}
            >
              Skip intro ↗
            </button>
          )}
        </div>

        <div ref={centerRef} className="magic-portal-center">
          <div className="magic-portal-ring" data-intro-ring="one" />
          <div className="magic-portal-ringTwo" data-intro-ring="two" />

          {Array.from({ length: STAR_COUNT }, (_, i) => (
            <span
              key={i}
              className="magic-portal-star"
              data-intro-star="true"
              style={{ fontSize: i % 4 === 0 ? 19 : 7 }}
            >
              ✦
            </span>
          ))}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.svg"
            alt="Maryl Gonzalez"
            width={120}
            height={84}
            data-intro-logo="true"
          />

          <div className="magic-portal-copy" data-intro-copy="true">
            <p>
              A little <em>magic.</em>
            </p>
            <span>{subtitle}</span>
          </div>
        </div>

        <div className="magic-portal-bottom">
          <span ref={statusLabelRef}>
            {isInitialIntro ? "GATHERING A LITTLE WONDER…" : ""}
          </span>
          <span ref={statusIconRef} role="status">
            {isInitialIntro ? "✦" : ""}
          </span>
        </div>
      </div>

      {/* Separate unmasked burst layer so flying stars stay visible over the expanding portal */}
      <div ref={burstRef} className="magic-portal-burst" aria-hidden="true">
        {Array.from({ length: STAR_COUNT }, (_, i) => (
          <span
            key={i}
            style={{
              fontSize: i % 4 === 0 ? 30 : 12,
              color: BURST_COLORS[i % 3],
            }}
          >
            ✦
          </span>
        ))}
      </div>

      <style jsx>{`
        .magic-portal-overlay {
          --portal: 0%;
          position: fixed;
          inset: 0;
          z-index: 150;
          display: none;
          place-items: center;
          overflow: hidden;
          color: #e8dfff;
          background: radial-gradient(at 50% 45%, #35234e, #150e23 65%);
          -webkit-mask-image: radial-gradient(
            circle at 50% 48%,
            transparent var(--portal),
            #000 calc(var(--portal) + 1%)
          );
          mask-image: radial-gradient(
            circle at 50% 48%,
            transparent var(--portal),
            #000 calc(var(--portal) + 1%)
          );
          user-select: none;
        }

        .magic-portal-top,
        .magic-portal-bottom {
          position: absolute;
          left: 5.5%;
          right: 5.5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 9px;
          letter-spacing: 0.12em;
          color: #c9b5de;
        }

        .magic-portal-top {
          top: 35px;
        }

        .magic-portal-top button {
          cursor: pointer;
          padding: 12px 18px;
          font-size: 10px;
          letter-spacing: 0;
          color: #e8dfff;
          border: 1px solid #c9c2ff44;
          border-radius: 40px;
          background: transparent;
          transition: background 0.25s ease, border-color 0.25s ease;
        }

        .magic-portal-top button:hover {
          background: #c9c2ff1a;
          border-color: #c9c2ff88;
        }

        .magic-portal-bottom {
          bottom: 35px;
        }

        .magic-portal-center {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: min(600px, 95vw);
          height: 480px;
          transform-style: preserve-3d;
          perspective: 900px;
        }

        .magic-portal-center img {
          position: relative;
          z-index: 2;
          width: 100px;
          height: auto;
          filter: brightness(2.8) saturate(0.5);
        }

        .magic-portal-ring,
        .magic-portal-ringTwo {
          position: absolute;
          border-radius: 50%;
          border: 1px solid #c9c2ff66;
          background: conic-gradient(
            from 45deg,
            #0000 20%,
            #b3e6db22 30%,
            #0000 50%,
            #c9c2ff30 70%,
            #0000 85%
          );
          box-shadow: inset 0 0 25px #c9c2ff1a, 0 0 40px #493be525;
          pointer-events: none;
        }

        .magic-portal-ring {
          inset: 15px 80px;
        }

        .magic-portal-ringTwo {
          inset: 55px 25px;
          border-color: #b3e6db33;
        }

        .magic-portal-copy {
          position: relative;
          z-index: 2;
          margin-top: 25px;
          text-align: center;
        }

        .magic-portal-copy p {
          font-family: var(--font-psychedelic), Georgia, serif;
          font-size: clamp(45px, 5vw, 75px);
          line-height: 1.1;
          letter-spacing: -0.03em;
          margin: 0;
        }

        .magic-portal-copy em {
          color: #c9c2ff;
          font-style: italic;
        }

        .magic-portal-copy > span {
          display: block;
          margin-top: 23px;
          font-size: 7px;
          letter-spacing: 0.18em;
          color: #e8dfff;
        }

        .magic-portal-star {
          position: absolute;
          top: 48%;
          left: 50%;
          color: #d4c8ef;
          text-shadow: 0 0 13px #d9c9ff;
          pointer-events: none;
          line-height: 1;
        }

        .magic-portal-burst {
          position: fixed;
          inset: 0;
          z-index: 151;
          display: none;
          overflow: hidden;
          pointer-events: none;
        }

        .magic-portal-burst span {
          position: absolute;
          top: 48%;
          left: 50%;
          text-shadow: 0 0 20px #c9c2ff66;
          will-change: transform, opacity;
          line-height: 1;
        }

        @media (max-width: 767px) {
          .magic-portal-center {
            height: 360px;
          }
          .magic-portal-ring {
            inset: 10px 35px;
          }
          .magic-portal-ringTwo {
            inset: 45px 15px;
          }
          .magic-portal-center img {
            width: 75px;
          }
          .magic-portal-top,
          .magic-portal-bottom {
            font-size: 7px;
            left: 6%;
            right: 6%;
          }
        }
      `}</style>
    </>
  );
}