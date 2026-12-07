"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, Pause, Play, ArrowUpRight } from "lucide-react";

interface NavbarProps {
  soundOn: boolean;
  onToggleSound: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isLightSurface?: boolean;
  onHomeClick?: () => void;
  onWorkClick?: () => void;
  onServicesClick?: () => void;
  onAboutClick?: () => void;
  onJournalClick?: () => void;
}

export default function Navbar({
  soundOn,
  onToggleSound,
  isPaused,
  onTogglePause,
  isLightSurface = false,
  onHomeClick,
  onWorkClick,
  onServicesClick,
  onAboutClick,
  onJournalClick,
}: NavbarProps) {
  const pathname = usePathname();
  const isWorkActive = pathname === "/work";
  const isServicesActive = pathname === "/service" || pathname === "/services";
  const isAboutActive = pathname === "/about";
  const isJournalActive = pathname === "/blog";

  const linkClass = (active: boolean) =>
    `relative transition-colors after:absolute after:-bottom-[5px] after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 ${
      active
        ? "text-[#493be5]"
        : isLightSurface
          ? "hover:text-[#493be5]"
          : "hover:text-[#d5bfff]"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full border-b backdrop-blur-md transition-colors duration-300 ${
        isLightSurface
          ? "border-[#493be5]/[0.06] bg-[#f8f5ff]/75 text-[#29213a]"
          : "border-[#c9c2ff]/15 bg-[#20162ce8] text-[#ede3fa]"
      }`}
    >
      <div className="mx-auto flex h-[86px] max-w-[1440px] items-center justify-between px-6 md:px-12">
        {/* Left: Logo + Tagline */}
        <Link
          href="/"
          onClick={(e) => {
            if (!onHomeClick) return;
            e.preventDefault();
            onHomeClick();
          }}
          className="group flex items-center gap-4"
        >
          <div className="relative h-9 w-12 shrink-0">
            <Image
              src="/logo.svg"
              alt="MG Logo"
              fill
              priority
              className={`object-contain transition-all duration-300 ${
                isLightSurface ? "" : "brightness-[2.7] saturate-50"
              }`}
            />
          </div>
          <div
            className={`hidden flex-col text-[11px] leading-[1.45] sm:flex ${
              isLightSurface ? "text-[#766c87]" : "text-[#baaccb]"
            }`}
          >
            <span>Human by design.</span>
            <span>Magic by code.</span>
          </div>
        </Link>

        {/* Right: Navigation + Action Buttons */}
        <div className="flex items-center gap-6 md:gap-8">
          <nav
            aria-label="Main navigation"
            className={`hidden items-center gap-7 text-[13px] font-medium md:flex ${
              isLightSurface ? "text-[#29213a]" : "text-[#ede3fa]"
            }`}
          >
            <Link
              href="/work"
              aria-current={isWorkActive ? "page" : undefined}
              onClick={(e) => {
                if (!onWorkClick) return;
                e.preventDefault();
                onWorkClick();
              }}
              className={linkClass(isWorkActive)}
            >
              Work
              {!isLightSurface && (
                <sup className="ml-1 text-[10px] text-[#9b84d4]">13</sup>
              )}
            </Link>

            <Link
              href="/service"
              aria-current={isServicesActive ? "page" : undefined}
              onClick={(e) => {
                if (!onServicesClick) return;
                e.preventDefault();
                onServicesClick();
              }}
              className={linkClass(isServicesActive)}
            >
              Services
            </Link>

            <Link
              href="/#about"
              aria-current={isAboutActive ? "page" : undefined}
              onClick={(e) => {
                if (!onAboutClick) return;
                e.preventDefault();
                onAboutClick();
              }}
              className={linkClass(isAboutActive)}
            >
              About
            </Link>

            <Link
              href="/blog"
              aria-current={isJournalActive ? "page" : undefined}
              onClick={(e) => {
                if (!onJournalClick) return;
                e.preventDefault();
                onJournalClick();
              }}
              className={linkClass(isJournalActive)}
            >
              Journal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "Mute sound" : "Unmute sound"}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all ${
                isLightSurface
                  ? "border-[#493be5]/20 bg-white/50 text-[#29213a] hover:border-[#493be5]/50 hover:text-[#493be5]"
                  : "border-[#c9c2ff]/35 bg-white/[0.02] text-[#ede3fa] hover:border-[#c9c2ff]/60 hover:bg-white/[0.08]"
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
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all ${
                isLightSurface
                  ? "border-[#493be5]/20 bg-white/50 text-[#29213a] hover:border-[#493be5]/50 hover:text-[#493be5]"
                  : "border-[#c9c2ff]/35 bg-white/[0.02] text-[#ede3fa] hover:border-[#c9c2ff]/60 hover:bg-white/[0.08]"
              }`}
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>

            <a
              href={isLightSurface ? "mailto:maryl@theappchefs.com" : "#contact"}
              className={`ml-1 inline-flex items-center gap-3 rounded-full border px-5 py-2.5 text-[12px] font-medium transition-all ${
                isLightSurface
                  ? "border-[#493be5]/30 bg-white/40 text-[#493be5] hover:bg-[#493be5] hover:text-white"
                  : "border-[#c9c2ff]/35 bg-white/[0.02] text-[#d7cbff] hover:border-[#d5bfff]/70 hover:bg-[#d5bfff]/10 hover:text-white"
              }`}
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}