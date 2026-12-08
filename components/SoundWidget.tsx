"use client";

import { Pause, Play } from "lucide-react";
import { useMagicAudio } from "./SoundProvider";

export default function SoundWidget() {
  const {
    enabled,
    playing,
    volume,
    setVolume,
    toggle,
    musicOn,
    musicPlaying,
    musicVolume,
    setMusicVolume,
    toggleMusic,
  } = useMagicAudio();

  return (
    <div
      data-audio-controls="true"
      data-playing={playing ? "true" : "false"}
      className="fixed bottom-[12px] left-[12px] z-[120] flex items-center rounded-[30px] border border-[#c9c2ff]/25 bg-[#231733]/90 font-sans text-[#f3edff] shadow-[0_6px_30px_rgba(23,16,32,0.15)] backdrop-blur-xl md:bottom-[20px] md:left-[22px]"
    >
      <button
        type="button"
        onClick={toggle}
        data-sound-toggle="true"
        aria-pressed={enabled}
        aria-label={enabled ? "Turn sound off" : "Turn sound on"}
        className="flex cursor-pointer items-center gap-[10px] px-[12px] py-[10px] text-[10px] tracking-[0.03em] md:px-[14px] md:py-[12px]"
      >
        <span className="flex h-[18px] items-center gap-[3px]" aria-hidden="true">
          {[0, -0.23, -0.4, -0.12, -0.3].map((delay, i) => (
            <i
              key={i}
              style={{
                animation: playing
                  ? `wave 0.65s ease-in-out ${delay}s infinite alternate`
                  : "none",
              }}
              className="block h-[3px] w-[2px] rounded-[2px] bg-[#c9c2ff] transition-[height] duration-300"
            />
          ))}
        </span>

        <span className="grid gap-[3px] text-left">
          <span>
            Sound <b className="font-normal text-[#c9c2ff]">{enabled ? "on" : "off"}</b>
          </span>
          <small className="text-[8px] text-[#b9a7cd]">Music by Maryl</small>
        </span>
      </button>

      <details className="relative">
        <summary
          aria-label="Sound settings"
          className="cursor-pointer list-none py-[10px] pr-[10px] pl-0 text-[15px] marker:hidden md:py-[12px] md:pr-[12px]"
        >
          ＋
        </summary>

        <div className="absolute bottom-[calc(100%+12px)] left-0 max-h-[calc(100svh-100px)] w-[min(310px,100vw-24px)] overflow-y-auto rounded-[18px] border border-[#c9c2ff]/25 bg-[#231733]/95 p-[20px] shadow-[0_10px_50px_rgba(23,16,32,0.2)]">
          <div className="mb-[18px] border-b border-[#c9c2ff]/20 pb-[16px]">
            <span className="text-[8px] tracking-[0.14em] text-[#b9a7cd]">
              A SOUNDTRACK OF MY OWN
            </span>

            <div className="my-[14px] mb-[20px] flex items-center gap-[12px]">
              <div>
                <strong className="block text-[18px] font-normal">
                  Different skies
                </strong>
                <small className="mt-[6px] block text-[9px] leading-[1.6] text-[#c9b7df]">
                  Ambient edit · Original music by Maryl
                </small>
              </div>
              <button
                type="button"
                onClick={toggleMusic}
                aria-pressed={musicOn}
                aria-label={musicOn ? "Pause soundtrack" : "Play soundtrack"}
                className="ml-auto grid h-[36px] w-[36px] shrink-0 cursor-pointer place-items-center rounded-full border border-[#c9c2ff]/45 hover:bg-[#c9c2ff]/15"
              >
                {musicOn ? <Pause size={15} /> : <Play size={15} />}
              </button>
            </div>

            <label
              htmlFor="music-volume"
              className="flex justify-between text-[11px]"
            >
              <span>Music</span>
              <span>{Math.round(musicVolume * 100)}%</span>
            </label>
            <input
              id="music-volume"
              type="range"
              min="0"
              max="100"
              value={Math.round(musicVolume * 100)}
              onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
              className="mt-[14px] mb-[10px] w-full cursor-pointer accent-[#c9c2ff]"
            />
            <p role="status" className="text-[10px] leading-[1.7] text-[#b9a7cd]">
              {enabled
                ? musicOn
                  ? musicPlaying
                    ? "Now playing. A little more of my world."
                    : "Ready to play with your first interaction."
                  : "Music paused. The little sound effects stay on."
                : "Sound is off."}
            </p>
          </div>

          <label
            htmlFor="sound-volume"
            className="flex justify-between text-[11px]"
          >
            <span>Overall volume</span>
            <span>{Math.round(volume * 100)}%</span>
          </label>
          <input
            id="sound-volume"
            type="range"
            min="0"
            max="100"
            value={Math.round(volume * 100)}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
            className="mt-[14px] mb-[10px] w-full cursor-pointer accent-[#c9c2ff]"
          />
          <p role="status" className="text-[10px] leading-[1.7] text-[#b9a7cd]">
            Soft, responsive sounds. You set the mood.
          </p>
        </div>
      </details>
    </div>
  );
}