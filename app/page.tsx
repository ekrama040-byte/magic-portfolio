"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import HeroExperience from "@/components/HeroExperience";
import ManifestoSection from "@/components/ManifestoSection";
import RibbonSection from "@/components/RibbonSection";
import WorkSection from "@/components/WorkSection";
import RecognitionSection from "@/components/RecognitionSection";
import AboutSection from "@/components/AboutSection";
import CapabilitiesSection from "@/components/CapabilitiesSection";
import FaqSection from "@/components/FaqSection";
import ContactFooter from "@/components/ContactFooter";
import StarCompanion from "@/components/StarCompanion";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import SpellCursor from "@/components/SpellCursor";
import { useLivingInteractions } from "@/hooks/useLivingInteractions";

export default function HomePage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useLivingInteractions(rootRef, isPaused);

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
    async (target: string, subtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      await transitionRef.current?.(subtitle);
      if (target.startsWith("/")) {
        router.push(target);
        return;
      }
      if (target === "#top") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        document
          .querySelector(target)
          ?.scrollIntoView({ behavior: "instant", block: "start" });
      }
    },
    [router]
  );

  return (
    <div
      ref={rootRef}
      data-motion={isPaused ? "paused" : "on"}
      className="relative min-h-screen w-full overflow-x-clip"
    >
      <MagicTransitionOverlay
        isPlaying={!isPaused}
        playOnMount
        holdDurationMs={1500}
        onRegisterTrigger={registerTrigger}
      />

      <SpellCursor isPlaying={!isPaused} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        onHomeClick={() =>
          navigateWithMagic("#top", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")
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
      />

      <main className="relative w-full">
        <HeroExperience isPlaying={!isPaused} useCompanionStar />
        <ManifestoSection />
        <RibbonSection isPlaying={!isPaused} />
        <WorkSection isPlaying={!isPaused} />
        <RecognitionSection />
        <RibbonSection isPlaying={!isPaused} reverse />
        <AboutSection />
        <CapabilitiesSection isPlaying={!isPaused} />
        <FaqSection />
        <ContactFooter isPlaying={!isPaused} />
      </main>

      <StarCompanion isPlaying={!isPaused} />

      <button
        type="button"
        onClick={() =>
          navigateWithMagic("#top", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")
        }
        className="fixed right-5 bottom-5 z-40 cursor-pointer rounded-full border border-[#29213a]/12 bg-white/85 px-4 py-2 text-[11px] font-medium text-[#29213a] shadow-[0_8px_24px_rgba(32,22,44,0.1)] backdrop-blur-md transition-all hover:border-[#493be5]/40 hover:text-[#493be5]"
      >
        Replay intro ✦
      </button>
    </div>
  );
}