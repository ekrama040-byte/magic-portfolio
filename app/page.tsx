"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroExperience from "@/components/HeroExperience";
import ManifestoSection from "@/components/ManifestoSection";
import { IntentionSection } from "@/components/IntentionSection";

export default function HomePage() {
  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [manifestoProgress, setManifestoProgress] = useState(0);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isLightSurface={manifestoProgress > 0.55}
      />

      <main className="relative w-full">
        <HeroExperience
          isPlaying={!isPaused}
          manifestoProgress={manifestoProgress}
        />

        {/* <ManifestoSection onProgressChange={setManifestoProgress} />
        Next section from video_1.mp4 */}
      <IntentionSection />
      </main>
    </div>
  );
}