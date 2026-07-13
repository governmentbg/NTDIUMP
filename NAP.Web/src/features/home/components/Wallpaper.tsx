"use client";

import { memo, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { withBasePath } from "@/shared/utils";

const WallpaperComponent = function Wallpaper() {
  const t = useTranslations("home");
  const desktopVideoRef = useRef<HTMLVideoElement>(null);
  const mobileVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Play videos once and pause on last frame
    const playVideoOnce = (video: HTMLVideoElement | null) => {
      if (!video) return;

      video.play().catch(() => {
        // Autoplay might be blocked, that's fine
      });

      video.onended = () => {
        // Pause on last frame when video ends
        video.currentTime = video.duration;
        video.pause();
      };
    };

    playVideoOnce(desktopVideoRef.current);
    playVideoOnce(mobileVideoRef.current);
  }, []);

  return (
    <div className="w-full bg-primary-dark aspect-[3/4] min-[650px]:aspect-[6/2] min-h-[400px] max-h-[600px] min-[650px]:max-h-[530px] overflow-hidden">
      <div className="w-full h-full relative">
        {/* Title Container */}
        <div className="absolute left-0 right-0 top-0 w-full h-full flex items-start min-[650px]:items-center z-10 px-4 min-[650px]:px-12 xl:px-16 2xl:px-20 pt-6 min-[650px]:pt-0 pb-16">
          <h1 className="text-4xl min-[650px]:text-[clamp(2.25rem,4.17vw,3.75rem)] font-light text-amber-400 text-left leading-tight [text-shadow:0_0_8px_var(--primary-dark),0_0_16px_var(--primary-dark)]">
            <span className="block">{t("wallpaperTitleLine1")}</span>
            <span className="block">{t("wallpaperTitleLine2")}</span>
            <span className="block">{t("wallpaperTitleLine3")}</span>
          </h1>
        </div>

        {/* Video Animation - Desktop (650px+) */}
        <div className="absolute left-0 right-0 top-0 w-full h-full hidden min-[650px]:block">
          <video
            ref={desktopVideoRef}
            src={withBasePath("/images/NTD_BG.mp4")}
            className="w-full h-full object-cover object-left"
            muted
            playsInline
            preload="auto"
          />
        </div>

        {/* Video Animation - Mobile (<650px) */}
        <div className="absolute left-0 right-0 top-0 w-full h-full min-[650px]:hidden">
          <video
            ref={mobileVideoRef}
            src={withBasePath("/images/NTD_BG-m.mp4")}
            className="w-full h-full object-cover object-bottom"
            muted
            playsInline
            preload="auto"
          />
        </div>
      </div>
    </div>
  );
};

// Memoize to prevent unnecessary re-renders from parent
export const Wallpaper = memo(WallpaperComponent);
