"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FloatingControls from "@/components/FloatingControls";

export default function HomePage() {
  const [soundOn, setSoundOn] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const handleReplayIntro = () => {
    // Hook up intro overlay timeline here next
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main
      className={`bg-grain relative min-h-screen overflow-hidden bg-[#21172d] ${
        isPaused ? "animations-paused" : ""
      }`}
    >
      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
      />

      <Hero />

      <FloatingControls
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        onReplayIntro={handleReplayIntro}
      />
    </main>
  );
}