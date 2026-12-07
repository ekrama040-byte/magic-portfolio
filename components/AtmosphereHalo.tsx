"use client";

import { useEffect, useRef } from "react";

/* Fixed glow behind the page. Keyframes are the values recorded on the original while scrolling
   (scrollY px → x %, rotate deg, scale, opacity, glow colour). It swells at every tone change. */
const K: [number, number, number, number, number, [number, number, number]][] = [
  [0, 22, -25, 1, 0.28, [101, 67, 151]],
  [2880, 3.7, -5.6, 1.244, 0.69, [140, 110, 170]],
  [3200, -25, 25, 1, 0.28, [231, 188, 219]],
  [4160, -23.7, 26.4, 1.075, 0.41, [231, 188, 219]],
  [4480, 16.4, 70.2, 1.216, 0.64, [200, 215, 215]],
  [4800, 30, 85, 1, 0.28, [168, 221, 208]],
];

export default function AtmosphereHalo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cur = 0, raf = 0;
    const tick = () => {
      const y = scrollY * (800 / innerHeight); // keyframes were recorded at an 800px-tall viewport
      cur += (y - cur) * 0.12;
      let i = 0;
      while (i < K.length - 2 && cur > K[i + 1][0]) i++;
      const a = K[i], b = K[i + 1];
      const f = Math.min(1, Math.max(0, (cur - a[0]) / (b[0] - a[0])));
      const l = (p: number, q: number) => p + (q - p) * f;
      const col = a[5].map((v, j) => Math.round(l(v, b[5][j])));
      const el = ref.current;
      if (el) {
        el.style.transform = `translate3d(${l(a[1], b[1])}%,0,0) rotate(${l(a[2], b[2])}deg) scale(${l(a[3], b[3])})`;
        el.style.opacity = String(l(a[4], b[4]) * 0.55);
        el.style.background = `radial-gradient(closest-side, rgba(${col}, 0.6), transparent)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none fixed top-[10vh] left-[15vw] z-[1] h-[80vh] w-[70vw] rounded-full mix-blend-soft-light blur-[80px]" style={{ opacity: 0.15 }} />;
}