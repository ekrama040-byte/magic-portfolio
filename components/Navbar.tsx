"use client";

import Image from "next/image";
import Link from "next/link";
import { Volume2, VolumeX, Pause, Play, ArrowUpRight } from "lucide-react";

interface NavbarProps {
  soundOn: boolean;
  onToggleSound: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

export default function Navbar({
  soundOn,
  onToggleSound,
  isPaused,
  onTogglePause,
}: NavbarProps) {
  return (
    <header className="relative z-30 w-full border-b border-white/[0.08] bg-[#21172d]/70 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-12">
        {/* Left: Logo + Tagline */}
        <Link href="/" className="flex items-center gap-4 group">
          <div className="relative h-9 w-12 shrink-0">
            <Image
              src="/logo.svg"
              alt="MG Logo"
              fill
              priority
              className="object-contain"
            />
          </div>
          <div className="hidden sm:flex flex-col text-[11px] leading-[1.35] text-[#b8adc7]">
            <span>Human by design.</span>
            <span>Magic by code.</span>
          </div>
        </Link>

        {/* Right: Navigation + Action Buttons */}
        <div className="flex items-center gap-6 md:gap-8">
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#e7dff2]">
            <Link href="#work" className="hover:text-[#d5bfff] transition-colors">
              Work
              <sup className="ml-1 text-[10px] text-[#9b84d4]">13</sup>
            </Link>
            <Link href="#services" className="hover:text-[#d5bfff] transition-colors">
              Services
            </Link>
            <Link href="#about" className="hover:text-[#d5bfff] transition-colors">
              About
            </Link>
            <Link href="#journal" className="hover:text-[#d5bfff] transition-colors">
              Journal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "Mute sound" : "Unmute sound"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.02] text-[#e7dff2] hover:border-white/35 hover:bg-white/[0.06] transition-all"
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? "Play animations" : "Pause animations"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.02] text-[#e7dff2] hover:border-white/35 hover:bg-white/[0.06] transition-all"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>

            <Link
              href="#contact"
              className="ml-1 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/[0.02] px-5 py-2.5 text-[13px] font-medium text-[#f4effa] hover:border-[#d5bfff]/60 hover:bg-[#d5bfff]/10 transition-all"
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}