"use client";

import { Plus, Minus } from "lucide-react";
import { useState } from "react";

interface FloatingControlsProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
}

export default function FloatingControls({
  soundOn,
  onToggleSound,
  onReplayIntro,
}: FloatingControlsProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Bottom-Left Audio Pill */}
      <div className="fixed bottom-5 left-5 z-40">
        {expanded && (
          <div className="mb-3 w-64 rounded-2xl border border-white/15 bg-[#1b1226]/95 p-4 backdrop-blur-xl shadow-2xl">
            <p className="text-[10px] tracking-[0.18em] text-[#9f91b3] uppercase">
              A soundtrack of my own
            </p>
            <p className="mt-1 font-magic text-lg text-[#f4effa]">
              Different skies
            </p>
            <p className="text-[11px] text-[#9f91b3]">
              Ambient edit · Original music by Maryl
            </p>
          </div>
        )}

        <div className="flex items-center gap-3.5 rounded-full border border-white/15 bg-[#1d1329]/85 px-4 py-2.5 backdrop-blur-xl shadow-xl">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-3 text-left"
          >
            {/* Minimal animated dot equalizer */}
            <div className="flex items-center gap-[3px]">
              {[0, -0.23, -0.4, -0.12, 0].map((delay, i) => (
                <span
                  key={i}
                  className="block w-[2px] rounded-full bg-[#e6dcf8] transition-[height] duration-300"
                  style={{
                    height: 3,
                    opacity: soundOn ? 1 : 0.4,
                    animation: soundOn ? `wave 0.65s ease-in-out ${delay}s infinite alternate` : "none",
                  }}
                />
              ))}
            </div>

            <div className="leading-tight">
              <div className="text-[12px]">
                <span className="font-semibold text-[#f4effa]">Sound</span>{" "}
                <span className="text-[#a99cb9]">{soundOn ? "on" : "off"}</span>
              </div>
              <div className="text-[10px] text-[#8d7ea1]">Music by Maryl</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label="Toggle music details"
            className="ml-1 flex h-6 w-6 items-center justify-center rounded-full text-[#cfc4de] hover:bg-white/10 transition-colors"
          >
            {expanded ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Bottom-Right Replay Intro Pill */}
      <button
        type="button"
        onClick={onReplayIntro}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#eae4f2] px-5 py-3 text-[12px] font-semibold text-[#21172d] shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-transform hover:scale-105 cursor-pointer"
      >
        <span>Replay intro</span>
        <span className="text-[11px] text-[#6d59a8]">✦</span>
      </button>
    </>
  );
}