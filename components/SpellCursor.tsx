"use client";

import { useEffect, useRef } from "react";

interface SparkDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
}

const TRAIL_COLORS = ["#9873ed", "#493be5", "#b3e6db", "#e882b2"];

export default function SpellCursor({ isPlaying }: { isPlaying: boolean }) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const label = labelRef.current;
    const canvas = canvasRef.current;
    if (!cursor || !label || !canvas) return;

    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (isCoarse || reduceMotion || !isPlaying) {
      cursor.style.opacity = "0";
      return;
    }

    const ctx = canvas.getContext("2d");
    const dots: SparkDot[] = [];
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let lastEmitX: number | null = null;
    let lastEmitY: number | null = null;
    let rafId = 0;
    let lastNow = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        cursor.style.opacity = "1";
      }

      const el = e.target instanceof Element ? e.target : null;
      const customTarget = el?.closest<HTMLElement>("[data-cursor]");
      const interactiveTarget = el?.closest("a, button, [role='button']");

      if (customTarget) {
        cursor.dataset.active = "true";
        label.textContent = customTarget.dataset.cursor || "↗";
        label.style.opacity = "1";
      } else if (interactiveTarget) {
        cursor.dataset.active = "true";
        label.textContent = "↗";
        label.style.opacity = "1";
      } else {
        cursor.dataset.active = "false";
        label.style.opacity = "0";
      }

      if (lastEmitX !== null && lastEmitY !== null) {
        const dx = targetX - lastEmitX;
        const dy = targetY - lastEmitY;
        const dist = Math.hypot(dx, dy);
        if (dist > 14 && dots.length < 70) {
          dots.push({
            x: targetX + (Math.random() - 0.5) * 6,
            y: targetY + (Math.random() - 0.5) * 6,
            vx: -dx * 0.04 + (Math.random() - 0.5) * 14,
            vy: -dy * 0.04 + (Math.random() - 0.5) * 14 - 6,
            age: 0,
            life: 0.55 + Math.random() * 0.35,
            size: 1.4 + Math.random() * 1.6,
            color: TRAIL_COLORS[(Math.random() * TRAIL_COLORS.length) | 0],
          });
          lastEmitX = targetX;
          lastEmitY = targetY;
        }
      } else {
        lastEmitX = targetX;
        lastEmitY = targetY;
      }
    };

    const onPointerLeave = () => {
      visible = false;
      cursor.style.opacity = "0";
      lastEmitX = null;
      lastEmitY = null;
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      curX += (targetX - curX) * 0.24;
      curY += (targetY - curY) * 0.24;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.age += dt;
        if (d.age >= d.life) {
          dots.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const p = d.age / d.life;
        ctx.globalAlpha = Math.max(0, (1 - p) * 0.65);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      window.removeEventListener("resize", resize);
    };
  }, [isPlaying]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[100] hidden h-screen w-screen md:block"
      />
      <div
        ref={cursorRef}
        data-active="false"
        aria-hidden="true"
        className="pointer-events-none fixed -top-[5px] -left-[5px] z-[101] hidden h-[10px] w-[10px] place-items-center rounded-full bg-[#493be5] text-[8px] font-medium tracking-[0.1em] text-white opacity-0 transition-[width,height,margin,background,opacity] duration-300 data-[active=true]:-m-[32px] data-[active=true]:h-[74px] data-[active=true]:w-[74px] data-[active=true]:bg-[#493be5]/85 data-[active=true]:backdrop-blur-[3px] md:grid"
      >
        <span
          ref={labelRef}
          className="opacity-0 transition-opacity duration-200"
        >
          ↗
        </span>
      </div>
    </>
  );
}