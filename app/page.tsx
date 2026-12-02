"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroExperience from "@/components/HeroExperience";
import FloatingControls from "@/components/FloatingControls";
import CustomCursor from "@/components/CustomCursor";
import AmbientParticles from "@/components/AmbientParticles";

export default function HomePage() {
  const [soundOn, setSoundOn] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const isPlaying = !isPaused;

  return (
    <main
      className={`bg-grain relative min-h-screen overflow-x-clip bg-[#21172d] ${
        isPaused ? "animations-paused" : ""
      }`}
    >
      <CustomCursor enabled={isPlaying} />
      <AmbientParticles isPlaying={isPlaying} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
      />

      <HeroExperience isPlaying={isPlaying} />

      <FloatingControls
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        onReplayIntro={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
    </main>
  );
}