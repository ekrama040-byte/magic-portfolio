"use client";

import Image from "next/image";
import Link from "next/link";
import { Volume2, VolumeX, Pause, Play, ArrowUpRight } from "lucide-react";

interface NavbarProps {
  soundOn: boolean;
  onToggleSound: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isLightSurface?: boolean;
}

export default function Navbar({
  soundOn,
  onToggleSound,
  isPaused,
  onTogglePause,
  isLightSurface = false,
}: NavbarProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full border-b backdrop-blur-md transition-colors duration-300 ${
        isLightSurface
          ? "border-[#221731]/10 bg-[#efe3e5]/80 text-[#221731]"
          : "border-white/[0.08] bg-[#21172d]/70 text-[#e7dff2]"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-12">
        {/* Left: Logo + Tagline */}
        <Link href="/" className="group flex items-center gap-4">
          <div className="relative h-9 w-12 shrink-0">
            <Image
              src="/logo.svg"
              alt="MG Logo"
              fill
              priority
              className={`object-contain transition-all duration-300 ${
                isLightSurface ? "brightness-0 opacity-85" : ""
              }`}
            />
          </div>
          <div
            className={`hidden flex-col text-[11px] leading-[1.35] transition-colors duration-300 sm:flex ${
              isLightSurface ? "text-[#6d5f80]" : "text-[#b8adc7]"
            }`}
          >
            <span>Human by design.</span>
            <span>Magic by code.</span>
          </div>
        </Link>

        {/* Right: Navigation + Action Buttons */}
        <div className="flex items-center gap-6 md:gap-8">
          <nav
            className={`hidden items-center gap-7 text-[13px] font-medium transition-colors duration-300 md:flex ${
              isLightSurface ? "text-[#221731]" : "text-[#e7dff2]"
            }`}
          >
            <Link
              href="#work"
              className={`transition-colors ${
                isLightSurface ? "hover:text-[#5b3fd9]" : "hover:text-[#d5bfff]"
              }`}
            >
              Work
              <sup
                className={`ml-1 text-[10px] ${
                  isLightSurface ? "text-[#5b3fd9]" : "text-[#9b84d4]"
                }`}
              >
                13
              </sup>
            </Link>
            <Link
              href="#services"
              className={`transition-colors ${
                isLightSurface ? "hover:text-[#5b3fd9]" : "hover:text-[#d5bfff]"
              }`}
            >
              Services
            </Link>
            <Link
              href="#about"
              className={`transition-colors ${
                isLightSurface ? "hover:text-[#5b3fd9]" : "hover:text-[#d5bfff]"
              }`}
            >
              About
            </Link>
            <Link
              href="#journal"
              className={`transition-colors ${
                isLightSurface ? "hover:text-[#5b3fd9]" : "hover:text-[#d5bfff]"
              }`}
            >
              Journal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "Mute sound" : "Unmute sound"}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 ${
                isLightSurface
                  ? "border-[#221731]/15 bg-white/60 text-[#221731] hover:border-[#221731]/35 hover:bg-white/90"
                  : "border-white/15 bg-white/[0.02] text-[#e7dff2] hover:border-white/35 hover:bg-white/[0.06]"
              }`}
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 opacity-60" />
              )}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? "Play animations" : "Pause animations"}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 ${
                isLightSurface
                  ? "border-[#221731]/15 bg-white/60 text-[#221731] hover:border-[#221731]/35 hover:bg-white/90"
                  : "border-white/15 bg-white/[0.02] text-[#e7dff2] hover:border-white/35 hover:bg-white/[0.06]"
              }`}
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>

            <Link
              href="#contact"
              className={`ml-1 inline-flex items-center gap-3 rounded-full border px-5 py-2.5 text-[13px] font-medium transition-all duration-300 ${
                isLightSurface
                  ? "border-[#221731]/20 bg-white/65 text-[#221731] hover:border-[#5b3fd9]/60 hover:bg-[#5b3fd9]/10"
                  : "border-white/20 bg-white/[0.02] text-[#f4effa] hover:border-[#d5bfff]/60 hover:bg-[#d5bfff]/10"
              }`}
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