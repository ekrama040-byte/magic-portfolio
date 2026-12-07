"use client";

import { useEffect, useState } from "react";

interface LightStageProps {
  /** true after any FAQ answer has been opened */
  opened: boolean;
  /** called when the user scrolls back above the FAQ so the page can cool again */
  onReset: () => void;
  children: React.ReactNode;
}

/**
 * Everything after Selected Work shares one atmosphere: mint first, then it warms to
 * cream. The warm-up fires when the first FAQ answer is opened (or once the FAQ has
 * scrolled well past) and cools again if you return above the FAQ.
 */
export default function LightStage({ opened, onReset, children }: LightStageProps) {
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const faq = document.getElementById("faq");
      if (!faq) return;
      const top = faq.getBoundingClientRect().top;
      const vh = window.innerHeight;
      setScrolledPast((v) => (v ? top < vh * 0.2 : top < -vh * 0.15));
      if (top > vh * 1.1) onReset();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onReset]);

  const warm = opened || scrolledPast;

  return (
    <div className="relative w-full overflow-x-clip">
      <div className="absolute inset-0 -z-10 bg-[#e3f1ea]" />
      <div
        className="absolute inset-0 -z-10 transition-opacity duration-[1400ms] ease-in-out"
        style={{
          opacity: warm ? 1 : 0,
          background:
            "radial-gradient(60% 40% at 25% 80%, rgba(240,205,230,0.55), transparent 70%), radial-gradient(50% 35% at 80% 30%, rgba(255,255,255,0.5), transparent 70%), #f4ede1",
        }}
      />
      {children}
    </div>
  );
}