"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type CursorMode = "default" | "arrow" | "pointer" | "release" | "blob";

interface CustomCursorProps {
  enabled: boolean;
}

const TRAIL_COUNT = 5;

export default function CustomCursor({ enabled }: CustomCursorProps) {
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState("Release");
  const [visible, setVisible] = useState(false);

  const mainRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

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

      const releaseEl = target.closest<HTMLElement>("[data-cursor-label]");
      if (releaseEl) {
        setMode("release");
        setLabel(releaseEl.dataset.cursorLabel || "Release");
      } else if (target.closest('[data-cursor="blob"]')) {
        setMode("blob");
      } else if (target.closest('a, [data-cursor="arrow"]')) {
        setMode("arrow");
      } else if (
        target.closest('button, [role="button"], [data-cursor="pointer"]')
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
      mainPos.x += (mouse.x - mainPos.x) * 0.13;
      mainPos.y += (mouse.y - mainPos.y) * 0.13;

      if (mainRef.current) {
        mainRef.current.style.transform = `translate3d(${mainPos.x}px, ${mainPos.y}px, 0) translate(-50%, -50%)`;
      }

      let leaderX = mainPos.x;
      let leaderY = mainPos.y;

      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail[i].x += (leaderX - trail[i].x) * 0.28;
        trail[i].y += (leaderY - trail[i].y) * 0.28;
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
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Comet trail in default free-move mode */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => {
        const size = Math.max(3, 7 - i * 0.9);
        const opacity = mode === "default" ? Math.max(0.1, 0.55 - i * 0.1) : 0;
        return (
          <div
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            style={{ width: size, height: size, opacity }}
            className="fixed top-0 left-0 rounded-full bg-[#685cff] shadow-[0_0_8px_rgba(104,92,255,0.65)] transition-opacity duration-200 will-change-transform"
          />
        );
      })}

      {/* Lagging orb paired with the native OS cursor */}
      <div
        ref={mainRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full will-change-transform transition-[width,height,background-color,box-shadow] duration-300 ease-out ${
          mode === "release"
            ? "h-[64px] w-[64px] bg-[#5246f5]/92 shadow-[0_0_32px_rgba(92,80,255,0.75)] ring-1 ring-white/25 backdrop-blur-[2px]"
            : mode === "blob"
            ? "h-[46px] w-[46px] bg-[#5b3fd9]/85 shadow-[0_0_30px_rgba(91,63,217,0.55)] mix-blend-multiply"
            : mode === "arrow"
            ? "h-[54px] w-[54px] bg-[#564af5]/92 shadow-[0_0_28px_rgba(92,80,255,0.7)] ring-1 ring-white/20"
            : mode === "pointer"
            ? "h-[34px] w-[34px] bg-[#564af5]/60 shadow-[0_0_20px_rgba(92,80,255,0.55)] ring-1 ring-white/20"
            : "h-[11px] w-[11px] bg-[#6459ff] shadow-[0_0_14px_rgba(100,89,255,0.9)]"
        }`}
      >
        {mode === "release" && (
          <span className="text-[9px] font-semibold tracking-[0.16em] text-white uppercase select-none">
            {label}
          </span>
        )}
        {mode === "arrow" && (
          <ArrowUpRight className="h-4 w-4 stroke-[2.2] text-white" />
        )}
      </div>
    </div>
  );
}