"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const SFX_URLS = {
  portrait: "/audio/magic-portrait.mp3",
  chime: "/audio/magic-chime.mp3",
  transition: "/audio/magic-transition.mp3",
} as const;

type SfxKey = keyof typeof SFX_URLS;

interface SoundContextValue {
  enabled: boolean;
  playing: boolean;
  volume: number;
  setVolume: (v: number) => void;
  toggle: () => Promise<void>;
  musicOn: boolean;
  musicPlaying: boolean;
  musicVolume: number;
  setMusicVolume: (v: number) => void;
  toggleMusic: () => void;
  playSfx: (key: SfxKey) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function useMagicAudio() {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error("useMagicAudio must be used inside SoundProvider");
  }
  return ctx;
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const [sfxPlaying, setSfxPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.65);

  const [musicOn, setMusicOn] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.55);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const buffersRef = useRef<Partial<Record<SfxKey, AudioBuffer>>>({});
  const loadPromiseRef = useRef<Promise<void> | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const lastPlayRef = useRef(0);

  const enabledRef = useRef(enabled);
  const volumeRef = useRef(volume);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const musicStateRef = useRef({ enabled, musicOn, volume: volume * musicVolume });
  const syncMusicRef = useRef<() => void>(() => {});

  // Hydrate saved preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem("maryl:sound-enabled");
      if (saved === "off") {
        setEnabled(false);
        enabledRef.current = false;
      }
    } catch {}
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        clamped,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
  }, []);

  const ensureSfxReady = useCallback(async (resume = true) => {
    if (!enabledRef.current) return;
    try {
      const ctx = (audioCtxRef.current ??= new AudioContext());
      if (!masterGainRef.current) {
        const gain = ctx.createGain();
        gain.gain.value = volumeRef.current;
        gain.connect(ctx.destination);
        masterGainRef.current = gain;
      }
      const resumeTask =
        resume && ctx.state !== "running" ? ctx.resume() : Promise.resolve();

      if (!loadPromiseRef.current) {
        loadPromiseRef.current = Promise.all(
          (Object.entries(SFX_URLS) as [SfxKey, string][]).map(
            async ([key, url]) => {
              const res = await fetch(url);
              if (!res.ok) return;
              const decoded = await ctx.decodeAudioData(await res.arrayBuffer());
              if (audioCtxRef.current === ctx) {
                buffersRef.current[key] = decoded;
              }
            }
          )
        ).then(() => undefined);
      }

      await Promise.all([resumeTask, loadPromiseRef.current]);
    } catch {
      loadPromiseRef.current = null;
    }
  }, []);

  const playSfx = useCallback((key: SfxKey) => {
    const ctx = audioCtxRef.current;
    const buffer = buffersRef.current[key];
    const master = masterGainRef.current;
    if (
      !enabledRef.current ||
      document.hidden ||
      !ctx ||
      !buffer ||
      !master ||
      ctx.state !== "running"
    ) {
      return;
    }

    const now = performance.now();
    if (now - lastPlayRef.current < (key === "transition" ? 1400 : 120)) return;
    lastPlayRef.current = now;

    if (activeSourcesRef.current.size >= 2) {
      activeSourcesRef.current.values().next().value?.stop();
    }

    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;

    const peak = key === "portrait" ? 0.25 : key === "transition" ? 0.12 : 0.18;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.015);
    gain.gain.setValueAtTime(
      peak,
      ctx.currentTime + Math.max(0.02, buffer.duration - 0.15)
    );
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + buffer.duration);

    src.connect(gain).connect(master);
    activeSourcesRef.current.add(src);
    setSfxPlaying(true);

    src.onended = () => {
      activeSourcesRef.current.delete(src);
      src.disconnect();
      gain.disconnect();
      if (activeSourcesRef.current.size === 0) setSfxPlaying(false);
    };

    src.start();
  }, []);

  const toggle = useCallback(async () => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try {
      localStorage.setItem("maryl:sound-enabled", next ? "on" : "off");
    } catch {}

    if (!next) {
      activeSourcesRef.current.forEach((s) => s.stop());
      activeSourcesRef.current.clear();
      setSfxPlaying(false);
      return;
    }

    await ensureSfxReady(true);
    playSfx("chime");
  }, [ensureSfxReady, playSfx]);

  // Global click & visibility listeners for SFX
  useEffect(() => {
    const onUnlock = (e: Event) => {
      if (
        e.target instanceof Element &&
        e.target.closest("[data-sound-toggle], [data-audio-controls]")
      ) {
        return;
      }
      if (enabledRef.current) ensureSfxReady(true);
    };

    const onClick = async (e: MouseEvent) => {
      const target =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("button, a, summary")
          : null;
      if (
        !target ||
        target.hasAttribute("data-sound-toggle") ||
        target.closest("[data-audio-controls]")
      ) {
        return;
      }
      if (!enabledRef.current) return;
      await ensureSfxReady(true);
      const soundKey = (target.dataset.sound as SfxKey) || "chime";
      playSfx(soundKey in SFX_URLS ? soundKey : "chime");
    };

    const onVisibility = () => {
      if (document.hidden) {
        activeSourcesRef.current.forEach((s) => s.stop());
        activeSourcesRef.current.clear();
        setSfxPlaying(false);
      }
    };

    document.addEventListener("pointerdown", onUnlock, true);
    document.addEventListener("keydown", onUnlock, true);
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("pointerdown", onUnlock, true);
      document.removeEventListener("keydown", onUnlock, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ensureSfxReady, playSfx]);

  // Looping ambient soundtrack with smooth 800ms volume fade
  useEffect(() => {
    const audio = new Audio("/audio/different-skies-ambient.mp3");
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    musicAudioRef.current = audio;

    let unlocked = false;
    let disposed = false;
    let fadeRaf = 0;
    let starting = false;

    const fadeVolume = () => {
      cancelAnimationFrame(fadeRaf);
      const from = audio.volume;
      const startTime = performance.now();
      const step = (now: number) => {
        if (disposed) return;
        const t = Math.max(0, Math.min(1, (now - startTime) / 800));
        audio.volume = Math.max(
          0,
          Math.min(1, from + (musicStateRef.current.volume - from) * t)
        );
        if (t < 1) fadeRaf = requestAnimationFrame(step);
      };
      fadeRaf = requestAnimationFrame(step);
    };

    const syncMusic = () => {
      if (
        !musicStateRef.current.enabled ||
        !musicStateRef.current.musicOn ||
        document.hidden
      ) {
        cancelAnimationFrame(fadeRaf);
        audio.pause();
        audio.volume = 0;
        return;
      }
      if (!unlocked) return;
      if (audio.paused) {
        if (!starting) {
          starting = true;
          audio
            .play()
            .catch(() => {})
            .finally(() => {
              starting = false;
            });
        }
      } else {
        fadeVolume();
      }
    };

    syncMusicRef.current = syncMusic;

    const onFirstGesture = (e: Event) => {
      if (
        musicStateRef.current.enabled &&
        e.target instanceof Element &&
        e.target.closest("[data-sound-toggle]")
      ) {
        return;
      }
      unlocked = true;
      syncMusic();
    };

    const onPlaying = () => {
      if (!disposed) {
        setMusicPlaying(true);
        fadeVolume();
      }
    };
    const onPause = () => {
      if (!disposed) setMusicPlaying(false);
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    document.addEventListener("pointerdown", onFirstGesture, true);
    document.addEventListener("keydown", onFirstGesture, true);
    document.addEventListener("visibilitychange", syncMusic);

    return () => {
      disposed = true;
      cancelAnimationFrame(fadeRaf);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      document.removeEventListener("pointerdown", onFirstGesture, true);
      document.removeEventListener("keydown", onFirstGesture, true);
      document.removeEventListener("visibilitychange", syncMusic);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      musicAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    musicStateRef.current = {
      enabled,
      musicOn,
      volume: volume * musicVolume,
    };
    syncMusicRef.current();
  }, [enabled, musicOn, volume, musicVolume]);

  const toggleMusic = useCallback(() => {
    setMusicOn((prev) => !prev);
  }, []);

  return (
    <SoundContext.Provider
      value={{
        enabled,
        playing: (sfxPlaying || musicPlaying) && enabled,
        volume,
        setVolume,
        toggle,
        musicOn,
        musicPlaying,
        musicVolume,
        setMusicVolume,
        toggleMusic,
        playSfx,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}