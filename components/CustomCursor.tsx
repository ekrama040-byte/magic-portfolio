"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type CursorMode = "default" | "pointer" | "release";

interface CustomCursorProps {
  enabled: boolean;
}

const TRAIL_COUNT = 6;

export default function CustomCursor({ enabled }: CustomCursorProps) {
  const [mode, setMode] = useState<CursorMode>("default");
  const [visible, setVisible] = useState(false);

  const mainRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    // Only activate on fine-pointer (desktop mouse/trackpad) devices
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    document.documentElement.classList.add("has-custom-cursor");

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const mainPos = { x: mouse.x, y: mouse.y };
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({
      x: mouse.x,
      y: mouse.y,
    }));

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('[data-cursor="release"]')) {
        setMode("release");
      } else if (
        target.closest('a, button, [role="button"], [data-cursor="pointer"]')
      ) {
        setMode("pointer");
      } else {
        setMode("default");
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    let rafId = 0;
    const animate = () => {
      // Smooth spring-like follow for main cursor
      mainPos.x += (mouse.x - mainPos.x) * 0.22;
      mainPos.y += (mouse.y - mainPos.y) * 0.22;

      if (mainRef.current) {
        mainRef.current.style.transform = `translate3d(${mainPos.x}px, ${mainPos.y}px, 0) translate(-50%, -50%)`;
      }

      // Staggered comet trail behind the cursor
      let leaderX = mainPos.x;
      let leaderY = mainPos.y;

      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail[i].x += (leaderX - trail[i].x) * 0.34;
        trail[i].y += (leaderY - trail[i].y) * 0.34;
        leaderX = trail[i].x;
        leaderY = trail[i].y;

        const el = trailRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) translate(-50%, -50%)`;
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Fading comet trail dots (visible in default move mode) */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => {
        const size = Math.max(3, 8 - i * 1.05);
        const opacity = mode === "default" ? Math.max(0.12, 0.72 - i * 0.11) : 0;
        return (
          <div
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            style={{
              width: size,
              height: size,
              opacity,
            }}
            className="fixed top-0 left-0 rounded-full bg-[#6d62ff] shadow-[0_0_10px_rgba(109,98,255,0.65)] transition-opacity duration-200 will-change-transform"
          />
        );
      })}

      {/* Primary morphing cursor orb */}
      <div
        ref={mainRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full will-change-transform transition-[width,height,background-color,box-shadow] duration-300 ease-out ${
          mode === "release"
            ? "h-[68px] w-[68px] bg-[#5b50f5]/95 shadow-[0_0_32px_rgba(91,80,245,0.65)] backdrop-blur-sm"
            : mode === "pointer"
            ? "h-[52px] w-[52px] bg-[#5b50f5]/90 shadow-[0_0_28px_rgba(91,80,245,0.6)]"
            : "h-[11px] w-[11px] bg-[#665cff] shadow-[0_0_14px_rgba(102,92,255,0.9)]"
        }`}
      >
        {mode === "release" && (
          <span className="text-[9px] font-semibold tracking-[0.18em] text-white uppercase select-none">
            Release
          </span>
        )}
        {mode === "pointer" && (
          <ArrowUpRight className="h-3.5 w-3.5 text-white/95" />
        )}
      </div>
    </div>
  );
}